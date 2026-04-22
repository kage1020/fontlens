import { useFontStore } from "@/state/store";
import { OPENTYPE_FEATURES, type OpenTypeFeature } from "@/types/font";

const FEATURE_LABELS: Record<OpenTypeFeature, string> = {
  liga: "標準合字 (liga)",
  calt: "文脈依存 (calt)",
  dlig: "裁量合字 (dlig)",
  ss01: "Stylistic 01",
  ss02: "Stylistic 02",
  ss03: "Stylistic 03",
  ss04: "Stylistic 04",
  ss05: "Stylistic 05",
  tnum: "等幅数字 (tnum)",
  onum: "オールドスタイル数字 (onum)",
  zero: "スラッシュ 0 (zero)",
};

export function OpenTypeFeatures() {
  const features = useFontStore((s) => s.settings.features);
  const setFeature = useFontStore((s) => s.setOpenTypeFeature);

  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="text-[11px] uppercase tracking-[0.14em] text-fg-muted mb-1">
        OpenType Features
      </legend>
      <div className="grid grid-cols-1 gap-1">
        {OPENTYPE_FEATURES.map((f) => (
          <label key={f} className="flex items-center justify-between text-xs py-1 cursor-pointer">
            <span>{FEATURE_LABELS[f]}</span>
            <input
              type="checkbox"
              checked={features[f]}
              onChange={(e) => setFeature(f, e.target.checked)}
              className="accent-accent"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
