// src/pages/AdminDashboard.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFetch } from "../hook/useFetch";
import {
  getAdminSummary,
  getAdminTrends,
  getAdminVerification,
} from "../service/adminService";
import type { StatWithChange, TrendRange, VerificationStatus } from "../types/adminDashboard";
import NeedsAttentionPanel from "../components/NeedsAttentionPanel";


// ── Helpers ───────────────────────────────────────────────────────────────────
const DAY_MS = 24 * 60 * 60 * 1000;

const formatNumber = (n: number) => new Intl.NumberFormat("en-IN").format(n);

const formatMoney = (n: number) =>
  "₹" + new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(n);

const formatChange = (pct: number | null) =>
  pct === null ? "No previous data" : `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}% vs last month`;

const percentOf = (part: number, total: number) =>
  total === 0 ? 0 : Math.min(100, Math.round((part / total) * 100));

const relativeDate = (iso: string) => {
  const days = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / DAY_MS));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
};

// ── Section state overlay (replaces the old "coming soon" blur) ───────────────
function SectionOverlay({ loading, error }: { loading: boolean; error: string | null }) {
  if (!loading && !error) return null;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        background: "rgba(10,18,14,0.55)",
        borderRadius: "inherit",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 10,
      }}
    >
      <span
        style={{
          color: error ? "#f87171" : "rgba(255,255,255,0.45)",
          fontSize: "12px",
          fontFamily: "'DM Sans',sans-serif",
        }}
      >
        {error ?? "Loading..."}
      </span>
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string;
  change: string;
  pos: boolean;
  color: string;
  icon: React.ReactNode;
  delay?: number;
}

function StatCard({ label, value, change, pos, color, icon, delay = 0 }: StatCardProps) {
  return (
    <div
      className="rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 cursor-default hover:-translate-y-1"
      style={{
        background: "linear-gradient(145deg,rgba(13,20,16,0.9),rgba(10,15,12,0.95))",
        border: "1px solid rgba(255,255,255,0.07)",
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        minHeight: "120px",
        animation: `fadeUp .5s ease ${delay}ms both`,
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = `${color}33`;
        (e.currentTarget as HTMLDivElement).style.boxShadow = `0 8px 28px rgba(0,0,0,0.4), 0 0 0 1px ${color}22`;
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.07)";
        (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 20px rgba(0,0,0,0.3)";
      }}
    >
      <div className="flex items-start justify-between mb-2">
        <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans',sans-serif", fontWeight: 500 }}>
          {label}
        </span>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: `${color}18`, border: `1px solid ${color}30`, color }}
        >
          {icon}
        </div>
      </div>
      <div>
        <div
          className="font-extrabold tracking-tight text-white mb-2"
          style={{ fontFamily: "'Syne',sans-serif", fontSize: "26px", letterSpacing: "-0.5px" }}
        >
          {value}
        </div>
        <div className="flex items-center gap-2">
          <div className="h-0.5 flex-1 rounded-full" style={{ background: `linear-gradient(90deg,${color},transparent)` }} />
          <span style={{ fontSize: "11px", fontWeight: 500, color: pos ? "#34d399" : "#f87171", fontFamily: "'DM Sans',sans-serif" }}>
            {change}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── SVG line chart (now driven by props) ──────────────────────────────────────
interface SalesChartProps {
  data: number[];
  labels: string[];
  money: boolean;
}

