import { Panel, PanelNote } from "./Panel";
import { statusMeta } from "../../../shared/utils/dashboardFormat";
import type { TodayBooking } from "../types/dashboardTypes";

const COLUMNS = ["Time", "Vehicle", "Service", "Customer", "Status"];
const cell = { fontFamily: "'DM Sans',sans-serif" };

interface Props { 

    bookings : TodayBooking[];
    loading: boolean;
    onOpen: (bookingId:string)=> void
}

export function TodayPanel({ bookings, loading, onOpen }: Props) {
  const subtitle = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  return (
    <Panel title="Today's schedule" subtitle={subtitle} delay={560}>
      {loading ? (
        <PanelNote>Loading…</PanelNote>
      ) : bookings.length === 0 ? (
        <PanelNote>No bookings scheduled for today.</PanelNote>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                {COLUMNS.map((h) => (
                  <th
                    key={h}
                    className="px-3 py-3 text-left text-[11.5px] font-semibold uppercase tracking-wider"
                    style={{ color: "rgba(255,255,255,0.3)", ...cell }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.map((b, i) => {
                const meta = statusMeta(b.status);
                return (
                  <tr
                    key={b.id}
                    role="link"
                    tabIndex={0}
                    onClick={() => onOpen(b.id)}
                    onKeyDown={(e) => e.key === "Enter" && onOpen(b.id)}
                    className="cursor-pointer transition-colors hover:bg-white/[0.025] focus-visible:bg-white/[0.04] focus-visible:outline-none"
                    style={{ borderBottom: i < bookings.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
                  >
                    <td className="whitespace-nowrap px-3 py-3.5 text-[13px] font-semibold" style={{ color: "#60a5fa", ...cell }}>
                      {b.startTime} - {b.endTime}
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="text-[13px]" style={{ color: "rgba(255,255,255,0.85)", ...cell }}>{b.vehicle || "—"}</p>
                      {b.registrationNumber && (
                        <p className="text-[11.5px]" style={{ color: "rgba(255,255,255,0.35)", ...cell }}>{b.registrationNumber}</p>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-[13px]" style={{ color: "rgba(255,255,255,0.6)", ...cell }}>{b.serviceName ?? "—"}</td>
                    <td className="px-3 py-3.5 text-[13px]" style={{ color: "rgba(255,255,255,0.6)", ...cell }}>{b.customerName ?? "—"}</td>
                    <td className="px-3 py-3.5">
                      <span
                        className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold"
                        style={{ background: `${meta.color}1f`, color: meta.color, ...cell }}
                      >
                        {meta.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}