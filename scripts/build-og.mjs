// Regenerates public/og.svg and public/og.png (1200x630 Open Graph preview).
// Run: pnpm build:og
//
// Text is converted to paths using Inter TTF (auto-fetched from Google Fonts),
// and rasterized via @resvg/resvg-js so the output is self-contained.

import { Resvg } from "@resvg/resvg-js";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const CACHE = resolve(ROOT, ".cache");

const LEGACY_UA =
  "Mozilla/5.0 (Linux; Android 2.3.4; Nexus S Build/GRJ22) AppleWebKit/533.1 (KHTML, like Gecko) Version/4.0 Mobile Safari/533.1";

async function ensureFont(weightName, cssWeight) {
  const file = resolve(CACHE, `Inter-${weightName}.ttf`);
  if (existsSync(file)) return file;
  mkdirSync(CACHE, { recursive: true });
  const cssRes = await fetch(
    `https://fonts.googleapis.com/css2?family=Inter:wght@${cssWeight}&display=swap`,
    { headers: { "User-Agent": LEGACY_UA } },
  );
  const css = await cssRes.text();
  const match = css.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/);
  if (!match) throw new Error(`No TTF URL for Inter ${weightName}`);
  const ttf = await fetch(match[1], { headers: { "User-Agent": LEGACY_UA } });
  writeFileSync(file, Buffer.from(await ttf.arrayBuffer()));
  console.log(`Downloaded Inter-${weightName}.ttf`);
  return file;
}

const [regularPath, boldPath] = await Promise.all([
  ensureFont("Regular", "400"),
  ensureFont("Bold", "700"),
]);
const fontRegular = opentype.parse(readFileSync(regularPath).buffer);
const fontBold = opentype.parse(readFileSync(boldPath).buffer);

const W = 1200;
const H = 630;

const BG = "#FAFAFB";
const BRAND = "#4F6DF5";
const FG = "#0F172A";
const MUTED_FG = "#475569";
const BORDER = "#E2E8F0";
const CARD = "#FFFFFF";

// ─── Layout constants ────────────────────────────────────────────────────────
const MARGIN_X = 96;
const CARD_W = 340;
const CARD_GAP = 56;
const CONTENT_RIGHT_EDGE = W - MARGIN_X - CARD_W - CARD_GAP;

