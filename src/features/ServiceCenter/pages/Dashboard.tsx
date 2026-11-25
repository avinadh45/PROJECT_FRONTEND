
import { useState,useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useServiceCenterAuth } from "../hooks/useServiceCenterAuth";
import { useSubscriptionStatus } from "../context/SubscriptionStatusContext";
import { useDashboardSummary, useDashboardTrends, useTodayBookings } from "../hooks/useDashboard";
import SubscriptionBanner from "../components/SubscriptionBanner";
import { CalendarCheck, IndianRupee, Star, Wrench } from "lucide-react";
import { formatRupees } from "../../../shared/utils/dashboardFormat";
import { StatCard } from "../components/StatCard";
import { TrendPanel } from "../components/TrendPanel"; 
import { TopServicesPanel } from "../components/TopServicesPanel";
import { AttentionPanel } from "../components/AttentionPanel";
import { StatusPanel } from "../components/StatusPanel";
import { TodayPanel } from "../components/TodayPanel";
import type { TrendRange } from "../types/dashboardTypes";
export default function Dashboard() {
  const navigate = useNavigate();
  const { fetchStatus } = useServiceCenterAuth();
  const { activeSubscription } = useSubscriptionStatus();
  const [range, setRange] = useState<TrendRange>("week");

  const summary = useDashboardSummary();
  const trends = useDashboardTrends(range);
  const today = useTodayBookings();

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const s = summary.data;

  const stats = [
    {
      label: "Today's jobs",
      value: s ? String(s.todayCount) : "—",
      hint: "scheduled for today",
      accentColor: "#3b82f6",
      icon: <CalendarCheck size={14} />,
    },
    {
      label: "Open jobs",
      value: s ? String(s.openJobs) : "—",
      hint: "upcoming and in progress",
      accentColor: "#f59e0b",
      icon: <Wrench size={14} />,
    },
    {
      label: "Earned this month",
      value: s ? formatRupees(s.earnings.thisMonth) : "—",
      hint:
        s && s.earnings.pendingInvoices > 0
          ? `${formatRupees(s.earnings.pendingPayout)} pending · ${s.earnings.pendingInvoices} unpaid`
          : "after platform fee",
      accentColor: "#06b6d4",
      icon: <IndianRupee size={14} />,
    },
    {
      label: "Rating",
      value: s?.rating.average != null ? s.rating.average.toFixed(1) : "—",
      hint: s ? (s.rating.count === 0 ? "no reviews yet" : `${s.rating.count} review${s.rating.count === 1 ? "" : "s"}`) : "",
      accentColor: "#10b981",
      icon: <Star size={14} />,
    },
  ];

  return (
    <div>
      <div className="flex-1 overflow-y-auto p-6 lg:p-8" style={{ background: "#060a14" }}>
        {!activeSubscription && <SubscriptionBanner onSubscribe={() => navigate("/service-center/subscription")} />}

        {summary.isError && (
          <div
            className="mb-5 flex items-center justify-between rounded-xl px-4 py-3 text-[13px]"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", color: "#fca5a5" }}
          >
            Could not load dashboard data.
            <button type="button" onClick={() => summary.refetch()} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}

        <div className="mb-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <StatCard key={stat.label} {...stat} delay={i * 80} />
          ))}
        </div>

        <div className="mb-7 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <TrendPanel data={trends.data} loading={trends.isLoading} range={range} onRangeChange={setRange} />
          <AttentionPanel actions={s?.actions} loading={summary.isLoading} onOpen={(path) => navigate(path)} />
        </div>

        <div className="mb-7 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <TopServicesPanel services={s?.topServices ?? []} loading={summary.isLoading} />
          <StatusPanel breakdown={s?.statusBreakdown ?? []} loading={summary.isLoading} />
        </div>

        <TodayPanel
          bookings={today.data ?? []}
          loading={today.isLoading}
          onOpen={(id) => navigate(`/service-center/bookings/${id}`)}
        />
      </div>
    </div>
  );
}