function SalesChart({ data, labels, money }: SalesChartProps) {
  if (data.length < 2) {
    return (
      <div
        className="flex items-center justify-center text-[12px]"
        style={{ height: "200px", color: "rgba(255,255,255,0.3)", fontFamily: "'DM Sans',sans-serif" }}
      >
        Not enough data for this range
      </div>
    );
  }

  const W = 660, H = 200;
  const pL = 44, pR = 20, pT = 16, pB = 32;
  const iW = W - pL - pR;
  const iH = H - pT - pB;

  // padding stops a divide-by-zero when every value is equal (e.g. all 0)
  const rawMin = Math.min(...data);
  const rawMax = Math.max(...data);
  const pad = Math.max((rawMax - rawMin) * 0.1, 1);
  const min = Math.max(0, rawMin - pad);
  const max = rawMax + pad;

  const pts = data.map((v, i) => ({
    x: pL + (i / (data.length - 1)) * iW,
    y: pT + iH - ((v - min) / (max - min)) * iH,
  }));

  const lineD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaD =
    lineD +
    ` L${pts[pts.length - 1].x.toFixed(1)},${(pT + iH).toFixed(1)} L${pts[0].x.toFixed(1)},${(pT + iH).toFixed(1)} Z`;

  const gridYs = [0, 0.25, 0.5, 0.75, 1].map((p) => ({
    y: pT + iH * (1 - p),
    v: Math.round(min + (max - min) * p),
  }));

  // show at most ~8 x-axis labels so a month view doesn't overlap
  const labelStep = Math.ceil(data.length / 8);

  const fmtAxis = (v: number) =>
    money ? new Intl.NumberFormat("en-IN", { notation: "compact" }).format(v) : String(v);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: "200px", overflow: "visible" }}>
      <defs>
        <linearGradient id="areaG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="lineG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <filter id="lineGlow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {gridYs.map((g) => (
        <g key={g.y}>
          <line x1={pL} y1={g.y} x2={pL + iW} y2={g.y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
          <text x={pL - 6} y={g.y + 4} textAnchor="end" fill="rgba(255,255,255,0.2)" fontSize="9" fontFamily="DM Sans,sans-serif">
            {fmtAxis(g.v)}
          </text>
        </g>
      ))}

      {pts.map((p, i) => (
        <line key={i} x1={p.x} y1={pT} x2={p.x} y2={pT + iH} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
      ))}

      {labels.slice(0, data.length).map((l, i) =>
        i % labelStep === 0 ? (
          <text
            key={i}
            x={pL + (i / (data.length - 1)) * iW}
            y={H - 6}
            textAnchor="middle"
            fill="rgba(255,255,255,0.3)"
            fontSize="10"
            fontFamily="DM Sans,sans-serif"
          >
            {l}
          </text>
        ) : null
      )}

      <path d={areaD} fill="url(#areaG)" />
      <path
        d={lineD}
        fill="none"
        stroke="url(#lineG)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#lineGlow)"
      />

      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="4" fill="#0a120e" stroke="url(#lineG)" strokeWidth="2" />
          <circle cx={p.x} cy={p.y} r="1.8" fill="#10b981" />
        </g>
      ))}
    </svg>
  );
}

// ── Garage verification card ──────────────────────────────────────────────────
interface VerifCardProps {
  label: string;
  count: number;
  sub: string;
  color: string;
  delay?: number;
}

function VerifCard({ label, count, sub, color, delay = 0 }: VerifCardProps) {
  return (
    <div
      className="flex-1 rounded-xl p-5 transition-all duration-200 hover:-translate-y-0.5 cursor-default"
      style={{
        background: "rgba(255,255,255,0.035)",
        border: "1px solid rgba(255,255,255,0.08)",
        animation: `fadeUp .45s ease ${delay}ms both`,
        minWidth: 0,
      }}
      onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = `${color}35`)}
      onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.08)")}
    >
      <p
        style={{
          fontSize: "10.5px",
          fontWeight: 600,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "rgba(255,255,255,0.38)",
          marginBottom: "10px",
          fontFamily: "'DM Sans',sans-serif",
        }}
      >
        {label}
      </p>
      <div className="flex items-end gap-2">
        <span className="font-extrabold" style={{ fontFamily: "'Syne',sans-serif", fontSize: "32px", letterSpacing: "-1px", color }}>
          {String(count).padStart(2, "0")}
        </span>
        <span className="mb-1.5" style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans',sans-serif" }}>
          {sub}
        </span>
      </div>
    </div>
  );
}

// ── Status badge colours ──────────────────────────────────────────────────────
const STATUS_COLORS: Record<VerificationStatus, { bg: string; c: string }> = {
  pending: { bg: "rgba(245,158,11,0.12)", c: "#fbbf24" },
  approved: { bg: "rgba(16,185,129,0.12)", c: "#34d399" },
  rejected: { bg: "rgba(239,68,68,0.12)", c: "#f87171" },
};

