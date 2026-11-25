import { Panel, PanelNote } from "./Panel";
import type { TopService } from "../types/dashboardTypes";


export function TopServicesPanel({ services, loading }: { services: TopService[]; loading: boolean }) {
  const max = Math.max(1, ...services.map((s) => s.count));

  return (
    <Panel title="Most booked services" subtitle="Your top 5 by bookings" delay={420}>
      {loading ? (
        <PanelNote>Loading…</PanelNote>
      ) : services.length === 0 ? (
        <PanelNote>No bookings yet.</PanelNote>
      ) : (
        <ul className="space-y-4">
          {services.map((s) => (
            <li key={s.categoryId}>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-2 text-[13px]" style={{ color: "rgba(255,255,255,0.8)", fontFamily: "'DM Sans',sans-serif" }}>
                  {s.icon && <img src={s.icon} alt="" className="h-4 w-4 object-contain" />}
                  {s.name}
                </span>
                <span className="text-[13px] font-semibold text-white">{s.count}</span>
              </div>
              <div className="h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.07)" }}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${(s.count / max) * 100}%`, background: "linear-gradient(90deg,#3b82f6,#06b6d4)" }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
