import { useState } from "react";
import { cn } from "@/lib/class-names";
import { GoogleFontsSearch } from "./GoogleFontsSearch";
import { SystemFontPicker } from "./SystemFontPicker";
import { UrlFontForm } from "./UrlFontForm";

type Tab = "google" | "url" | "system";
const TABS: Array<{ id: Tab; label: string }> = [
  { id: "google", label: "Google Fonts" },
  { id: "url", label: "URL" },
  { id: "system", label: "System" },
];

export function FontPickerPanel() {
  const [tab, setTab] = useState<Tab>("google");

  return (
    <div className="flex flex-col gap-3">
      <div
        role="tablist"
        aria-label="Font source"
        className="flex gap-1 p-1 rounded-md bg-bg-muted"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "flex-1 text-xs rounded-sm px-2 py-1.5 transition-colors",
              tab === t.id ? "bg-bg shadow-sm text-fg" : "text-fg-muted hover:text-fg",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div>
        {tab === "google" && <GoogleFontsSearch />}
        {tab === "url" && <UrlFontForm />}
        {tab === "system" && <SystemFontPicker />}
      </div>
    </div>
  );
}
