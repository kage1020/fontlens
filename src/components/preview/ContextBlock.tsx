import { CONTEXT_LABELS } from "@/features/samples/presets";
import { cn } from "@/lib/class-names";
import type { SampleContext } from "@/types/font";

type Props = {
  context: SampleContext;
  text: string;
};

const CONTEXT_STYLES: Record<SampleContext, string> = {
  display: "text-[clamp(32px,calc(var(--fl-size)*3),72px)] leading-[1.1] tracking-tight",
  body: "text-[length:var(--fl-size)] leading-[var(--fl-line-height)]",
  ui: "text-[calc(var(--fl-size)*0.875)] leading-snug",
  code: "text-[calc(var(--fl-size)*0.9375)] leading-[1.55] font-mono bg-[color:var(--color-bg-muted)] rounded-md p-3 whitespace-pre-wrap [font-variant-numeric:tabular-nums]",
};

export function ContextBlock({ context, text }: Props) {
  return (
    <section aria-label={CONTEXT_LABELS[context]} className="space-y-1.5">
      <header className="text-[10px] uppercase tracking-[0.14em] text-fg-muted">
        {CONTEXT_LABELS[context]}
      </header>
      <div
        className={cn(
          "text-fg",
          CONTEXT_STYLES[context],
          context !== "code" && "whitespace-pre-wrap",
        )}
        style={{
          fontFamily: "var(--fl-font-family)",
          fontWeight: "var(--fl-weight)",
          fontStyle: "var(--fl-font-style)",
          letterSpacing: "var(--fl-letter-spacing)",
          fontFeatureSettings: "var(--fl-feature-settings)",
        }}
      >
        {text}
      </div>
    </section>
  );
}
