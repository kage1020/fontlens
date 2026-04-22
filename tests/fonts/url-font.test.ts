import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadUrlFont } from "@/features/fonts/url-font";
import type { UrlFontSource } from "@/types/font";

describe("loadUrlFont", () => {
  beforeEach(() => {
    (document.fonts as unknown as { clear: () => void }).clear();
  });

  it("creates a FontFace with internalFamily and registers it on document.fonts", async () => {
    const source: UrlFontSource = {
      kind: "url",
      family: "Acme",
      url: "https://cdn.example.com/acme.woff2",
      format: "woff2",
    };
    const internalFamily = "Acme__abc";

    const face = await loadUrlFont(source, internalFamily);

    expect(face.family).toBe(internalFamily);
    expect(document.fonts.has(face as FontFace)).toBe(true);
  });

  it("throws a descriptive error when URL is invalid", async () => {
    const source: UrlFontSource = {
      kind: "url",
      family: "Bad",
      url: "",
    };
    await expect(loadUrlFont(source, "Bad__x")).rejects.toThrow(/url/i);
  });

  it("propagates FontFace.load() failures", async () => {
    const original = globalThis.FontFace;
    class FailingFace {
      family: string;
      constructor(family: string) {
        this.family = family;
      }
      load() {
        return Promise.reject(new Error("network error"));
      }
    }
    (globalThis as unknown as { FontFace: unknown }).FontFace = FailingFace;

    const source: UrlFontSource = {
      kind: "url",
      family: "Net",
      url: "https://cdn.example.com/net.woff2",
    };

    await expect(loadUrlFont(source, "Net__x")).rejects.toThrow(/network error/);

    (globalThis as unknown as { FontFace: unknown }).FontFace = original;
  });

  it("wraps source URL in url(...) and detects format from extension", async () => {
    const spy = vi.fn();
    const original = globalThis.FontFace;
    class SpyFace {
      family: string;
      descriptors: Record<string, string>;
      constructor(family: string, src: string, descriptors: Record<string, string> = {}) {
        this.family = family;
        this.descriptors = descriptors;
        spy({ family, src, descriptors });
      }
      load() {
        return Promise.resolve(this);
      }
    }
    (globalThis as unknown as { FontFace: unknown }).FontFace = SpyFace;

    await loadUrlFont({ kind: "url", family: "F", url: "https://example.com/x.otf" }, "F__1");

    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({
        family: "F__1",
        src: expect.stringMatching(/url\("https:\/\/example\.com\/x\.otf"\) format\("opentype"\)/),
      }),
    );

    (globalThis as unknown as { FontFace: unknown }).FontFace = original;
  });
});