// ─── Icon (top-left), 144px square ───────────────────────────────────────────
const ICON_SIZE = 144;
const ICON_SCALE = ICON_SIZE / 64;
const ICON_X = MARGIN_X;
const ICON_Y = 110;
const s = (v) => v * ICON_SCALE;
const iconMark = `
  <rect x="${ICON_X}" y="${ICON_Y}" width="${ICON_SIZE}" height="${ICON_SIZE}" rx="${s(14)}" fill="${BRAND}"/>
  <path d="M ${ICON_X + s(15)} ${ICON_Y + s(48)} L ${ICON_X + s(32)} ${ICON_Y + s(13)} L ${ICON_X + s(49)} ${ICON_Y + s(48)} M ${ICON_X + s(22)} ${ICON_Y + s(36)} L ${ICON_X + s(42)} ${ICON_Y + s(36)}"
        stroke="white" stroke-width="${s(5)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;

// ─── Title "FontLens" next to icon ───────────────────────────────────────────
const TITLE_SIZE = 88;
const titleX = ICON_X + ICON_SIZE + 28;
const titleY = ICON_Y + ICON_SIZE * 0.7;
const titlePath = fontBold.getPath("FontLens", titleX, titleY, TITLE_SIZE, { kerning: true });

// ─── Tagline below (two lines) ──────────────────────────────────────────────
const TAGLINE_SIZE = 38;
const taglineX = ICON_X;
const taglineY = ICON_Y + ICON_SIZE + 84;
const taglinePath = fontRegular.getPath(
  "Compare web fonts side-by-side,",
  taglineX,
  taglineY,
  TAGLINE_SIZE,
  { kerning: true },
);
const taglinePath2 = fontRegular.getPath(
  "across contexts and languages.",
  taglineX,
  taglineY + 52,
  TAGLINE_SIZE,
  { kerning: true },
);

// ─── Feature row (bottom-left) ──────────────────────────────────────────────
const FEATURE_SIZE = 20;
const featureY = H - 64;
const featureText =
  "Google Fonts  ·  URL  ·  System Fonts  ·  7 Languages  ·  OpenType";
const featurePath = fontRegular.getPath(featureText, ICON_X, featureY, FEATURE_SIZE, {
  kerning: true,
});

// ─── Comparison card (right side): two "Aa" in different weights ────────────
const CARD_X = W - MARGIN_X - CARD_W;
const CARD_Y = 110;
const CARD_H = 410;

const LABEL_SIZE = 14;
const SAMPLE_SIZE = 140;

const label1 = fontRegular
  .getPath("Inter · Bold", CARD_X + 28, CARD_Y + 48, LABEL_SIZE, { kerning: true })
  .toPathData(2);
const sample1 = fontBold
  .getPath("Aa", CARD_X + 28, CARD_Y + 176, SAMPLE_SIZE, { kerning: true })
  .toPathData(2);

const label2 = fontRegular
  .getPath("Inter · Regular", CARD_X + 28, CARD_Y + 252, LABEL_SIZE, { kerning: true })
  .toPathData(2);
const sample2 = fontRegular
  .getPath("Aa", CARD_X + 28, CARD_Y + 380, SAMPLE_SIZE, { kerning: true })
  .toPathData(2);

const cardDivider = `<line x1="${CARD_X + 28}" y1="${CARD_Y + 222}" x2="${CARD_X + CARD_W - 28}" y2="${CARD_Y + 222}" stroke="${BORDER}" stroke-width="1"/>`;

// ─── Bottom-right URL chip ──────────────────────────────────────────────────
const URL = "fontlens.kage1020.com";
const URL_SIZE = 20;
const urlRaw = fontBold.getPath(URL, 0, 0, URL_SIZE, { kerning: true });
const urlBbox = urlRaw.getBoundingBox();
const urlW = urlBbox.x2 - urlBbox.x1;
const urlX = W - MARGIN_X - urlW;
const urlPath = fontBold.getPath(URL, urlX, featureY, URL_SIZE, { kerning: true });

// ─── Compose ────────────────────────────────────────────────────────────────
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${BG}"/>
  <rect x="${CARD_X}" y="${CARD_Y}" width="${CARD_W}" height="${CARD_H}" rx="24" fill="${CARD}" stroke="${BORDER}" stroke-width="2"/>
  <path d="${label1}" fill="${MUTED_FG}"/>
  <path d="${sample1}" fill="${FG}"/>
  ${cardDivider}
  <path d="${label2}" fill="${MUTED_FG}"/>
  <path d="${sample2}" fill="${FG}" opacity="0.78"/>
  ${iconMark}
  <path d="${titlePath.toPathData(2)}" fill="${FG}"/>
  <path d="${taglinePath.toPathData(2)}" fill="${FG}" opacity="0.88"/>
  <path d="${taglinePath2.toPathData(2)}" fill="${FG}" opacity="0.88"/>
  <path d="${featurePath.toPathData(2)}" fill="${MUTED_FG}"/>
  <path d="${urlPath.toPathData(2)}" fill="${BRAND}"/>
  <rect x="0" y="${H - 6}" width="${W}" height="6" fill="${BRAND}"/>
</svg>
`;

writeFileSync(resolve(ROOT, "public/og.svg"), svg);
const resvg = new Resvg(svg, { fitTo: { mode: "width", value: W } });
const pngData = resvg.render().asPng();
writeFileSync(resolve(ROOT, "public/og.png"), pngData);
console.log(`Wrote public/og.svg (${svg.length} bytes) and public/og.png (${pngData.length} bytes)`);
