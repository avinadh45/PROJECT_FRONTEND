// components/admin/dashboard/NeedsAttentionPanel.tsx
import { Link } from "react-router-dom";
import { useFetch } from "../hook/useFetch"
import { getAdminAttention } from "../service/adminService"

const DAY_MS = 24 * 60 * 60 * 1000;

const daysAgo = (iso: string | null): number =>
  iso ? Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / DAY_MS)) : 0;

interface ItemProps {
  label: string;
  detail: string;
  count: number;
  to: string;
  color: string;
}

function AttentionItem({ label, detail, count, to, color }: ItemProps) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between rounded-xl p-4 transition-all duration-200 hover:-translate-y-0.5"
      style={{
        background: "rgba(255,255,255,0.035)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <div>
        <p className="text-[13px] font-semibold text-white" style={{ fontFamily: "'DM Sans',sans-serif" }}>
          {label}
        </p>
        <p className="mt-0.5 text-[11.5px]" style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans',sans-serif" }}>
          {detail}
        </p>
      </div>
      <span
        className="rounded-full px-3 py-1 text-[13px] font-bold"
        style={{
          background: `${color}1f`,
          color,
          border: `1px solid ${color}40`,
          fontFamily: "'Syne',sans-serif",
        }}
      >
        {count}
      </span>
    </Link>
  );
}

export default function NeedsAttentionPanel() {
  const { data: attention, loading, error } = useFetch(getAdminAttention);

  return (
    <div
      className="mb-6 rounded-2xl p-5"
      style={{
        background: "linear-gradient(145deg,rgba(13,20,16,0.9),rgba(10,15,12,0.95))",
        border: "1px solid rgba(255,255,255,0.07)",
        animation: "fadeUp .5s ease 300ms both",
      }}
    >
      <h3 className="mb-4 text-[14.5px] font-bold text-white" style={{ fontFamily: "'Syne',sans-serif" }}>
        Needs Attention
      </h3>

      {loading && (
        <p className="text-[12.5px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "'DM Sans',sans-serif" }}>
          Loading...
        </p>
      )}

      {error && (
        <p className="text-[12.5px]" style={{ color: "#f87171", fontFamily: "'DM Sans',sans-serif" }}>
          {error}
        </p>
      )}

      {attention && attention.totalIssues === 0 && (
        <p className="py-4 text-center text-[12.5px]" style={{ color: "#34d399", fontFamily: "'DM Sans',sans-serif" }}>
          All clear. Nothing needs your attention.
        </p>
      )}

      {attention && attention.totalIssues > 0 && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {attention.pendingVerifications.count > 0 && (
            <AttentionItem
              label="Garage applications waiting"
              detail={`Oldest waiting ${daysAgo(attention.pendingVerifications.oldestAt)} day(s)`}
              count={attention.pendingVerifications.count}
              to="/admin/garage-verification"
              color="#f59e0b"
            />
          )}

          {attention.staleConcerns.count > 0 && (
            <AttentionItem
              label="Concerns with no response"
              detail={`Oldest raised ${daysAgo(attention.staleConcerns.oldestAt)} day(s) ago`}
              count={attention.staleConcerns.count}
              to="/admin/concerns"
              color="#f87171"
            />
          )}

          {attention.subscriptionIssues.expired + attention.subscriptionIssues.expiringSoon > 0 && (
            <AttentionItem
              label="Subscription issues"
              detail={`${attention.subscriptionIssues.expired} expired · ${attention.subscriptionIssues.expiringSoon} expiring soon`}
              count={attention.subscriptionIssues.expired + attention.subscriptionIssues.expiringSoon}
              to="/admin/service-centers"
              color="#8b5cf6"
            />
          )}
        </div>
      )}
    </div>
  );
}