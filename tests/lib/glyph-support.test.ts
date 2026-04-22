import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { __resetProbeForTesting, replaceMissingGlyphs } from "@/lib/glyph-support";

type Imprint = Uint8ClampedArray;

type FakeCtx = {
  font: string;
  textBaseline: string;
  fillStyle: string;
  clearRect: () => void;
  fillText: (text: string) => void;
  getImageData: () => { data: Imprint };
  _lastText: string;
};

function installCanvasMock(renderer: (font: string, text: string) => Imprint) {
  const fakeCtx: FakeCtx = {
    font: "",
    textBaseline: "alphabetic",
    fillStyle: "black",
    clearRect: () => {},
    fillText(text: string) {
      this._lastText = text;
    },
    getImageData() {
      return { data: renderer(this.font, this._lastText) };
    },
    _lastText: "",
  };
  return vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockImplementation(() => fakeCtx as unknown as CanvasRenderingContext2D);
}

function imprint(size: number, fill: number): Imprint {
  const a = new Uint8ClampedArray(size * size * 4);
  for (let i = 3; i < a.length; i += 4) a[i] = fill;
  return a;
}

describe("replaceMissingGlyphs", () => {
  beforeEach(() => {
    __resetProbeForTesting();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    __resetProbeForTesting();
  });

  it("preserves whitespace and control chars without invoking the probe", () => {
    installCanvasMock((font) => (font.includes('"MyFont"') ? imprint(96, 200) : imprint(96, 50)));
    expect(replaceMissingGlyphs("a b\nc\t", "MyFont")).toBe("a b\nc\t");
  });

  it("replaces chars whose raster matches the monospace baseline (missing glyph)", () => {
    const supported = new Set(["あ"]);
    installCanvasMock((font, text) => {
      const isTarget = font.includes('"MyFont"');
      if (isTarget && supported.has(text)) return imprint(96, 200);
      return imprint(96, 100);
    });
    expect(replaceMissingGlyphs("あいう", "MyFont")).toBe("あ□□");
  });

  it("keeps a character when the target rasterises differently from the baseline", () => {
    installCanvasMock((font) => (font.includes('"X"') ? imprint(96, 180) : imprint(96, 50)));
    expect(replaceMissingGlyphs("hello", "X")).toBe("hello");
  });

  it("uses the configured replacement string", () => {
    installCanvasMock((font) => (font.includes('"X"') ? imprint(96, 200) : imprint(96, 200)));
    expect(replaceMissingGlyphs("AB", "X", "·")).toBe("··");
  });
});
