import { useFontStore } from "@/state/store";
import { Slider } from "./Slider";

const WEIGHT_STEPS = [100, 200, 300, 400, 500, 600, 700, 800, 900];

export function GlobalControls() {
  const settings = useFontStore((s) => s.settings);
  const update = useFontStore((s) => s.updateSettings);

  return (
    <div className="flex flex-col gap-4">
      <Slider
        label="Size"
        min={10}
        max={96}
        step={1}
        value={settings.size}
        onChange={(v) => update({ size: v })}
        format={(v) => `${v}px`}
      />
      <Slider
        label="Weight"
        min={100}
        max={900}
        step={100}
        value={settings.weight}
        onChange={(v) => {
          const snapped = WEIGHT_STEPS.reduce((a, b) =>
            Math.abs(b - v) < Math.abs(a - v) ? b : a,
          );
          update({ weight: snapped });
        }}
      />
      <Slider
        label="Line height"
        min={1}
        max={2.4}
        step={0.05}
        value={settings.lineHeight}
        onChange={(v) => update({ lineHeight: v })}
        format={(v) => v.toFixed(2)}
      />
      <Slider
        label="Letter spacing"
        min={-0.1}
        max={0.3}
        step={0.005}
        value={settings.letterSpacing}
        onChange={(v) => update({ letterSpacing: v })}
        format={(v) => `${v.toFixed(3)}em`}
      />
      <label className="flex items-center justify-between text-xs">
        <span className="text-fg-muted">Italic</span>
        <input
          type="checkbox"
          checked={settings.italic}
          onChange={(e) => update({ italic: e.target.checked })}
          className="accent-accent"
        />
      </label>
      <label className="flex items-start justify-between gap-3 text-xs">
        <span className="flex flex-col gap-0.5">
          <span className="text-fg">Disable fallback</span>
          <span className="text-[10px] text-fg-muted leading-snug">
            Display missing glyphs as boxes (□) to test the font's individual capabilities
          </span>
        </span>
        <input
          type="checkbox"
          checked={settings.disableFallback}
          onChange={(e) => update({ disableFallback: e.target.checked })}
          className="mt-0.5 accent-accent"
        />
      </label>
    </div>
  );
}
