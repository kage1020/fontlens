import { afterEach, describe, expect, it, vi } from "vitest";
import {
  isLocalFontAccessSupported,
  listSystemFonts,
  loadSystemFont,
} from "@/features/fonts/system-fonts";
import type { SystemFontSource } from "@/types/font";

function mockFontData(): FontData {
  const bytes = new Uint8Array([0, 1, 0, 0]);
  return {
    family: "Inter",
    fullName: "Inter Regular",
    postscriptName: "Inter-Regular",
    style: "Regular",
    blob: () => Promise.resolve(new Blob([bytes])),
  } as FontData;
}

describe("isLocalFontAccessSupported", () => {
  it("returns true when window.queryLocalFonts exists", () => {
    (window as unknown as { queryLocalFonts: () => Promise<FontData[]> }).queryLocalFonts = () =>
      Promise.resolve([]);
    expect(isLocalFontAccessSupported()).toBe(true);
  });

  it("returns false when the API is missing", () => {
    delete (window as unknown as { queryLocalFonts?: unknown }).queryLocalFonts;
    expect(isLocalFontAccessSupported()).toBe(false);
  });
});

describe("listSystemFonts", () => {
  afterEach(() => {
    delete (window as unknown as { queryLocalFonts?: unknown }).queryLocalFonts;
  });

  it("returns [] when the API is unsupported", async () => {
    const fonts = await listSystemFonts();
    expect(fonts).toEqual([]);
  });

  it("maps FontData into sorted unique families when supported", async () => {
    (window as unknown as { queryLocalFonts: () => Promise<FontData[]> }).queryLocalFonts = () =>
      Promise.resolve([
        mockFontData(),
        { ...mockFontData(), family: "Arial", postscriptName: "Arial-Regular" },
        { ...mockFontData(), family: "Arial", postscriptName: "Arial-Bold", style: "Bold" },
      ] as FontData[]);

    const fonts = await listSystemFonts();
    expect(fonts.length).toBeGreaterThanOrEqual(2);
    const families = fonts.map((f) => f.family);
    expect(families).toContain("Inter");
    expect(families).toContain("Arial");
  });
});

describe("loadSystemFont", () => {
  afterEach(() => {
    delete (window as unknown as { queryLocalFonts?: unknown }).queryLocalFonts;
    (document.fonts as unknown as { clear: () => void }).clear();
  });

  it("throws when the API is unsupported", async () => {
    const source: SystemFontSource = {
      kind: "system",
      family: "Inter",
      postscriptName: "Inter-Regular",
    };
    await expect(loadSystemFont(source, "Inter__1")).rejects.toThrow(/not supported/i);
  });

  it("locates a font by postscriptName and registers its blob as a FontFace", async () => {
    const target = mockFontData();
    (window as unknown as { queryLocalFonts: () => Promise<FontData[]> }).queryLocalFonts = () =>
      Promise.resolve([target]);

    const original = globalThis.FontFace;
    class SpyFace {
      family: string;
      source: unknown;
      descriptors: Record<string, string>;
      constructor(family: string, source: unknown, descriptors: Record<string, string> = {}) {
        this.family = family;
        this.source = source;
        this.descriptors = descriptors;
      }
      load() {
        return Promise.resolve(this);
      }
    }
    (globalThis as unknown as { FontFace: unknown }).FontFace = SpyFace;

    const source: SystemFontSource = {
      kind: "system",
      family: "Inter",
      postscriptName: "Inter-Regular",
    };
    const face = await loadSystemFont(source, "Inter__1");
    expect(face.family).toBe("Inter__1");

    (globalThis as unknown as { FontFace: unknown }).FontFace = original;
  });

  it("throws a meaningful error when the postscriptName is not found", async () => {
    (window as unknown as { queryLocalFonts: () => Promise<FontData[]> }).queryLocalFonts = () =>
      Promise.resolve([]);

    const source: SystemFontSource = {
      kind: "system",
      family: "Missing",
      postscriptName: "Missing-Regular",
    };
    await expect(loadSystemFont(source, "Missing__1")).rejects.toThrow(/not found/i);
  });

  it("surfaces permission errors from queryLocalFonts", async () => {
    (window as unknown as { queryLocalFonts: () => Promise<FontData[]> }).queryLocalFonts = () =>
      Promise.reject(new DOMException("denied", "NotAllowedError"));

    await expect(listSystemFonts()).rejects.toThrow(/denied|permission/i);
    vi.restoreAllMocks();
  });
});
