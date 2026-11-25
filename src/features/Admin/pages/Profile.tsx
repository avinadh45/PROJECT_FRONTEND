
import { AlertCircle, ChevronRight, Mail, ShieldCheck, Wallet, CalendarDays } from "lucide-react";
//import type { AdminProfile } from "../../../shared/types/adminProfile";
import type { AdminProfile } from "../types/adminDashboard";

interface AdminProfilePageProps {
  profile: AdminProfile | undefined;
  walletBalance: number | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onWalletClick: () => void; 
}


const ACCENT = "#10b981";
const CARD_BG = "linear-gradient(145deg,rgba(13,20,16,0.9),rgba(10,15,12,0.95))";
const CARD_BORDER = "1px solid rgba(255,255,255,0.07)";
const HEADING_FONT = "'Syne',sans-serif";
const BODY_FONT = "'DM Sans',sans-serif";

const formatMoney = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);

const formatDate = (iso: string | null | undefined) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
};

const initials = (name: string | undefined) => {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join("");
};

// ── Small pieces ──────────────────────────────────────────────────────────────
function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-xl ${className}`} style={{ background: "rgba(255,255,255,0.05)" }} />;
}

function DetailRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
        style={{ background: `${ACCENT}18`, border: `1px solid ${ACCENT}30`, color: ACCENT }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.3)", fontFamily: BODY_FONT }}>
          {label}
        </p>
        <p className="mt-0.5 truncate text-[13.5px] text-white" style={{ fontFamily: BODY_FONT }}>
          {value}
        </p>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function AdminProfilePage({
  profile,
  walletBalance,
  isLoading,
  isError,
  onRetry,
  onWalletClick,
}: AdminProfilePageProps) {
  const shell = (children: React.ReactNode) => (
    <div className="flex-1 overflow-y-auto p-6 lg:p-7" style={{ background: "#0a120e" }}>
      <div className="mx-auto w-full max-w-3xl space-y-5">{children}</div>
    </div>
  );

  // ── loading ────────────────────────────────────────────
  if (isLoading) {
    return shell(
      <>
        <Skeleton className="h-36" />
        <Skeleton className="h-24" />
        <Skeleton className="h-56" />
      </>,
    );
  }

  // ── error ──────────────────────────────────────────────
  if (isError || !profile) {
    return shell(
      <div
        className="flex flex-col items-center gap-3 rounded-2xl p-10 text-center"
        style={{ background: CARD_BG, border: CARD_BORDER }}
      >
        <AlertCircle size={28} color="#f87171" />
        <p className="text-[14px] font-semibold text-white" style={{ fontFamily: HEADING_FONT }}>
          Could not load your profile
        </p>
        <button
          onClick={onRetry}
          className="rounded-lg px-4 py-2 text-[12px] font-bold text-white"
          style={{ background: ACCENT, border: "none", cursor: "pointer", fontFamily: HEADING_FONT }}
        >
          Retry
        </button>
      </div>,
    );
  }

  const name = profile.name || "Admin";

  return shell(
    <>
      {/* ── Identity card ────────────────────────────────── */}
      <div
        className="flex items-center gap-5 rounded-2xl p-6"
        style={{
          background: `linear-gradient(135deg, ${ACCENT}26, rgba(10,15,12,0.95) 70%)`,
          border: `1px solid ${ACCENT}33`,
        }}
      >
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-white"
          style={{ background: `linear-gradient(135deg,#059669,${ACCENT})`, fontFamily: HEADING_FONT }}
        >
          {initials(profile.name)}
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-extrabold tracking-tight text-white" style={{ fontFamily: HEADING_FONT }}>
            {name}
          </h1>
          <p className="mt-1 truncate text-[12.5px]" style={{ color: "rgba(255,255,255,0.5)", fontFamily: BODY_FONT }}>
            {profile.email || "—"}
          </p>
          <span
            className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
            style={{ background: `${ACCENT}1f`, color: "#34d399", border: `1px solid ${ACCENT}40`, fontFamily: BODY_FONT }}
          >
            <ShieldCheck size={12} />
            Administrator
          </span>
        </div>
      </div>

      {/* ── Wallet row (opens the wallet page) ───────────── */}
      <button
        onClick={onWalletClick}
        className="flex w-full items-center justify-between gap-4 rounded-2xl p-5 text-left transition-all duration-200 hover:-translate-y-0.5"
        style={{ background: CARD_BG, border: CARD_BORDER, cursor: "pointer" }}
      >
        <div className="flex items-center gap-4">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
            style={{ background: `${ACCENT}1f`, border: `1px solid ${ACCENT}40`, color: ACCENT }}
          >
            <Wallet size={20} />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.4)", fontFamily: BODY_FONT }}>
              Platform wallet
            </p>
            <p className="mt-0.5 text-xl font-extrabold text-white" style={{ fontFamily: HEADING_FONT }}>
              {walletBalance === undefined ? "—" : formatMoney(walletBalance)}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-[12px] font-medium" style={{ color: "#34d399", fontFamily: BODY_FONT }}>
          View transactions <ChevronRight size={15} />
        </span>
      </button>

      {/* ── Account details ──────────────────────────────── */}
      <div className="rounded-2xl p-5" style={{ background: CARD_BG, border: CARD_BORDER }}>
        <h2 className="mb-1 text-[14.5px] font-bold text-white" style={{ fontFamily: HEADING_FONT }}>
          Account details
        </h2>
        <DetailRow icon={<Mail size={15} />} label="Email" value={profile.email || "—"} />
        <DetailRow icon={<ShieldCheck size={15} />} label="Role" value="Administrator" />
        <DetailRow icon={<CalendarDays size={15} />} label="Member since" value={formatDate(profile.createdAt)} />
      </div>
    </>,
  );
}