import type { CSSProperties } from "react";
import type { FontSettings } from "@/types/font";

const DEFAULT_FALLBACK_STACK = [
  "system-ui",
  "-apple-system",
  '"Segoe UI"',
  '"Hiragino Sans"',
  '"Noto Sans JP"',
  "sans-serif",
] as const;

export function buildFontFamily(internalFamily: string, disableFallback: boolean): string {
  const head = `"${internalFamily}"`;
  if (disableFallback) return head;
  return [head, ...DEFAULT_FALLBACK_STACK].join(", ");
}

export function featureSettingsValue(features: FontSettings["features"]): string {
  const parts: string[] = [];
  for (const [key, enabled] of Object.entries(features)) {
    parts.push(`"${key}" ${enabled ? 1 : 0}`);
  }
  return parts.join(", ");
}

export function settingsToCssVars(
  settings: FontSettings,
  extra?: { fontFamily?: string },
): CSSProperties {
  const style: CSSProperties & Record<`--${string}`, string | number> = {
    "--fl-size": `${settings.size}px`,
    "--fl-weight": settings.weight,
    "--fl-line-height": settings.lineHeight,
    "--fl-letter-spacing": `${settings.letterSpacing}em`,
    "--fl-feature-settings": featureSettingsValue(settings.features),
    "--fl-font-style": settings.italic ? "italic" : "normal",
  };
  if (extra?.fontFamily) {
    style["--fl-font-family"] = extra.fontFamily;
  }
  return style;
}
