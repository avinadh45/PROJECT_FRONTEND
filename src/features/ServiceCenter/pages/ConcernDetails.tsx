import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MessageCircle, CalendarClock, Wrench, Car } from "lucide-react";
import { useConcernDetail, useRespondToConcern } from "../hooks/useConcerns";

/* ------------------------------------------------------------------ */
/* Constants & helpers                                                 */
/* ------------------------------------------------------------------ */

const STATUS_META: Record<string, { label: string; tone: string; dot: string }> = {
  pending: { label: "Pending", tone: "text-amber-300 bg-amber-400/10 border-amber-400/25", dot: "bg-amber-400" },
  approved: { label: "Approved", tone: "text-cyan-300 bg-cyan-400/10 border-cyan-400/25", dot: "bg-cyan-400" },
  rejected: { label: "Rejected", tone: "text-red-300 bg-red-400/10 border-red-400/25", dot: "bg-red-400" },
  scheduled: { label: "Scheduled", tone: "text-blue-300 bg-blue-400/10 border-blue-400/25", dot: "bg-blue-400" },
  resolved: { label: "Resolved", tone: "text-emerald-300 bg-emerald-400/10 border-emerald-400/25", dot: "bg-emerald-400" },
};

const fallbackMeta = { label: "", tone: "text-white/70 bg-white/5 border-white/15", dot: "bg-white/50" };

const formatDate = (v?: string | null) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const formatDateTime = (v?: string | null) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
};

const initials = (name?: string) =>
  (name ?? "?")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="px-5 py-6 sm:px-7">
      <h2 className="mb-4 font-[Syne] text-base font-semibold text-white">{title}</h2>
      {children}
    </section>
  );
}

