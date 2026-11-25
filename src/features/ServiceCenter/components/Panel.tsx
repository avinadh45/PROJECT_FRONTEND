
import type { ReactNode } from "react";


interface PanelProps {

    title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function Panel({ title, subtitle, action, children, className = "", delay = 0 }: PanelProps) {
  return (
    <div
      className={`rounded-2xl p-6 ${className}`}
      style={{
        background: "linear-gradient(145deg,rgba(14,20,40,0.9),rgba(10,15,30,0.95))",
        border: "1px solid rgba(255,255,255,0.07)",
        animation: `fadeUp .5s ease ${delay}ms both`,
      }}
    >
      {(title || action) && (
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            {title && (
              <h3 className="text-[15px] font-bold text-white" style={{ fontFamily: "'Syne',sans-serif" }}>
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="mt-0.5 text-[12px]" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans',sans-serif" }}>
                {subtitle}
              </p>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function PanelNote({ children }: { children: ReactNode }) {
  return (
    <p className="py-10 text-center text-[13px]" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans',sans-serif" }}>
      {children}
    </p>
  );
}