import { LANGUAGE_LABELS } from "@/features/samples/presets";
import { cn } from "@/lib/class-names";
import { useFontStore } from "@/state/store";
import { LANGUAGES } from "@/types/font";

export function LanguageSwitcher() {
  const language = useFontStore((s) => s.language);
  const setLanguage = useFontStore((s) => s.setLanguage);

  return (
    <div role="tablist" aria-label="Language" className="flex flex-wrap gap-1">
      {LANGUAGES.map((l) => (
        <button
          key={l}
          type="button"
          role="tab"
          aria-selected={language === l}
          onClick={() => setLanguage(l)}
          className={cn(
            "text-xs px-2.5 py-1.5 rounded-full border transition-colors",
            language === l
              ? "bg-fg text-bg border-fg"
              : "bg-bg text-fg-muted border-border hover:text-fg",
          )}
        >
          {LANGUAGE_LABELS[l]}
        </button>
      ))}
    </div>
  );
}
