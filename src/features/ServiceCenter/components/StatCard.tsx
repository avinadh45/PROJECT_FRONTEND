import type { ReactNode } from "react";


interface StatCardProps {
  label: string;
  value: string;
  hint: string;
  accentColor: string;
  icon: ReactNode;
  delay?: number;
}

export function StatCard({ label, value, hint, accentColor, icon, delay = 0 }: StatCardProps) {
  return (
    <div
      className="flex cursor-default flex-col justify-between rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1"
      style={{
        background: "linear-gradient(145deg, rgba(14,20,40,0.9), rgba(10,15,30,0.95))",
        border: "1px solid rgba(255,255,255,0.07)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
        animation: `fadeUp .5s ease ${delay}ms both`,
        minHeight: "130px",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = `${accentColor}44`;
        e.currentTarget.style.boxShadow = `0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px ${accentColor}22`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
        e.currentTarget.style.boxShadow = "0 4px 24px rgba(0,0,0,0.3)";
      }}
    >
      <div className="mb-3 flex items-start justify-between">
        <span className="text-[12.5px] font-medium" style={{ color: "rgba(255,255,255,0.45)", fontFamily: "'DM Sans',sans-serif" }}>
          {label}
        </span>
        <div
          className="flex h-8 w-8 items-center justify-center rounded-lg"
          style={{ background: `${accentColor}18`, border: `1px solid ${accentColor}33`, color: accentColor }}
        >
          {icon}
        </div>
      </div>

      <div>
        <div
          className="mb-2 font-extrabold tracking-tight text-white"
          style={{ fontFamily: "'Syne', sans-serif", fontSize: "28px", letterSpacing: "-0.5px" }}
        >
          {value}
        </div>
        <div className="flex items-center gap-2">
          <div className="h-0.5 flex-1 rounded-full" style={{ background: `linear-gradient(90deg, ${accentColor}, transparent)` }} />
          <span className="text-[11.5px] font-medium" style={{ color: "rgba(255,255,255,0.45)", fontFamily: "'DM Sans',sans-serif" }}>
            {hint}
          </span>
        </div>
      </div>
    </div>
  );
}