function PageState({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#060a14] px-4 text-center font-[DM_Sans] text-sm text-white/50">
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function ConcernDetailPage() {
  const { concernId } = useParams<{ concernId: string }>();
  const navigate = useNavigate();
  const { data: concern, isLoading } = useConcernDetail(concernId!);
  const respondMutation = useRespondToConcern(concernId!);

  const [showRejectInput, setShowRejectInput] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  if (isLoading) {
    return (
      <PageState>
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-500/30 border-t-cyan-400" />
          Loading concern…
        </div>
      </PageState>
    );
  }

  if (!concern) {
    return (
      <PageState>
        <div className="flex flex-col items-center gap-4">
          <p className="font-[Syne] text-lg text-white/70">We couldn't find this concern</p>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-white/70 hover:bg-white/5"
          >
            <ArrowLeft className="h-4 w-4" />
            Go back
          </button>
        </div>
      </PageState>
    );
  }

  const handleApprove = () => respondMutation.mutate({ rejected: false });
  const handleReject = () => {
    if (!rejectReason.trim()) return;
    respondMutation.mutate({ rejected: true, rejectReason: rejectReason.trim() });
  };
  const handleChat = () => navigate(`/service-center/chat/${concernId}`);

  const meta = STATUS_META[concern.status] ?? { ...fallbackMeta, label: concern.status };
  const proof = concern.proof[0];
  const hasProof = !!proof && (proof.imageUrl || proof.videoUrl);
  const lastIndex = concern.timeline.length - 1;

  return (
    <div className="min-h-screen w-full bg-[#060a14] pb-16">
      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
        <button
          onClick={() => navigate(-1)}
          className="mb-5 inline-flex items-center gap-2 font-[DM_Sans] text-sm text-white/50 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Concerns
        </button>

        {/* Hero */}
        <header className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0f1e]">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="relative flex flex-col gap-5 p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-[DM_Sans] text-xs text-white/40">Customer concern</p>
                <h1 className="mt-1 font-[Syne] text-2xl font-bold text-white sm:text-3xl">{concern.issueTitle}</h1>
              </div>
              <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-[DM_Sans] text-sm font-medium ${meta.tone}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                {meta.label}
              </span>
            </div>

            <dl className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 font-[DM_Sans] sm:grid-cols-3">
              <div>
                <dt className="text-xs text-white/35">Vehicle</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm text-white">
                  <Car className="h-3.5 w-3.5 text-cyan-400" />
                  {concern.vehicleRegistrationNumber}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-white/35">Original service</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm text-white">
                  <Wrench className="h-3.5 w-3.5 text-cyan-400" />
                  {concern.categoryName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-white/35">Serviced on</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm text-white">
                  <CalendarClock className="h-3.5 w-3.5 text-cyan-400" />
                  {formatDate(concern.originalServiceDate)}
                </dd>
              </div>
            </dl>
          </div>
        </header>

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Main column */}
          <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#0a0f1e]">
            <Section title="What the customer reported">
              <p className="whitespace-pre-line font-[DM_Sans] text-sm leading-relaxed text-white/70">{concern.description}</p>
            </Section>

            {hasProof && (
              <Section title="Proof">
                <div className="space-y-3">
                  {proof.imageUrl && (
                    <img
                      src={proof.imageUrl}
                      alt="Concern proof"
                      className="max-h-80 w-full max-w-md rounded-xl border border-white/10 object-cover"
                    />
                  )}
                  {proof.videoUrl && (
                    <video src={proof.videoUrl} controls className="max-h-80 w-full rounded-xl border border-white/10" />
                  )}
                </div>
              </Section>
            )}

            <Section title="History">
              {concern.timeline.length === 0 ? (
                <p className="font-[DM_Sans] text-sm text-white/35">No activity yet.</p>
              ) : (
                <ol className="ml-1.5 space-y-5 border-l border-white/10 pl-6">
                  {concern.timeline.map((t, i) => (
                    <li key={i} className="relative">
                      <span
                        className={`absolute -left-[29px] top-1 h-2.5 w-2.5 rounded-full ${
                          i === lastIndex ? "bg-cyan-400 ring-4 ring-cyan-400/20" : "bg-white/25"
                        }`}
                      />
                      <p className={`font-[DM_Sans] text-sm capitalize ${i === lastIndex ? "font-semibold text-white" : "text-white/70"}`}>
                        {STATUS_META[t.status]?.label ?? t.status}
                      </p>
                      <p className="font-[DM_Sans] text-xs text-white/35">{formatDateTime(t.at)}</p>
                    </li>
                  ))}
                </ol>
              )}
            </Section>
          </div>

          {/* Side rail */}
          <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
            {/* Response */}
            <div className="rounded-2xl border border-white/10 bg-[#0a0f1e] p-5">
              <h2 className="mb-4 font-[Syne] text-base font-semibold text-white">Your response</h2>

              {concern.status === "pending" && !showRejectInput && (
                <div className="flex gap-3">
                  <button
                    onClick={handleApprove}
                    disabled={respondMutation.isPending}
                    className="flex-1 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 py-2.5 font-[DM_Sans] text-sm font-semibold text-[#060a14] transition hover:brightness-110 disabled:opacity-50"
                  >
                    {respondMutation.isPending ? "Saving…" : "Approve"}
                  </button>
                  <button
                    onClick={() => setShowRejectInput(true)}
                    className="flex-1 rounded-lg border border-red-400/40 py-2.5 font-[DM_Sans] text-sm font-semibold text-red-300 transition hover:bg-red-400/10"
                  >
                    Reject
                  </button>
                </div>
              )}

              {concern.status === "pending" && showRejectInput && (
                <div className="flex flex-col gap-3">
                  <label htmlFor="reject-reason" className="font-[DM_Sans] text-xs text-white/50">
                    Tell the customer why you're rejecting this concern
                  </label>
                  <textarea
                    id="reject-reason"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    rows={4}
                    placeholder="Reason for rejection"
                    className="w-full resize-none rounded-lg border border-white/10 bg-[#060a14] p-3 font-[DM_Sans] text-sm text-white placeholder:text-white/25 focus:border-red-400/60 focus:outline-none"
                  />
                  <div className="flex gap-3">
                    <button
                      onClick={handleReject}
                      disabled={!rejectReason.trim() || respondMutation.isPending}
                      className="flex-1 rounded-lg bg-red-500 py-2.5 font-[DM_Sans] text-sm font-semibold text-white disabled:opacity-40"
                    >
                      {respondMutation.isPending ? "Saving…" : "Reject concern"}
                    </button>
                    <button
                      onClick={() => setShowRejectInput(false)}
                      className="rounded-lg border border-white/10 px-4 py-2.5 font-[DM_Sans] text-sm text-white/60 hover:bg-white/5"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {concern.status === "approved" && (
                <div className="rounded-xl bg-cyan-400/10 px-4 py-3 font-[DM_Sans] text-sm text-cyan-300">
                  Approved
                  {concern.providerResponse?.respondedAt && ` on ${formatDate(concern.providerResponse.respondedAt)}`}
                </div>
              )}

              {concern.status === "rejected" && (
                <div className="rounded-xl bg-red-400/10 px-4 py-3 font-[DM_Sans] text-sm text-red-300">
                  <p className="font-medium">Rejected</p>
                  {concern.providerResponse?.rejectReason && (
                    <p className="mt-1 text-red-300/80">{concern.providerResponse.rejectReason}</p>
                  )}
                </div>
              )}

              {(concern.status === "scheduled" || concern.status === "resolved") && (
                <div className="rounded-xl bg-emerald-400/10 px-4 py-3 font-[DM_Sans] text-sm text-emerald-300">
                  This concern is {concern.status}.
                </div>
              )}
            </div>

            {/* Customer */}
            <div className="rounded-2xl border border-white/10 bg-[#0a0f1e] p-5">
              <h2 className="mb-4 font-[Syne] text-base font-semibold text-white">Customer</h2>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/30 to-cyan-400/30 font-[Syne] text-sm font-bold text-cyan-200">
                  {initials(concern.customerName)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-[DM_Sans] text-sm font-medium text-white">{concern.customerName}</p>
                  <p className="font-[DM_Sans] text-xs text-white/40">{concern.customerPhone}</p>
                </div>
              </div>
              <button
                onClick={handleChat}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-cyan-400/30 px-3 py-2 font-[DM_Sans] text-sm font-medium text-cyan-300 transition hover:bg-cyan-400/10"
              >
                <MessageCircle className="h-4 w-4" />
                Chat with customer
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}