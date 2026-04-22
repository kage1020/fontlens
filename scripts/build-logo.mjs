// Regenerates public/logo.svg with the "FontLens" wordmark converted to paths.
// Run: pnpm node scripts/build-logo.mjs
//
// Requires .cache/Inter-Bold.ttf. If missing, fetches it from Google Fonts.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const CACHE_DIR = resolve(ROOT, ".cache");
const FONT_PATH = resolve(CACHE_DIR, "Inter-Bold.ttf");
const OUT_PATH = resolve(ROOT, "public/logo.svg");

async function ensureFont() {
  if (existsSync(FONT_PATH)) return;
  mkdirSync(CACHE_DIR, { recursive: true });
  // Android 2.x UA makes Google Fonts CSS2 return real TTF URLs (not EOT / WOFF2).
  const legacyUa =
    "Mozilla/5.0 (Linux; Android 2.3.4; Nexus S Build/GRJ22) AppleWebKit/533.1 (KHTML, like Gecko) Version/4.0 Mobile Safari/533.1";
  const cssRes = await fetch(
    "https://fonts.googleapis.com/css2?family=Inter:wght@700&display=swap",
    { headers: { "User-Agent": legacyUa } },
  );
  const css = await cssRes.text();
  const match = css.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/);
  if (!match) throw new Error("Failed to locate Inter Bold TTF URL from Google Fonts CSS.");
  const ttfRes = await fetch(match[1], { headers: { "User-Agent": legacyUa } });
  const buffer = Buffer.from(await ttfRes.arrayBuffer());
  writeFileSync(FONT_PATH, buffer);
  console.log(`Downloaded Inter-Bold.ttf → ${FONT_PATH}`);
}

function renderSvg(font) {
  const TEXT = "FontLens";
  const FONT_SIZE = 28;
  const ICON_BOX = 64;
  const GAP = 20;
  const BASELINE_Y = 44;
  const textX = ICON_BOX + GAP;

  const path = font.getPath(TEXT, textX, BASELINE_Y, FONT_SIZE, { kerning: true });
  const pathData = path.toPathData(2);
  const bbox = path.getBoundingBox();
  const width = Math.ceil(bbox.x2 + 16);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${ICON_BOX}" role="img" aria-label="FontLens">
  <rect width="64" height="64" rx="14" fill="oklch(0.62 0.19 255)"/>
  <path
    d="M 15 48 L 32 13 L 49 48 M 22 36 L 42 36"
    stroke="white"
    stroke-width="5"
    stroke-linecap="round"
    stroke-linejoin="round"
    fill="none"/>
  <path d="${pathData}" fill="currentColor"/>
</svg>
`;
}

await ensureFont();
const font = opentype.parse(readFileSync(FONT_PATH).buffer);
const svg = renderSvg(font);
writeFileSync(OUT_PATH, svg);
console.log(`Wrote ${OUT_PATH}`);
