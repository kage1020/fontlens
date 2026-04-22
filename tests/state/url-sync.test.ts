import { describe, expect, it } from "vitest";
import { decodeShareState, encodeShareState, type ShareState } from "@/state/url-sync";
import type { FontSettings, FontSpec, Language } from "@/types/font";
import { DEFAULT_SETTINGS } from "@/types/font";

function font(id: string, overrides: Partial<FontSpec> = {}): FontSpec {
  return {
    id,
    displayName: `Font ${id}`,
    status: "ready",
    internalFamily: `Inter__${id}`,
    source: { kind: "google", family: "Inter", variants: ["400", "700"] },
    ...overrides,
  };
}

describe("url-sync encode/decode round-trip", () => {
  it("round-trips an empty state", () => {
    const state: ShareState = {
      fonts: [],
      language: "mixed",
      customText: null,
      settings: DEFAULT_SETTINGS,
    };
    const encoded = encodeShareState(state);
    const decoded = decodeShareState(encoded);
    expect(decoded).toEqual(state);
  });

  it("round-trips fonts of all three kinds", () => {
    const state: ShareState = {
      fonts: [
        font("a"),
        font("b", {
          source: {
            kind: "url",
            family: "Acme",
            url: "https://x.example/a.woff2",
            format: "woff2",
          },
        }),
        font("c", {
          source: { kind: "system", family: "Arial", postscriptName: "Arial-Regular" },
        }),
      ],
      language: "ja",
      customText: "カスタム 文字列 123",
      settings: { ...DEFAULT_SETTINGS, size: 24, weight: 700 },
    };
    const decoded = decodeShareState(encodeShareState(state));
    expect(decoded).toEqual(state);
  });

  it("returns null when decoding an invalid string", () => {
    expect(decodeShareState("")).toBeNull();
    expect(decodeShareState("not-valid-lz")).toBeNull();
    expect(decodeShareState("eyJmb28iOjF9")).toBeNull();
  });

  it("produces URI-component-safe output (no '/' or '=' chars)", () => {
    const state: ShareState = {
      fonts: [font("a")],
      language: "en",
      customText: null,
      settings: DEFAULT_SETTINGS,
    };
    const encoded = encodeShareState(state);
    expect(encoded).not.toMatch(/[/=]/);
    expect(encoded.length).toBeGreaterThan(0);
  });

  it("handles 25 random states consistently", () => {
    const langs: Language[] = ["mixed", "ja", "en", "zh-Hans", "zh-Hant", "ko", "de"];
    const weights = [100, 300, 400, 700, 900] as const;
    for (let i = 0; i < 25; i++) {
      const pickLang = langs[i % langs.length] ?? "mixed";
      const pickWeight = weights[i % weights.length] ?? 400;
      const settings: FontSettings = {
        ...DEFAULT_SETTINGS,
        size: 10 + (i % 80),
        weight: pickWeight,
        lineHeight: 1 + ((i * 3) % 14) / 10,
        letterSpacing: ((i % 10) - 5) / 100,
        italic: i % 2 === 0,
      };
      const fonts: FontSpec[] = Array.from({ length: (i % 4) + 1 }, (_, idx) =>
        font(`fnt-${i}-${idx}`),
      );
      const state: ShareState = {
        fonts,
        language: pickLang,
        customText: i % 2 === 0 ? null : `random text ${i}`,
        settings,
      };
      const decoded = decodeShareState(encodeShareState(state));
      expect(decoded).toEqual(state);
    }
  });
});
