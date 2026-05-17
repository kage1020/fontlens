import { useEffect, useState } from "react";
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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [sidebarOpen]);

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
      <header className="flex items-center justify-between gap-3 px-3 sm:px-4 py-2.5 sm:py-3 border-b border-border bg-bg">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label={sidebarOpen ? "メニューを閉じる" : "メニューを開く"}
            aria-expanded={sidebarOpen}
            aria-controls="app-sidebar"
            className="lg:hidden -ml-1 p-2 rounded-md hover:bg-bg-muted text-fg"
          >
            {sidebarOpen ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
          <img src="/favicon.svg" alt="" aria-hidden="true" className="size-6 rounded-[6px]" />
          <span className="text-[15px] font-semibold tracking-tight">FontLens</span>
          <span className="text-[11px] text-fg-muted hidden md:inline">
            Side-by-side web font comparator
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ShareButton />
          <ThemeToggle />
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {sidebarOpen && (
          <button
            type="button"
            aria-label="メニューを閉じる"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          />
        )}
        <aside
          id="app-sidebar"
          aria-label="設定パネル"
          {...(sidebarOpen ? { role: "dialog" as const, "aria-modal": true } : {})}
          className={cn(
            "border-r border-border bg-bg-muted p-4 flex flex-col gap-5 overflow-auto",
            "fixed inset-y-0 left-0 z-50 w-[300px] max-w-[85vw] transition-transform duration-200",
            sidebarOpen ? "translate-x-0" : "-translate-x-full",
            "lg:static lg:translate-x-0 lg:w-[320px] lg:shrink-0 lg:z-auto lg:max-w-none",
          )}
        >
          <section className="flex flex-col gap-2">
            <h2 className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">Add font</h2>
            <FontPickerPanel />
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
              Typography settings
            </h2>
            <GlobalControls />
          </section>

          <section>
            <OpenTypeFeatures />
          </section>
        </aside>

        <main className="flex-1 min-w-0 flex flex-col">
          <div className="border-b border-border px-3 sm:px-4 py-2.5 sm:py-3 flex flex-col gap-3 bg-bg">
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
                        "text-xs px-2.5 py-1.5 rounded-full border transition-colors",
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
