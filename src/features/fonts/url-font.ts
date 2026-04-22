import type { FontFormat, UrlFontSource } from "@/types/font";

const FORMAT_MAP: Record<FontFormat, string> = {
  woff2: "woff2",
  woff: "woff",
  ttf: "truetype",
  otf: "opentype",
};

function detectFormat(url: string): FontFormat | undefined {
  const match = url.toLowerCase().match(/\.(woff2|woff|ttf|otf)(\?.*)?$/);
  return match?.[1] as FontFormat | undefined;
}

function buildSrc(url: string, format: FontFormat | undefined): string {
  const safeUrl = url.replaceAll('"', "%22");
  if (!format) return `url("${safeUrl}")`;
  return `url("${safeUrl}") format("${FORMAT_MAP[format]}")`;
}

export async function loadUrlFont(
  source: UrlFontSource,
  internalFamily: string,
): Promise<FontFace> {
  if (!source.url || source.url.trim().length === 0) {
    throw new Error("A non-empty URL is required to load the font.");
  }

  let parsed: URL;
  try {
    parsed = new URL(source.url);
  } catch {
    throw new Error(`Invalid font URL: ${source.url}`);
  }

  const format = source.format ?? detectFormat(parsed.href);
  const src = buildSrc(parsed.href, format);
  const face = new FontFace(internalFamily, src);
  await face.load();
  document.fonts.add(face);
  return face;
}
