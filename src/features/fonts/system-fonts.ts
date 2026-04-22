import type { SystemFontSource } from "@/types/font";

export type SystemFontFamily = {
  family: string;
  variants: Array<{ postscriptName: string; fullName: string; style: string }>;
};

export function isLocalFontAccessSupported(): boolean {
  return typeof window !== "undefined" && typeof window.queryLocalFonts === "function";
}

async function queryAllFonts(): Promise<FontData[]> {
  const query = window.queryLocalFonts;
  if (typeof query !== "function") return [];
  try {
    return await query.call(window);
  } catch (err) {
    if (err instanceof DOMException && err.name === "NotAllowedError") {
      throw new Error("Permission to enumerate system fonts was denied.");
    }
    throw err;
  }
}

export async function listSystemFonts(): Promise<SystemFontFamily[]> {
  const all = await queryAllFonts();
  const byFamily = new Map<string, SystemFontFamily>();
  for (const f of all) {
    const entry = byFamily.get(f.family) ?? { family: f.family, variants: [] };
    entry.variants.push({
      postscriptName: f.postscriptName,
      fullName: f.fullName,
      style: f.style,
    });
    byFamily.set(f.family, entry);
  }
  return Array.from(byFamily.values()).sort((a, b) => a.family.localeCompare(b.family));
}

export async function loadSystemFont(
  source: SystemFontSource,
  internalFamily: string,
): Promise<FontFace> {
  if (!isLocalFontAccessSupported()) {
    throw new Error("Local Font Access API is not supported in this browser.");
  }
  const all = await queryAllFonts();
  const match = all.find((f) => f.postscriptName === source.postscriptName);
  if (!match) {
    throw new Error(`System font not found: ${source.postscriptName}`);
  }
  const blob = await match.blob();
  const buffer = await blob.arrayBuffer();
  const face = new FontFace(internalFamily, buffer);
  await face.load();
  document.fonts.add(face);
  return face;
}