// ── Main ──────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [range, setRange] = useState<TrendRange>("week");
  const [metric, setMetric] = useState<"bookings" | "revenue">("revenue");

  const { data: summary, loading: summaryLoading, error: summaryError } = useFetch(getAdminSummary);
  const { data: trends, loading: trendsLoading, error: trendsError } = useFetch(
    () => getAdminTrends(range),
    [range]
  );
  const { data: verification, loading: verifLoading, error: verifError } = useFetch(getAdminVerification);

  // turns one API stat into the props the card needs
  const view = (stat: StatWithChange | undefined, fmt: (n: number) => string) => ({
    value: stat ? fmt(stat.value) : "—",
    change: stat ? formatChange(stat.changePct) : "",
    pos: stat ? stat.changePct !== null && stat.changePct >= 0 : true,
  });

  const STATS: StatCardProps[] = [
    {
      label: "Total Users",
      color: "#10b981",
      ...view(summary?.totalUsers, formatNumber),
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
        </svg>
      ),
    },
    {
      label: "Total Garages",
      color: "#06b6d4",
      ...view(summary?.totalGarages, formatNumber),
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
          <line x1="12" y1="12" x2="12" y2="16" />
          <line x1="10" y1="14" x2="14" y2="14" />
        </svg>
      ),
    },
    {
      label: "Total Bookings",
      color: "#f59e0b",
      ...view(summary?.totalBookings, formatNumber),
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
          <path d="M8 14h.01M12 14h.01" />
        </svg>
      ),
    },
    {
      label: "Platform Revenue",
      color: "#8b5cf6",
      ...view(summary?.platformRevenue, formatMoney),
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v2m0 8v2m-4-7h2a2 2 0 004 0h2" />
        </svg>
      ),
    },
  ];

  const MINI_STATS = summary
    ? [
        {
          label: "Active Garages",
          val: formatNumber(summary.activeGarages),
          pct: percentOf(summary.activeGarages, summary.totalGarages.value),
          color: "#10b981",
          sub: `of ${formatNumber(summary.totalGarages.value)} total`,
        },
        {
          label: "Pending Approvals",
          val: String(summary.pendingApprovals).padStart(2, "0"),
          pct: percentOf(summary.pendingApprovals, summary.totalGarages.value),
          color: "#f59e0b",
          sub: "awaiting review",
        },
        {
          label: "Active Subscriptions",
          val: formatNumber(summary.subscribedGarages),
          pct: percentOf(summary.subscribedGarages, summary.approvedGarages),
          color: "#8b5cf6",
          sub: `of ${formatNumber(summary.approvedGarages)} approved garages`,
        },
      ]
    : [
        { label: "Active Garages", val: "—", pct: 0, color: "#10b981", sub: "" },
        { label: "Pending Approvals", val: "—", pct: 0, color: "#f59e0b", sub: "" },
        { label: "Active Subscriptions", val: "—", pct: 0, color: "#8b5cf6", sub: "" },
      ];

  const chartData = trends ? trends[metric] : [];
  const chartLabels = trends ? trends.labels : [];

  const cardBg = "linear-gradient(145deg,rgba(13,20,16,0.9),rgba(10,15,12,0.95))";

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-7" style={{ background: "#0a120e" }}>
      {/* ── Stat cards ─────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {STATS.map((s, i) => (
          <div key={s.label} style={{ position: "relative", borderRadius: "1rem" }}>
            <StatCard {...s} delay={i * 70} />
            <SectionOverlay loading={summaryLoading} error={summaryError} />
          </div>
        ))}
      </div>

      {/* ── Needs attention ────────────────────────────────────── */}
      <NeedsAttentionPanel />

      {/* ── Chart + right mini-stats ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        {/* Chart */}
        <div
          className="lg:col-span-2 rounded-2xl p-5"
          style={{
            position: "relative",
            background: cardBg,
            border: "1px solid rgba(255,255,255,0.07)",
            animation: "fadeUp .5s ease 280ms both",
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <h3 className="font-bold text-white text-[14.5px]" style={{ fontFamily: "'Syne',sans-serif" }}>
                {metric === "revenue" ? "Platform Revenue" : "Bookings"}
              </h3>
              <p className="text-[11.5px] mt-0.5" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "'DM Sans',sans-serif" }}>
                {range === "week" ? "Last 7 days" : "Last 30 days"}
              </p>
            </div>

            <div className="flex gap-2">
              {/* metric toggle */}
              <div className="flex rounded-xl overflow-hidden p-0.5" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                {(["revenue", "bookings"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMetric(m)}
                    className="text-[11.5px] font-medium px-3 py-1.5 rounded-lg transition-all duration-200 capitalize"
                    style={{
                      fontFamily: "'DM Sans',sans-serif",
                      background: metric === m ? "linear-gradient(135deg,#059669,#10b981)" : "transparent",
                      color: metric === m ? "#fff" : "rgba(255,255,255,0.4)",
                      border: "none",
                      cursor: "pointer",
                      boxShadow: metric === m ? "0 2px 8px rgba(16,185,129,0.35)" : "none",
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>

              {/* range toggle */}
              <div className="flex rounded-xl overflow-hidden p-0.5" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                {(["week", "month"] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className="text-[11.5px] font-medium px-3 py-1.5 rounded-lg transition-all duration-200 capitalize"
                    style={{
                      fontFamily: "'DM Sans',sans-serif",
                      background: range === r ? "linear-gradient(135deg,#059669,#10b981)" : "transparent",
                      color: range === r ? "#fff" : "rgba(255,255,255,0.4)",
                      border: "none",
                      cursor: "pointer",
                      boxShadow: range === r ? "0 2px 8px rgba(16,185,129,0.35)" : "none",
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <SalesChart data={chartData} labels={chartLabels} money={metric === "revenue"} />
          <SectionOverlay loading={trendsLoading} error={trendsError} />
        </div>

        {/* Right: quick stats */}
        <div className="flex flex-col gap-4">
          {MINI_STATS.map((item, i) => (
            <div
              key={item.label}
              className="flex-1 rounded-2xl p-4"
              style={{
                position: "relative",
                background: cardBg,
                border: "1px solid rgba(255,255,255,0.07)",
                animation: `fadeUp .5s ease ${360 + i * 80}ms both`,
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.38)", fontFamily: "'DM Sans',sans-serif" }}>
                  {item.label}
                </span>
                <span className="font-bold text-white" style={{ fontFamily: "'Syne',sans-serif", fontSize: "15px" }}>
                  {item.val}
                </span>
              </div>
              <div className="h-1.5 rounded-full mb-1.5" style={{ background: "rgba(255,255,255,0.07)" }}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${item.pct}%`, background: `linear-gradient(90deg,${item.color},${item.color}88)` }}
                />
              </div>
              <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.28)", fontFamily: "'DM Sans',sans-serif" }}>
                {item.sub}
              </span>
              <SectionOverlay loading={summaryLoading} error={summaryError} />
            </div>
          ))}
        </div>
      </div>

      {/* ── Garage Verification ────────────────────────────────── */}
      <div
        className="rounded-2xl p-6"
        style={{
          position: "relative",
          background: cardBg,
          border: "1px solid rgba(255,255,255,0.07)",
          animation: "fadeUp .5s ease 520ms both",
        }}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-bold text-white text-[14.5px]" style={{ fontFamily: "'Syne',sans-serif" }}>
              Garage Verification Status
            </h3>
            <p className="text-[11.5px] mt-0.5" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "'DM Sans',sans-serif" }}>
              Verification pipeline overview
            </p>
          </div>
          <button
            onClick={() => navigate("/admin/garage-verification")}
            className="text-[12px] font-bold uppercase tracking-wider px-4 py-2 rounded-lg transition-all duration-200"
            style={{
              background: "linear-gradient(135deg,#059669,#10b981)",
              border: "none",
              color: "#fff",
              fontFamily: "'Syne',sans-serif",
              letterSpacing: "0.07em",
              cursor: "pointer",
              boxShadow: "0 2px 12px rgba(16,185,129,0.3)",
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)")}
          >
            View All
          </button>
        </div>

        {/* Verif cards */}
        <div className="flex flex-col sm:flex-row gap-4">
          <VerifCard label="Pending Requests" count={verification?.counts.pending ?? 0} sub="Requests" color="#f59e0b" delay={0} />
          <VerifCard label="Approved Garages" count={verification?.counts.approved ?? 0} sub="Active" color="#10b981" delay={80} />
          <VerifCard label="Rejected Requests" count={verification?.counts.rejected ?? 0} sub="Closed" color="#f87171" delay={160} />
        </div>

        {/* Recent table */}
        <div className="mt-5" style={{ borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: "18px" }}>
          <p
            style={{
              fontSize: "11.5px",
              fontWeight: 600,
              color: "rgba(255,255,255,0.3)",
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              marginBottom: "12px",
              fontFamily: "'DM Sans',sans-serif",
            }}
          >
            Recent Applications
          </p>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  {["Garage Name", "Owner", "Location", "Submitted", "Status"].map((h) => (
                    <th
                      key={h}
                      className="text-left pb-3 pr-4"
                      style={{
                        fontSize: "11px",
                        color: "rgba(255,255,255,0.28)",
                        fontWeight: 600,
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                        fontFamily: "'DM Sans',sans-serif",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {verification && verification.recent.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[12.5px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "'DM Sans',sans-serif" }}>
                      No applications yet
                    </td>
                  </tr>
                )}

                {verification?.recent.map((row, i, arr) => {
                  const sc = STATUS_COLORS[row.status] ?? STATUS_COLORS.pending;
                  return (
                    <tr
                      key={row.id}
                      className="transition-colors"
                      style={{ borderBottom: i < arr.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
                      onMouseEnter={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = "rgba(255,255,255,0.025)")}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = "transparent")}
                    >
                      <td className="py-3 pr-4">
                        <span className="text-[13px] font-semibold text-white" style={{ fontFamily: "'DM Sans',sans-serif" }}>
                          {row.name}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <span className="text-[12.5px]" style={{ color: "rgba(255,255,255,0.55)", fontFamily: "'DM Sans',sans-serif" }}>
                          {row.ownerName}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <span className="text-[12.5px]" style={{ color: "rgba(255,255,255,0.45)", fontFamily: "'DM Sans',sans-serif" }}>
                          {row.city}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <span className="text-[12px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "'DM Sans',sans-serif" }}>
                          {relativeDate(row.createdAt)}
                        </span>
                      </td>
                      <td className="py-3">
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize"
                          style={{ background: sc.bg, color: sc.c, fontFamily: "'DM Sans',sans-serif", border: `1px solid ${sc.c}30` }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: sc.c }} />
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <SectionOverlay loading={verifLoading} error={verifError} />
      </div>
    </div>
  );
}