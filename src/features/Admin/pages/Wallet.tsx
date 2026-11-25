// features/Admin/pages/AdminWalletPage.tsx
// Presentational only: no fetching, no mock data. Everything arrives through props.
import { AlertCircle, ChevronLeft, ChevronRight, Inbox, Wallet } from "lucide-react";
import type {
  WalletResponse,
  WalletTransaction,
  WalletTransactionStatus,
} from "../../../shared/types/wallet";

// ── Props ─────────────────────────────────────────────────────────────────────
interface AdminWalletPageProps {
  data: WalletResponse | undefined;
  isLoading: boolean;
  isError: boolean;
  onPageChange: (page: number) => void;
  onRetry: () => void;
}

// ── Design tokens (same family as the admin dashboard) ────────────────────────
const ACCENT = "#10b981";
const CARD_BG = "linear-gradient(145deg,rgba(13,20,16,0.9),rgba(10,15,12,0.95))";
const CARD_BORDER = "1px solid rgba(255,255,255,0.07)";
const HEADING_FONT = "'Syne',sans-serif";
const BODY_FONT = "'DM Sans',sans-serif";

// ── Helpers (every one tolerates a missing value, so one bad row cannot blank the page) ──
const formatMoney = (n: number | null | undefined) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n ?? 0);

const formatDate = (iso: string | null | undefined) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
};

// Kept as plain string maps so the page still works before the shared union is widened
const SOURCE_LABEL: Record<string, string> = {
  platform_fee: "Platform fee",
  advance_fee: "Advance fee",
  subscription: "Subscription",
  advance_fee_refund: "Fee returned (refund)",
  invoice_payout: "Repair payout",
  advance_payout: "Advance payout",
  advance_refund: "Advance refund",
};

const SOURCE_COLOR: Record<string, string> = {
  platform_fee: "#10b981",
  advance_fee: "#06b6d4",
  subscription: "#8b5cf6",
  advance_fee_refund: "#f87171",
};

const REFERENCE_LABEL: Record<string, string> = {
  invoice: "Invoice",
  booking: "Booking",
  subscription: "Payment",
};

const referenceLabel = (t: WalletTransaction) => {
  const id = t.referenceId ? t.referenceId.slice(-6).toUpperCase() : "—";
  return `${REFERENCE_LABEL[t.referenceType] ?? "Ref"} #${id}`;
};

const STATUS_COLORS: Record<WalletTransactionStatus, { bg: string; c: string }> = {
  completed: { bg: "rgba(16,185,129,0.12)", c: "#34d399" },
  pending: { bg: "rgba(245,158,11,0.12)", c: "#fbbf24" },
  failed: { bg: "rgba(239,68,68,0.12)", c: "#f87171" },
};

// ── Small pieces ──────────────────────────────────────────────────────────────
function SourcePill({ source }: { source: string | undefined }) {
  const color = (source && SOURCE_COLOR[source]) ?? "#94a3b8";
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold"
      style={{ background: `${color}1f`, color, border: `1px solid ${color}40`, fontFamily: BODY_FONT }}
    >
      {(source && SOURCE_LABEL[source]) ?? "Transaction"}
    </span>
  );
}

function StatusPill({ status }: { status: WalletTransactionStatus | undefined }) {
  const sc = (status && STATUS_COLORS[status]) ?? STATUS_COLORS.pending;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize"
      style={{ background: sc.bg, color: sc.c, border: `1px solid ${sc.c}30`, fontFamily: BODY_FONT }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: sc.c }} />
      {status ?? "unknown"}
    </span>
  );
}

function Amount({ t }: { t: WalletTransaction }) {
  const credit = t.type === "credit";
  return (
    <span className="font-bold" style={{ color: credit ? "#34d399" : "#f87171", fontFamily: HEADING_FONT }}>
      {credit ? "+" : "−"}
      {formatMoney(t.amount)}
    </span>
  );
}

