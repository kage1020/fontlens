import { getPreset } from "@/features/samples/presets";
import { useFontStore } from "@/state/store";

export function SampleTextEditor() {
  const customText = useFontStore((s) => s.customText);
  const language = useFontStore((s) => s.language);
  const setCustomText = useFontStore((s) => s.setCustomText);

  const placeholder = getPreset(language, "body");
  const current = customText ?? "";

  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] uppercase tracking-[0.14em] text-fg-muted">
        Custom text (applied to body / display / ui)
      </span>
      <textarea
        value={current}
        onChange={(e) => setCustomText(e.target.value.length > 0 ? e.target.value : null)}
        placeholder={placeholder.slice(0, 80)}
        rows={4}
        className="resize-y rounded-md border border-border bg-bg px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      {customText !== null && (
        <button
          type="button"
          onClick={() => setCustomText(null)}
          className="self-start text-[11px] text-fg-muted underline"
        >
          Reset to preset
        </button>
      )}
    </label>
  );
}
