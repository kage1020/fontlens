import { describe, expect, it } from "vitest";
import { CONTEXT_LABELS, getPreset, LANGUAGE_LABELS, PRESETS } from "@/features/samples/presets";
import { LANGUAGES, SAMPLE_CONTEXTS } from "@/types/font";

describe("sample presets", () => {
  it("covers every language × context combination with non-empty text", () => {
    for (const lang of LANGUAGES) {
      for (const ctx of SAMPLE_CONTEXTS) {
        const text = getPreset(lang, ctx);
        expect(text.length).toBeGreaterThan(0);
      }
    }
  });

  it("has German samples containing ß, ä, ö, ü", () => {
    const de = PRESETS.de.body;
    expect(de).toMatch(/ß/);
    expect(de).toMatch(/ä/);
    expect(de).toMatch(/ö/);
    expect(de).toMatch(/ü/);
  });

  it("has Korean samples containing Hangul", () => {
    expect(PRESETS.ko.body).toMatch(/[\uAC00-\uD7AF]/);
  });

  it("has Traditional vs Simplified Chinese distinction", () => {
    expect(PRESETS["zh-Hans"].display).not.toBe(PRESETS["zh-Hant"].display);
  });

  it("has code samples that include operators relevant to ligature testing", () => {
    expect(PRESETS.en.code).toMatch(/=>|!=|>=/);
  });

  it("provides human-readable labels for every language and context", () => {
    for (const l of LANGUAGES) expect(LANGUAGE_LABELS[l]).toBeTruthy();
    for (const c of SAMPLE_CONTEXTS) expect(CONTEXT_LABELS[c]).toBeTruthy();
  });
});
