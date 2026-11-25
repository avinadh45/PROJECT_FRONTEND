interface Props<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
} 


export function SegmentedControl<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <div
      className="flex overflow-hidden rounded-xl p-0.5"
      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className="rounded-lg px-3 py-1.5 text-[12px] font-medium transition-all duration-200"
          style={{
            fontFamily: "'DM Sans',sans-serif",
            background: value === o.value ? "linear-gradient(135deg,#1d4ed8,#3b82f6)" : "transparent",
            color: value === o.value ? "#fff" : "rgba(255,255,255,0.4)",
            border: "none",
            cursor: "pointer",
            boxShadow: value === o.value ? "0 2px 8px rgba(59,130,246,0.4)" : "none",
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}