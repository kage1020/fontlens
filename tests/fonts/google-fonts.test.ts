import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildCss2Url,
  fetchGoogleFontsCatalog,
  loadGoogleFont,
  parseFontFaceCss,
} from "@/features/fonts/google-fonts";

const sampleCss = `/* latin */
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/inter/v1/latin-400.woff2) format('woff2');
}
/* latin */
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 700;
  src: url(https://fonts.gstatic.com/s/inter/v1/latin-700.woff2) format('woff2');
}`;

describe("buildCss2Url", () => {
  it("joins family and weights with css2 axis syntax", () => {
    const url = buildCss2Url("Inter", ["400", "700"]);
    expect(url).toContain("family=Inter");
    expect(url).toContain(":wght@400;700");
    expect(url).toContain("display=swap");
  });

  it("encodes spaces in family names", () => {
    const url = buildCss2Url("Noto Sans JP", ["400"]);
    expect(url).toContain("family=Noto+Sans+JP");
  });

  it("omits the weight axis when no variants given", () => {
    const url = buildCss2Url("Roboto", []);
    expect(url).toContain("family=Roboto&");
    expect(url).not.toContain("wght@");
  });

  it("normalizes 'regular' and 'italic' variants to numeric weights", () => {
    const url = buildCss2Url("Lato", ["regular", "700italic", "900"]);
    expect(url).toContain(":wght@400;700;900");
  });
});

describe("parseFontFaceCss", () => {
  it("extracts weight, style, and src from every @font-face block", () => {
    const faces = parseFontFaceCss(sampleCss);
    expect(faces).toHaveLength(2);
    expect(faces[0]).toMatchObject({ weight: "400", style: "normal" });
    expect(faces[0]?.src).toContain("latin-400.woff2");
    expect(faces[1]?.weight).toBe("700");
  });
});

describe("loadGoogleFont", () => {
  beforeEach(() => {
    (document.fonts as unknown as { clear: () => void }).clear();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        text: () => Promise.resolve(sampleCss),
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("fetches CSS2 and creates one FontFace per weight", async () => {
    const faces = await loadGoogleFont("Inter", ["400", "700"], "Inter__x");
    expect(faces).toHaveLength(2);
    expect(faces.every((f) => f.family === "Inter__x")).toBe(true);
    expect(document.fonts.size).toBe(2);
  });

  it("throws when the CSS fetch fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 500, text: () => Promise.resolve("") }),
    );
    await expect(loadGoogleFont("X", ["400"], "X__x")).rejects.toThrow(/500/);
  });
});

describe("fetchGoogleFontsCatalog", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("calls the Webfonts Developer API when an API key is provided", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          items: [
            { family: "Inter", variants: ["400"], category: "sans-serif", subsets: ["latin"] },
          ],
        }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const items = await fetchGoogleFontsCatalog("key123");
    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining("key=key123"));
    expect(items[0]?.family).toBe("Inter");
  });

  it("falls back to bundled catalog when no API key and returns an array", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve([
          { family: "Bundled", variants: ["400"], category: "sans-serif", subsets: ["latin"] },
        ]),
    });
    vi.stubGlobal("fetch", mockFetch);

    const items = await fetchGoogleFontsCatalog();
    expect(Array.isArray(items)).toBe(true);
    expect(items[0]?.family).toBe("Bundled");
  });
});
