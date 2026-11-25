import { useState } from "react";
import { Area,AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Panel,PanelNote } from "./Panel";
import { SegmentedControl } from "./SegmentedControl";
import { formatCompact,formatRupees,formatTrendLabel } from "../../../shared/utils/dashboardFormat";
import type { DashboardTrend,TrendRange } from "../types/dashboardTypes";


type Metric = "bookings" | "earnings";

const METRICS: Record<Metric, { label: string; color: string; format: (n: number) => string; axis: (n: number) => string }> = {
  bookings: { label: "Bookings", color: "#3b82f6", format: (n) => String(n), axis: (n) => String(n) },
  earnings: { label: "Earnings", color: "#06b6d4", format: formatRupees, axis: formatCompact },
}

const RANGE_OPTIONS: { value: TrendRange; label: string }[] = [
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

const METRIC_OPTIONS: { value: Metric; label: string }[] = [
  { value: "bookings", label: "Bookings" },
  { value: "earnings", label: "Earnings" },
];

const tick = { fill: "rgba(255,255,255,0.35)", fontSize: 11 };

interface Props {
  data?: DashboardTrend;
  loading: boolean;
  range: TrendRange;
  onRangeChange: (range: TrendRange) => void;
}

export function TrendPanel({ data, loading, range, onRangeChange }: Props) {
  const [metric, setMetric] = useState<Metric>("bookings");
  const m = METRICS[metric];

  const granularity = data?.granularity ?? "day";
  const points = (data?.points ?? []).map((p) => ({ label: formatTrendLabel(p.key, granularity), value: p[metric] }));
  const total = points.reduce((sum, p) => sum + p.value, 0);

  return (
    <Panel
      className="lg:col-span-2"
      title="Growth"
      subtitle={range === "week" ? "Last 7 days" : "Last 6 months"}
      delay={320}
      action={
        <div className="flex flex-wrap justify-end gap-2">
          <SegmentedControl options={METRIC_OPTIONS} value={metric} onChange={setMetric} />
          <SegmentedControl options={RANGE_OPTIONS} value={range} onChange={onRangeChange} />
        </div>
      }
    >
      <p className="mb-2 text-2xl font-extrabold text-white" style={{ fontFamily: "'Syne',sans-serif" }}>
        {m.format(total)}
        <span className="ml-2 text-[12px] font-normal" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans',sans-serif" }}>
          {m.label.toLowerCase()} in this period
        </span>
      </p>

      <div style={{ height: 240 }}>
        {loading && !data ? (
          <PanelNote>Loading…</PanelNote>
        ) : total === 0 ? (
          <PanelNote>No {m.label.toLowerCase()} in this period yet.</PanelNote>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`fill-${metric}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={m.color} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={m.color} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
              <YAxis tick={tick} axisLine={false} tickLine={false} width={44} allowDecimals={false} tickFormatter={m.axis} />
              <Tooltip
                contentStyle={{ background: "#0a0f1e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
                labelStyle={{ color: "rgba(255,255,255,0.6)" }}
                itemStyle={{ color: "#fff" }}
                cursor={{ stroke: "rgba(255,255,255,0.15)" }}
                formatter={(value) => [m.format(Number(value)), m.label]}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={m.color}
                strokeWidth={2.5}
                fill={`url(#fill-${metric})`}
                dot={{ r: 3, fill: "#080c18", stroke: m.color, strokeWidth: 2 }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </Panel>
  );
}