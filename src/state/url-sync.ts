import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import type { FontSettings, FontSpec, Language } from "@/types/font";

export type ShareState = {
  fonts: FontSpec[];
  language: Language;
  customText: string | null;
  settings: FontSettings;
};

export const SHARE_PARAM = "s";

export function encodeShareState(state: ShareState): string {
  const json = JSON.stringify(state);
  return compressToEncodedURIComponent(json);
}

export function decodeShareState(encoded: string): ShareState | null {
  if (!encoded) return null;
  try {
    const json = decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const parsed = JSON.parse(json) as Partial<ShareState> & { fonts?: unknown };
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !Array.isArray(parsed.fonts) ||
      typeof parsed.language !== "string" ||
      !parsed.settings
    ) {
      return null;
    }
    return parsed as ShareState;
  } catch {
    return null;
  }
}

export function readShareStateFromLocation(): ShareState | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get(SHARE_PARAM);
  return raw ? decodeShareState(raw) : null;
}

export function writeShareStateToLocation(state: ShareState): void {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  params.set(SHARE_PARAM, encodeShareState(state));
  const next = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
  window.history.replaceState(null, "", next);
}