function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-xl ${className}`} style={{ background: "rgba(255,255,255,0.05)" }} />;
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function AdminWalletPage({ data, isLoading, isError, onPageChange, onRetry }: AdminWalletPageProps) {
  const header = (
    <div className="mb-6">
      <h1 className="text-2xl font-extrabold tracking-tight text-white" style={{ fontFamily: HEADING_FONT }}>
        Platform Wallet
      </h1>
      <p className="mt-1 text-[12.5px]" style={{ color: "rgba(255,255,255,0.4)", fontFamily: BODY_FONT }}>
        Platform fees and subscription income
      </p>
    </div>
  );

  const shell = (children: React.ReactNode) => (
    <div className="flex-1 overflow-y-auto p-6 lg:p-7" style={{ background: "#0a120e" }}>
      <div className="mx-auto w-full max-w-5xl">{children}</div>
    </div>
  );

  // ── loading ────────────────────────────────────────────
  if (isLoading) {
    return shell(
      <>
        {header}
        <Skeleton className="mb-6 h-36" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      </>,
    );
  }

  // ── error (also covers a malformed response) ───────────
  if (isError || !data || !data.pagination || !Array.isArray(data.transactions)) {
    return shell(
      <>
        {header}
        <div
          className="flex flex-col items-center gap-3 rounded-2xl p-10 text-center"
          style={{ background: CARD_BG, border: CARD_BORDER }}
        >
          <AlertCircle size={28} color="#f87171" />
          <p className="text-[14px] font-semibold text-white" style={{ fontFamily: HEADING_FONT }}>
            Could not load the platform wallet
          </p>
          <button
            onClick={onRetry}
            className="rounded-lg px-4 py-2 text-[12px] font-bold text-white"
            style={{ background: ACCENT, border: "none", cursor: "pointer", fontFamily: HEADING_FONT }}
          >
            Retry
          </button>
        </div>
      </>,
    );
  }

  const { balance, transactions, pagination } = data;

  return shell(
    <>
      {header}

      {/* ── Balance card ─────────────────────────────────── */}
      <div
        className="mb-6 flex items-center justify-between gap-4 rounded-2xl p-6"
        style={{
          background: `linear-gradient(135deg, ${ACCENT}26, rgba(10,15,12,0.95) 70%)`,
          border: `1px solid ${ACCENT}33`,
        }}
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.45)", fontFamily: BODY_FONT }}>
            Platform balance
          </p>
          <p className="mt-2 text-4xl font-extrabold tracking-tight text-white" style={{ fontFamily: HEADING_FONT }}>
            {formatMoney(balance)}
          </p>
          <p className="mt-2 text-[12px]" style={{ color: "rgba(255,255,255,0.4)", fontFamily: BODY_FONT }}>
            {pagination.total} {pagination.total === 1 ? "transaction" : "transactions"}
          </p>
        </div>
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
          style={{ background: `${ACCENT}1f`, border: `1px solid ${ACCENT}40`, color: ACCENT }}
        >
          <Wallet size={26} />
        </div>
      </div>

      {/* ── Transaction history ──────────────────────────── */}
      <div className="rounded-2xl p-5" style={{ background: CARD_BG, border: CARD_BORDER }}>
        <h2 className="mb-4 text-[14.5px] font-bold text-white" style={{ fontFamily: HEADING_FONT }}>
          Transaction history
        </h2>

        {transactions.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <Inbox size={30} color="rgba(255,255,255,0.25)" />
            <p className="max-w-xs text-[12.5px]" style={{ color: "rgba(255,255,255,0.4)", fontFamily: BODY_FONT }}>
              No transactions yet. Platform fees and subscription payments will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    {["Date", "Source", "Reference", "Amount", "Balance after", "Status"].map((h, i) => (
                      <th
                        key={h}
                        className={`pb-3 pr-4 text-[11px] font-semibold uppercase tracking-wider ${i === 3 || i === 4 ? "text-right" : "text-left"}`}
                        style={{ color: "rgba(255,255,255,0.28)", fontFamily: BODY_FONT }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t, i) => (
                    <tr
                      key={t.id ?? i}
                      style={{ borderBottom: i < transactions.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
                    >
                      <td className="py-3 pr-4 text-[12px]" style={{ color: "rgba(255,255,255,0.45)", fontFamily: BODY_FONT }}>
                        {formatDate(t.createdAt)}
                      </td>
                      <td className="py-3 pr-4">
                        <SourcePill source={t.source} />
                      </td>
                      <td className="py-3 pr-4 text-[12px]" style={{ color: "rgba(255,255,255,0.55)", fontFamily: BODY_FONT }}>
                        {referenceLabel(t)}
                      </td>
                      <td className="py-3 pr-4 text-right text-[13px]">
                        <Amount t={t} />
                      </td>
                      <td className="py-3 pr-4 text-right text-[12.5px]" style={{ color: "rgba(255,255,255,0.6)", fontFamily: BODY_FONT }}>
                        {formatMoney(t.balanceAfter)}
                      </td>
                      <td className="py-3">
                        <StatusPill status={t.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* mobile cards */}
            <div className="space-y-3 md:hidden">
              {transactions.map((t, i) => (
                <div
                  key={t.id ?? i}
                  className="rounded-xl p-4"
                  style={{ background: "rgba(255,255,255,0.035)", border: "1px solid rgba(255,255,255,0.08)" }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <SourcePill source={t.source} />
                    <div className="text-[14px]">
                      <Amount t={t} />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11.5px]" style={{ color: "rgba(255,255,255,0.4)", fontFamily: BODY_FONT }}>
                        {formatDate(t.createdAt)}
                      </p>
                      <p className="mt-0.5 text-[11.5px]" style={{ color: "rgba(255,255,255,0.4)", fontFamily: BODY_FONT }}>
                        {referenceLabel(t)} · Balance {formatMoney(t.balanceAfter)}
                      </p>
                    </div>
                    <StatusPill status={t.status} />
                  </div>
                </div>
              ))}
            </div>

            {/* pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-5 flex items-center justify-between">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => onPageChange(pagination.page - 1)}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[12px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-30"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", fontFamily: BODY_FONT }}
                >
                  <ChevronLeft size={14} /> Previous
                </button>
                <span className="text-[12px]" style={{ color: "rgba(255,255,255,0.45)", fontFamily: BODY_FONT }}>
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => onPageChange(pagination.page + 1)}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[12px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-30"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", fontFamily: BODY_FONT }}
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>,
  );
}