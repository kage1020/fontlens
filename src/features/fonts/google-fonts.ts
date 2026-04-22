export type GoogleFontMetadata = {
  family: string;
  category: string;
  variants: string[];
  subsets: string[];
};

const WEBFONTS_API = "https://www.googleapis.com/webfonts/v1/webfonts";
const CSS2_API = "https://fonts.googleapis.com/css2";
const BUNDLED_CATALOG_URL = "/google-fonts-catalog.json";

function normalizeWeight(variant: string): number | null {
  const v = variant.trim().toLowerCase();
  if (v === "regular" || v === "normal") return 400;
  if (v === "italic") return 400;
  const m = v.match(/^(\d{3})/);
  return m?.[1] ? parseInt(m[1], 10) : null;
}

export function buildCss2Url(family: string, variants: string[], display = "swap"): string {
  const familyParam = family.replace(/ /g, "+");
  const weights = Array.from(
    new Set(variants.map(normalizeWeight).filter((w): w is number => w !== null)),
  ).sort((a, b) => a - b);

  if (weights.length === 0) {
    return `${CSS2_API}?family=${familyParam}&display=${display}`;
  }
  return `${CSS2_API}?family=${familyParam}:wght@${weights.join(";")}&display=${display}`;
}

export type ParsedFontFace = { weight: string; style: string; src: string };

export function parseFontFaceCss(css: string): ParsedFontFace[] {
  const blocks = css.matchAll(/@font-face\s*\{([^}]*)\}/g);
  const results: ParsedFontFace[] = [];
  for (const block of blocks) {
    const body = block[1];
    if (!body) continue;
    const weight = body.match(/font-weight:\s*([^;]+);/)?.[1]?.trim() ?? "400";
    const style = body.match(/font-style:\s*([^;]+);/)?.[1]?.trim() ?? "normal";
    const src = body.match(/src:\s*([^;]+?)(?=\s*;|\s*$)/s)?.[1]?.trim() ?? "";
    if (src) results.push({ weight, style, src });
  }
  return results;
}

export async function loadGoogleFont(
  family: string,
  variants: string[],
  internalFamily: string,
): Promise<FontFace[]> {
  const url = buildCss2Url(family, variants);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Google Fonts CSS fetch failed: ${res.status}`);
  }
  const css = await res.text();
  const faces = parseFontFaceCss(css);

  const loaded: FontFace[] = [];
  for (const { weight, style, src } of faces) {
    const face = new FontFace(internalFamily, src, { weight, style });
    await face.load();
    document.fonts.add(face);
    loaded.push(face);
  }
  return loaded;
}

export async function fetchGoogleFontsCatalog(apiKey?: string): Promise<GoogleFontMetadata[]> {
  if (apiKey) {
    const url = `${WEBFONTS_API}?key=${encodeURIComponent(apiKey)}&sort=popularity`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Google Fonts catalog API error: ${res.status}`);
    const data = (await res.json()) as { items?: GoogleFontMetadata[] };
    return data.items ?? [];
  }
  try {
    const res = await fetch(BUNDLED_CATALOG_URL);
    if (!res.ok) return [];
    const data = (await res.json()) as GoogleFontMetadata[] | { items?: GoogleFontMetadata[] };
    if (Array.isArray(data)) return data;
    return data.items ?? [];
  } catch {
    return [];
  }
}
