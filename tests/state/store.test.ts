import { beforeEach, describe, expect, it } from "vitest";
import { useFontStore } from "@/state/store";
import type { FontSource } from "@/types/font";
import { DEFAULT_SETTINGS } from "@/types/font";

const googleSource: FontSource = {
  kind: "google",
  family: "Inter",
  variants: ["400", "700"],
};

const urlSource: FontSource = {
  kind: "url",
  family: "Acme",
  url: "https://example.com/acme.woff2",
  format: "woff2",
};

describe("useFontStore", () => {
  beforeEach(() => {
    useFontStore.getState().reset();
  });

  it("starts with an empty font list and default language 'mixed'", () => {
    const state = useFontStore.getState();
    expect(state.fonts).toEqual([]);
    expect(state.language).toBe("mixed");
    expect(state.customText).toBeNull();
    expect(state.settings).toEqual(DEFAULT_SETTINGS);
  });

  it("addFont assigns a unique id, loading status, and internal family name", () => {
    const id1 = useFontStore.getState().addFont(googleSource);
    const id2 = useFontStore.getState().addFont(googleSource);
    const fonts = useFontStore.getState().fonts;

    expect(id1).not.toBe(id2);
    expect(fonts).toHaveLength(2);
    expect(fonts[0]?.id).toBe(id1);
    expect(fonts[0]?.status).toBe("loading");
    expect(fonts[0]?.internalFamily).toContain("Inter");
    expect(fonts[0]?.internalFamily).toContain(id1);
    expect(fonts[0]?.displayName).toBe("Inter");
  });

  it("addFont accepts an explicit display name", () => {
    const id = useFontStore.getState().addFont(urlSource, "Acme Display");
    const font = useFontStore.getState().fonts[0];
    expect(font?.displayName).toBe("Acme Display");
    expect(font?.id).toBe(id);
  });

  it("removeFont deletes by id", () => {
    const id1 = useFontStore.getState().addFont(googleSource);
    useFontStore.getState().addFont(urlSource);
    useFontStore.getState().removeFont(id1);
    const fonts = useFontStore.getState().fonts;
    expect(fonts).toHaveLength(1);
    expect(fonts[0]?.id).not.toBe(id1);
  });

  it("reorderFonts moves a font between positions", () => {
    const idA = useFontStore.getState().addFont({ ...googleSource, family: "A" });
    const idB = useFontStore.getState().addFont({ ...googleSource, family: "B" });
    const idC = useFontStore.getState().addFont({ ...googleSource, family: "C" });
    useFontStore.getState().reorderFonts(0, 2);
    const order = useFontStore.getState().fonts.map((f) => f.id);
    expect(order).toEqual([idB, idC, idA]);
  });

  it("updateFontStatus updates status and errorMessage", () => {
    const id = useFontStore.getState().addFont(googleSource);
    useFontStore.getState().updateFontStatus(id, "error", "network failure");
    const font = useFontStore.getState().fonts[0];
    expect(font?.status).toBe("error");
    expect(font?.errorMessage).toBe("network failure");
  });

  it("updateFontDisplayName changes only the target font's name", () => {
    const idA = useFontStore.getState().addFont({ ...googleSource, family: "A" });
    const idB = useFontStore.getState().addFont({ ...googleSource, family: "B" });
    useFontStore.getState().updateFontDisplayName(idA, "Renamed");
    const fonts = useFontStore.getState().fonts;
    expect(fonts.find((f) => f.id === idA)?.displayName).toBe("Renamed");
    expect(fonts.find((f) => f.id === idB)?.displayName).toBe("B");
  });

  it("setLanguage updates active language", () => {
    useFontStore.getState().setLanguage("ja");
    expect(useFontStore.getState().language).toBe("ja");
  });

  it("setCustomText stores text or clears with null", () => {
    useFontStore.getState().setCustomText("hello world");
    expect(useFontStore.getState().customText).toBe("hello world");
    useFontStore.getState().setCustomText(null);
    expect(useFontStore.getState().customText).toBeNull();
  });

  it("updateSettings merges partial settings without mutating others", () => {
    useFontStore.getState().updateSettings({ size: 24, weight: 600 });
    const s = useFontStore.getState().settings;
    expect(s.size).toBe(24);
    expect(s.weight).toBe(600);
    expect(s.lineHeight).toBe(DEFAULT_SETTINGS.lineHeight);
  });

  it("setOpenTypeFeature toggles a single feature flag", () => {
    useFontStore.getState().setOpenTypeFeature("tnum", true);
    expect(useFontStore.getState().settings.features.tnum).toBe(true);
    useFontStore.getState().setOpenTypeFeature("liga", false);
    expect(useFontStore.getState().settings.features.liga).toBe(false);
    expect(useFontStore.getState().settings.features.calt).toBe(true);
  });

  it("reset restores initial state", () => {
    useFontStore.getState().addFont(googleSource);
    useFontStore.getState().setLanguage("de");
    useFontStore.getState().updateSettings({ size: 48 });
    useFontStore.getState().reset();
    const s = useFontStore.getState();
    expect(s.fonts).toEqual([]);
    expect(s.language).toBe("mixed");
    expect(s.settings).toEqual(DEFAULT_SETTINGS);
  });
});
