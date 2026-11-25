import { Panel, PanelNote } from "./Panel";
import type { DashboardSummary } from "../types/dashboardTypes";


const ITEMS = [
  { key: "refundsDue", label: "Refunds to process", path: "/service-center/bookings" },
  { key: "awaitingInvoice", label: "Completed jobs awaiting invoice", path: "/service-center/bookings" },
  { key: "pendingConcerns", label: "Concern requests to review", path: "/service-center/concern" },
] as const;



interface Props { 

    actions?: DashboardSummary["actions"];
    loading: boolean;
    onOpen:( path:string )=> void 
}

export function AttentionPanel({ actions, loading, onOpen }: Props) {
  const total = actions ? ITEMS.reduce((sum, item) => sum + actions[item.key], 0) : 0;

  return (
    <Panel title="Needs your attention" subtitle="Things waiting on you" delay={400}>
      {loading || !actions ? (
        <PanelNote>Loading…</PanelNote>
      ) : total === 0 ? (
        <PanelNote>You're all caught up.</PanelNote>
      ) : (
        <ul className="space-y-2.5">
          {ITEMS.map((item) => {
            const count = actions[item.key];
            return (
              <li key={item.key}>
                <button
                  type="button"
                  onClick={() => onOpen(item.path)}
                  disabled={count === 0}
                  className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left transition-colors hover:bg-white/5 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
                  style={{ border: "1px solid rgba(255,255,255,0.07)" }}
                >
                  <span className="text-[13px]" style={{ color: "rgba(255,255,255,0.8)", fontFamily: "'DM Sans',sans-serif" }}>
                    {item.label}
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[12px] font-semibold"
                    style={{
                      background: count > 0 ? "rgba(245,158,11,0.15)" : "rgba(255,255,255,0.06)",
                      color: count > 0 ? "#fbbf24" : "rgba(255,255,255,0.4)",
                    }}
                  >
                    {count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}