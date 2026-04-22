type Props = {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
};

export function Slider({ label, min, max, step, value, onChange, format }: Props) {
  return (
    <label className="flex flex-col gap-1">
      <span className="flex justify-between text-xs text-fg-muted">
        <span>{label}</span>
        <span className="tabular-nums text-fg">{format ? format(value) : value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-accent"
      />
    </label>
  );
}
