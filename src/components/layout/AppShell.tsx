import { useState } from "react";
import { GlobalControls } from "@/components/controls/GlobalControls";
import { LanguageSwitcher } from "@/components/controls/LanguageSwitcher";
import { OpenTypeFeatures } from "@/components/controls/OpenTypeFeatures";
import { SampleTextEditor } from "@/components/controls/SampleTextEditor";
import { FontPickerPanel } from "@/components/font-picker/FontPickerPanel";
import { ComparisonGrid } from "@/components/preview/ComparisonGrid";
import { ShareButton } from "@/components/share/ShareButton";
import { CONTEXT_LABELS } from "@/features/samples/presets";
import { cn } from "@/lib/class-names";
import { useShareSync } from "@/state/use-share-sync";
import { SAMPLE_CONTEXTS, type SampleContext } from "@/types/font";
import { ThemeToggle } from "./ThemeToggle";

export function AppShell() {
  useShareSync();

  const [activeContexts, setActiveContexts] = useState<Set<SampleContext>>(
    new Set(SAMPLE_CONTEXTS),
  );

  const toggleContext = (ctx: SampleContext) => {
    setActiveContexts((prev) => {
      const next = new Set(prev);
      if (next.has(ctx)) {
        if (next.size > 1) next.delete(ctx);
      } else {
        next.add(ctx);
      }
      return next;
    });
  };

  const ordered = SAMPLE_CONTEXTS.filter((c) => activeContexts.has(c));

  return (
    <div className="h-dvh flex flex-col">
      <header className="flex items-center justify-between gap-4 px-4 py-3 border-b border-border bg-bg">
        <div className="flex items-center gap-2.5 min-w-0">
          <img src="/favicon.svg" alt="" aria-hidden="true" className="size-6 rounded-[6px]" />
          <span className="text-[15px] font-semibold tracking-tight">FontLens</span>
          <span className="text-[11px] text-fg-muted hidden sm:inline">
            Side-by-side web font comparator
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ShareButton />
          <ThemeToggle />
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        <aside className="w-[320px] shrink-0 border-r border-border bg-bg-muted p-4 flex flex-col gap-5 overflow-auto">
          <section className="flex flex-col gap-2">
            <h2 className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              Add font
            </h2>
            <FontPickerPanel />
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">Typography settings</h2>
            <GlobalControls />
          </section>

          <section>
            <OpenTypeFeatures />
          </section>
        </aside>

        <main className="flex-1 min-w-0 flex flex-col">
          <div className="border-b border-border px-4 py-3 flex flex-col gap-3 bg-bg">
            <div className="flex flex-wrap gap-3 items-start justify-between">
              <div className="flex flex-col gap-2 min-w-0 flex-1">
                <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  Language
                </span>
                <LanguageSwitcher />
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  Context
                </span>
                <div className="flex flex-wrap gap-1">
                  {SAMPLE_CONTEXTS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleContext(c)}
                      aria-pressed={activeContexts.has(c)}
                      className={cn(
                        "text-xs px-2.5 py-1 rounded-full border transition-colors",
                        activeContexts.has(c)
                          ? "bg-fg text-bg border-fg"
                          : "bg-bg text-fg-muted border-border hover:text-fg",
                      )}
                    >
                      {CONTEXT_LABELS[c]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <SampleTextEditor />
          </div>

          <div className="flex-1 min-h-0 bg-bg-muted">
            <ComparisonGrid activeContexts={ordered} />
          </div>
        </main>
      </div>
    </div>
  );
}
