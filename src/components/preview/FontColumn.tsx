import { useMemo } from "react";
import { getPreset } from "@/features/samples/presets";
import { cn } from "@/lib/class-names";
import { buildFontFamily, settingsToCssVars } from "@/lib/css-vars";
import { replaceMissingGlyphs } from "@/lib/glyph-support";
import { useFontStore } from "@/state/store";
import type { FontSpec, Language, SampleContext } from "@/types/font";
import { SAMPLE_CONTEXTS } from "@/types/font";
import { ContextBlock } from "./ContextBlock";

type Props = {
  font: FontSpec;
  activeContexts: readonly SampleContext[];
};

function resolveText(
  context: SampleContext,
  language: Language,
  customText: string | null,
): string {
  if (context === "code") return getPreset(language, "code");
  if (customText !== null && customText.length > 0) return customText;
  return getPreset(language, context);
}

export function FontColumn({ font, activeContexts }: Props) {
  const settings = useFontStore((s) => s.settings);
  const language = useFontStore((s) => s.language);
  const customText = useFontStore((s) => s.customText);
  const removeFont = useFontStore((s) => s.removeFont);
  const updateName = useFontStore((s) => s.updateFontDisplayName);

  const cssVars = settingsToCssVars(settings, {
    fontFamily: buildFontFamily(font.internalFamily, settings.disableFallback),
  });

  const shouldTofu = settings.disableFallback && font.status === "ready";
  const texts = useMemo(() => {
    const map = new Map<SampleContext, string>();
    for (const ctx of activeContexts) {
      const raw = resolveText(ctx, language, customText);
      map.set(ctx, shouldTofu ? replaceMissingGlyphs(raw, font.internalFamily) : raw);
    }
    return map;
  }, [activeContexts, language, customText, shouldTofu, font.internalFamily]);

  const statusLabel =
    font.status === "loading" ? "Loading…" : font.status === "error" ? "Loading failed" : null;

  return (
    <article
      aria-label={`${font.displayName} column`}
      className="flex flex-col w-full border border-border rounded-xl bg-bg overflow-hidden"
      style={cssVars}
    >
      <header className="flex items-start justify-between gap-2 px-4 py-3 border-b border-border">
        <div className="min-w-0 flex-1">
          <input
            aria-label="Font display name"
            className="block w-full bg-transparent text-sm font-medium outline-none border-0 focus-visible:ring-1 focus-visible:ring-accent rounded px-0.5"
            value={font.displayName}
            onChange={(e) => updateName(font.id, e.target.value)}
          />
          <div className="text-[11px] text-fg-muted truncate">
            {font.source.kind === "google" && `Google Fonts · ${font.source.family}`}
            {font.source.kind === "url" && `URL · ${font.source.url}`}
            {font.source.kind === "system" && `System · ${font.source.family}`}
          </div>
          {statusLabel && (
            <div
              className={cn(
                "mt-1 text-[11px]",
                font.status === "error" ? "text-danger" : "text-fg-muted",
              )}
            >
              {statusLabel}
              {font.status === "error" && font.errorMessage ? `: ${font.errorMessage}` : null}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => removeFont(font.id)}
          aria-label={`Remove ${font.displayName}`}
          className="shrink-0 text-fg-muted hover:text-danger transition-colors text-sm"
        >
          ×
        </button>
      </header>
      <div
        className="grid gap-x-6 gap-y-5 p-4"
        style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}
      >
        {activeContexts.map((ctx) => (
          <ContextBlock key={ctx} context={ctx} text={texts.get(ctx) ?? ""} />
        ))}
      </div>
    </article>
  );
}

export const DEFAULT_ACTIVE_CONTEXTS = SAMPLE_CONTEXTS;
