const PROBE_SIZE = 48;
const CANVAS_SIZE = PROBE_SIZE * 2;
const TOFU = "\u25A1";

type Probe = {
  ctx: CanvasRenderingContext2D;
  baseline: Map<string, Uint8ClampedArray>;
};

let probe: Probe | null | undefined;

function getProbe(): Probe | null {
  if (probe !== undefined) return probe;
  if (typeof document === "undefined") {
    probe = null;
    return null;
  }
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_SIZE;
  canvas.height = CANVAS_SIZE;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    probe = null;
    return null;
  }
  probe = { ctx, baseline: new Map() };
  return probe;
}

function rasterize(ctx: CanvasRenderingContext2D, font: string, char: string): Uint8ClampedArray {
  ctx.font = font;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "black";
  ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  ctx.fillText(char, 0, PROBE_SIZE * 1.4);
  return ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;
}

function getBaseline(p: Probe, char: string): Uint8ClampedArray {
  const cached = p.baseline.get(char);
  if (cached) return cached;
  const fresh = rasterize(p.ctx, `${PROBE_SIZE}px monospace`, char);
  p.baseline.set(char, fresh);
  return fresh;
}

function pixelsDiffer(a: Uint8ClampedArray, b: Uint8ClampedArray): boolean {
  if (a.length !== b.length) return true;
  let diff = 0;
  for (let i = 3; i < a.length; i += 4) {
    if (a[i] !== b[i]) {
      diff++;
      if (diff > 2) return true;
    }
  }
  return false;
}

export function createGlyphChecker(internalFamily: string): (char: string) => boolean {
  const p = getProbe();
  if (!p) return () => true;
  const cache = new Map<string, boolean>();
  const probedFont = `${PROBE_SIZE}px "${internalFamily}", monospace`;

  return (char: string): boolean => {
    const hit = cache.get(char);
    if (hit !== undefined) return hit;
    const withTarget = rasterize(p.ctx, probedFont, char);
    const baseline = getBaseline(p, char);
    const supported = pixelsDiffer(withTarget, baseline);
    cache.set(char, supported);
    return supported;
  };
}

export function replaceMissingGlyphs(
  text: string,
  internalFamily: string,
  replacement: string = TOFU,
): string {
  const check = createGlyphChecker(internalFamily);
  let out = "";
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    if (code < 0x20 || char === "\n" || char === "\t" || char === " ") {
      out += char;
      continue;
    }
    out += check(char) ? char : replacement;
  }
  return out;
}

export function __resetProbeForTesting(): void {
  probe = undefined;
}
