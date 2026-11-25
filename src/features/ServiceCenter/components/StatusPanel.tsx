import  { Cell, Pie, PieChart} from "recharts"
import { Panel, PanelNote } from "./Panel"
import { statusMeta } from "../../../shared/utils/dashboardFormat";

interface Props { 

    breakdown : { status:string; count:number }[];
    loading: boolean;
}

export function StatusPanel({ breakdown, loading }: Props) {
  const total = breakdown.reduce((sum, b) => sum + b.count, 0);
  const slices = breakdown.filter((b) => b.count > 0).map((b) => ({ ...b, ...statusMeta(b.status) }));

  return (
    <Panel title="Booking status" subtitle="All time" delay={480}>
      {loading ? (
        <PanelNote>Loading…</PanelNote>
      ) : total === 0 ? (
        <PanelNote>No bookings yet.</PanelNote>
      ) : (
        <div className="flex items-center gap-6">
          <div className="relative shrink-0" style={{ width: 150, height: 150 }}>
            <PieChart width={150} height={150}>
              <Pie data={slices} dataKey="count" nameKey="label" innerRadius={48} outerRadius={70} paddingAngle={2} stroke="none">
                {slices.map((s) => (
                  <Cell key={s.status} fill={s.color} />
                ))}
              </Pie>
            </PieChart>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-white" style={{ fontFamily: "'Syne',sans-serif" }}>{total}</span>
              <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.35)" }}>bookings</span>
            </div>
          </div>

          <ul className="flex-1 space-y-2">
            {breakdown.map((b) => {
              const meta = statusMeta(b.status);
              return (
                <li key={b.status} className="flex items-center justify-between text-[13px]">
                  <span className="flex items-center gap-2" style={{ color: "rgba(255,255,255,0.7)", fontFamily: "'DM Sans',sans-serif" }}>
                    <span className="h-2 w-2 rounded-full" style={{ background: meta.color }} />
                    {meta.label}
                  </span>
                  <span className="font-semibold text-white">{b.count}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Panel>
  );
}