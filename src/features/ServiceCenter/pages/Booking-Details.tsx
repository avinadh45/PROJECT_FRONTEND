import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  MapPin,
  Wrench,
  CalendarClock,
  ImageOff,
  Check,
  CreditCard,
  UserCog,
  Bike,
  AlertTriangle,
  FileText,
} from "lucide-react";
import { useServiceCenterBookingDetail } from "../hooks/useServiceCenterBookingDetail";
import type { ServiceCenterBookingDetail } from "../interface/bookingInterface";
import PickUpMapView from "../../../shared/components/PickUpMapView";
import { markBookingRefunded } from "../services/ServiceCenterService";
import type { ServiceCenterInvoice } from "../../../shared/types/invoiceTypes";
import { fetchServiceCenterInvoice, generateInvoice } from "../../../shared/service/invoiceService";

/* ------------------------------------------------------------------ */
/* Types & constants                                                   */
/* ------------------------------------------------------------------ */

export type BookingStatus =
  | "assigned"
  | "in-progress"
  | "completed"
  | "cancelled"
  | "pending_payment"
  | "failed_slot_unavailable";

type PaymentStatus = "pending" | "paid" | "failed" | "refund_due" | "refunded";

const STATUS_META: Record<BookingStatus, { label: string; tone: string; dot: string }> = {
  pending_payment: { label: "Pending payment", tone: "text-amber-300 bg-amber-400/10 border-amber-400/25", dot: "bg-amber-400" },
  assigned: { label: "Assigned", tone: "text-cyan-300 bg-cyan-400/10 border-cyan-400/25", dot: "bg-cyan-400" },
  "in-progress": { label: "In progress", tone: "text-blue-300 bg-blue-400/10 border-blue-400/25", dot: "bg-blue-400" },
  completed: { label: "Completed", tone: "text-emerald-300 bg-emerald-400/10 border-emerald-400/25", dot: "bg-emerald-400" },
  cancelled: { label: "Cancelled", tone: "text-red-300 bg-red-400/10 border-red-400/25", dot: "bg-red-400" },
  failed_slot_unavailable: { label: "Slot unavailable", tone: "text-red-300 bg-red-400/10 border-red-400/25", dot: "bg-red-400" },
};

const PROGRESS: BookingStatus[] = ["pending_payment", "assigned", "in-progress", "completed"];
const TERMINAL_BAD: BookingStatus[] = ["cancelled", "failed_slot_unavailable"];
const SHOW_PROOF: BookingStatus[] = ["completed", "cancelled"];

const PAYMENT_META: Record<PaymentStatus, { label: string; tone: string }> = {
  paid: { label: "Paid", tone: "text-emerald-300 bg-emerald-400/10 border-emerald-400/25" },
  pending: { label: "Pending", tone: "text-amber-300 bg-amber-400/10 border-amber-400/25" },
  failed: { label: "Failed", tone: "text-red-300 bg-red-400/10 border-red-400/25" },
  refund_due: { label: "Refund due", tone: "text-amber-300 bg-amber-400/10 border-amber-400/25" },
  refunded: { label: "Refunded", tone: "text-emerald-300 bg-emerald-400/10 border-emerald-400/25" },
};

type JobDetail = NonNullable<ServiceCenterBookingDetail["job"]>;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const formatDate = (v?: string | null) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
};

const formatDateTime = (v?: string | null) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
};

const formatCurrency = (v: number) => `₹${v.toLocaleString("en-IN")}`;

const initials = (name?: string) =>
  (name ?? "?")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0a0f1e] p-6 shadow-2xl">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-amber-400/10 text-amber-300">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h3 className="font-[Syne] text-lg font-semibold text-white">{title}</h3>
        <p className="mt-2 font-[DM_Sans] text-sm leading-relaxed text-white/50">{description}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="rounded-lg px-4 py-2 font-[DM_Sans] text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 px-4 py-2 font-[DM_Sans] text-sm font-semibold text-[#060a14] disabled:opacity-50"
          >
            {isLoading ? "Saving…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  icon,
  aside,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="px-5 py-6 sm:px-7">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-[Syne] text-base font-semibold text-white">
          {icon}
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className="font-[DM_Sans] text-sm text-white/35">{children}</p>
);

function ProgressTrack({ status }: { status: BookingStatus }) {
  if (TERMINAL_BAD.includes(status)) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 font-[DM_Sans] text-sm text-red-300">
        <span className="h-2 w-2 rounded-full bg-red-400" />
        {STATUS_META[status].label} — this booking will not proceed.
      </div>
    );
  }

  const current = PROGRESS.indexOf(status);
  return (
    <ol className="flex items-center">
      {PROGRESS.map((step, i) => {
        const done = i < current || status === "completed";
        const active = i === current && status !== "completed";
        return (
          <li key={step} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition ${
                  done
                    ? "bg-gradient-to-br from-blue-500 to-cyan-400 text-[#060a14]"
                    : active
                    ? "border-2 border-cyan-400 text-cyan-300 ring-4 ring-cyan-400/15"
                    : "border border-white/15 text-white/30"
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
              </span>
              <span
                className={`hidden font-[DM_Sans] text-xs sm:block ${
                  active ? "font-semibold text-white" : done ? "text-white/70" : "text-white/30"
                }`}
              >
                {STATUS_META[step].label}
              </span>
            </div>
            {i < PROGRESS.length - 1 && (
              <span className={`mx-3 h-px flex-1 ${i < current || status === "completed" ? "bg-cyan-400/60" : "bg-white/10"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function JobCardTable({ job }: { job?: JobDetail | null }) {
  if (!job || job.description.length === 0) return <Empty>No diagnosis added yet.</Empty>;

  return (
    <div>
      {job.reportedIssue && <p className="mb-4 font-[DM_Sans] text-sm text-white/55">{job.reportedIssue}</p>}
      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[520px] font-[DM_Sans] text-sm">
          <thead className="bg-white/[0.03] text-left text-xs text-white/40">
            <tr>
              <th className="px-4 py-2.5 font-medium">Issue and part</th>
              <th className="px-3 py-2.5 text-center font-medium">Qty</th>
              <th className="px-3 py-2.5 font-medium">Time</th>
              <th className="px-4 py-2.5 text-right font-medium">Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-white/80">
            {job.description.map((item) => (
              <tr key={item.jobItemsId}>
                <td className="px-4 py-3">
                  <p className="text-white">{item.issueFound}</p>
                  <p className="text-xs text-white/40">{item.spareParts}</p>
                </td>
                <td className="px-3 py-3 text-center">{item.sparePartQty}</td>
                <td className="px-3 py-3 text-white/60">{item.estimatedTime}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatCurrency(item.initalCost * item.sparePartQty)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-white/10 bg-white/[0.03]">
            <tr>
              <td className="px-4 py-3 text-white/50" colSpan={2}>
                Estimate
              </td>
              <td className="px-3 py-3 font-medium text-white">{job.estimatedTime}</td>
              <td className="px-4 py-3 text-right text-base font-semibold tabular-nums text-cyan-300">
                {formatCurrency(job.estimatedCost)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function Timeline({ entries }: { entries: { status: string; by: string; at: string }[] }) {
  if (entries.length === 0) return <Empty>No status history yet.</Empty>;
  const last = entries.length - 1;
  return (
    <ol className="ml-1.5 space-y-5 border-l border-white/10 pl-6">
      {entries.map((e, i) => (
        <li key={`${e.status}-${e.at}-${i}`} className="relative">
          <span
            className={`absolute -left-[29px] top-1 h-2.5 w-2.5 rounded-full ${
              i === last ? "bg-cyan-400 ring-4 ring-cyan-400/20" : "bg-white/25"
            }`}
          />
          <p className={`font-[DM_Sans] text-sm ${i === last ? "font-semibold text-white" : "text-white/70"}`}>
            {STATUS_META[e.status as BookingStatus]?.label ?? e.status}
          </p>
          <p className="font-[DM_Sans] text-xs text-white/35">
            {e.by} · {formatDateTime(e.at)}
          </p>
        </li>
      ))}
    </ol>
  );
}

function InvoiceCard({
  invoice,
  generating,
  error,
  onGenerate,
}: {
  invoice: ServiceCenterInvoice | null;
  generating: boolean;
  error: string | null;
  onGenerate: () => void;
}) {
  const isPaid = invoice?.paymentStatus === "paid";

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0a0f1e] p-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-[Syne] text-base font-semibold text-white">
          <FileText className="h-4 w-4 text-cyan-400" />
          Invoice
        </h2>
        {invoice && (
          <span
            className={`rounded-full border px-2.5 py-0.5 font-[DM_Sans] text-xs font-medium ${
              isPaid ? PAYMENT_META.paid.tone : PAYMENT_META.pending.tone
            }`}
          >
            {isPaid ? "Paid" : "Awaiting payment"}
          </span>
        )}
      </div>

      {!invoice ? (
        <>
          <p className="mt-3 font-[DM_Sans] text-sm leading-relaxed text-white/50">
            The service is complete. Generate the invoice to bill the customer and calculate your payout.
          </p>
          {error && <p className="mt-3 font-[DM_Sans] text-xs text-red-300">{error}</p>}
          <button
            onClick={onGenerate}
            disabled={generating}
            className="mt-4 w-full rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 px-3 py-2 font-[DM_Sans] text-sm font-semibold text-[#060a14] transition hover:brightness-110 disabled:opacity-50"
          >
            {generating ? "Generating…" : "Generate invoice"}
          </button>
        </>
      ) : (
        <>
          {/* Line items */}
          <ul className="mt-4 divide-y divide-white/5 font-[DM_Sans] text-sm">
            {invoice.items.map((item, i) => (
              <li key={i} className="flex items-start justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-white/80">{item.description}</p>
                  <p className="text-xs text-white/40">
                    {item.sparePart ? `${item.sparePart} · ` : ""}Qty {item.quantity}
                  </p>
                </div>
                <span className="shrink-0 tabular-nums text-white/80">
                  {formatCurrency(item.cost * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          {/* Breakdown */}
          <dl className="mt-3 space-y-2 border-t border-white/10 pt-4 font-[DM_Sans] text-sm">
            <div className="flex justify-between text-white/60">
              <dt>Subtotal</dt>
              <dd className="tabular-nums text-white/80">{formatCurrency(invoice.subtotal)}</dd>
            </div>
            <div className="flex justify-between text-white/60">
              <dt>Advance paid</dt>
              <dd className="tabular-nums text-white/80">− {formatCurrency(invoice.advancePaid)}</dd>
            </div>
            <div className="flex justify-between text-white/60">
              <dt>Platform fee ({invoice.platformFeePercentage}%)</dt>
              <dd className="tabular-nums text-amber-300">− {formatCurrency(invoice.platformFeeAmount)}</dd>
            </div>
          </dl>

          {/* Highlights */}
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3 font-[DM_Sans]">
              <span className="text-sm text-emerald-200">Your payout</span>
              <span className="font-[Syne] text-lg font-bold tabular-nums text-emerald-300">
                {formatCurrency(invoice.serviceCenterPayout)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 font-[DM_Sans]">
              <span className="text-sm text-white/60">Balance due from customer</span>
              <span className="font-[Syne] text-lg font-bold tabular-nums text-white">
                {formatCurrency(invoice.balanceDue)}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function ServiceCenterBookingDetailsPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isMarkingRefunded, setIsMarkingRefunded] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [invoice, setInvoice] = useState<ServiceCenterInvoice | null>(null);
  const [generating, setGenerating] = useState(false);
  const [invoiceError, setInvoiceError] = useState<string | null>(null);
  const { data: booking, isLoading, isError } = useServiceCenterBookingDetail(bookingId!);

  async function handleMarkRefunded() {
    setIsMarkingRefunded(true);
    try {
      await markBookingRefunded(bookingId!);
      queryClient.invalidateQueries({ queryKey: ["service-center-booking-detail", bookingId] });
      setIsConfirmOpen(false);
    } catch (err) {
      console.error("Failed to mark as refunded", err);
    } finally {
      setIsMarkingRefunded(false);
    }
  }

  useEffect(() => {
    if (booking?.status === "completed") {
      fetchServiceCenterInvoice(bookingId!)
        .then(setInvoice)
        .catch(() => setInvoice(null));
    }
  }, [booking?.status, bookingId]);

  const handleGenerate = async () => {
    setGenerating(true);
    setInvoiceError(null);
    try {
      const result = await generateInvoice(bookingId!);
      setInvoice(result);
    } catch (error) {
      console.error("Failed to generate invoice", error);
      setInvoiceError("Couldn't generate the invoice. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-500/30 border-t-cyan-400" />
          <p className="font-[DM_Sans] text-sm text-white/40">Loading booking…</p>
        </div>
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="font-[Syne] text-lg text-white/70">We couldn't find this booking</p>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 font-[DM_Sans] text-sm text-white/70 hover:bg-white/5"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to bookings
        </button>
      </div>
    );
  }

  const meta = STATUS_META[booking.status] ?? STATUS_META.assigned;
  const pay = booking.advancePayment;
  const payMeta = PAYMENT_META[pay.status];
  const showPickup = booking.visitType === "pickup-drop" && !!booking.pickupLocation;
  const showProof = SHOW_PROOF.includes(booking.status);

  const timeline = booking.statusTimeline.map((e) => ({
    status: e.status,
    by: e.updatedBy === "system" ? "System" : String(e.updatedBy),
    at: e.at,
  }));

  return (
    <div className="pb-16">
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        {/* Top bar */}
        <button
          onClick={() => navigate(-1)}
          className="mb-5 inline-flex items-center gap-2 font-[DM_Sans] text-sm text-white/50 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Bookings
        </button>

        {/* Hero */}
        <header className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0f1e]">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="relative flex flex-col gap-6 p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#060a14]">
                  {booking.vehiclePhotoUrl ? (
                    <img src={booking.vehiclePhotoUrl} alt={booking.vehicleRegistrationNumber} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Bike className="h-7 w-7 text-white/20" />
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <h1 className="font-[Syne] text-2xl font-bold tracking-wide text-white">
                    {booking.vehicleRegistrationNumber}
                  </h1>
                  <p className="font-[DM_Sans] text-sm text-white/50">
                    {booking.vehicleBrand} {booking.vehicleModel} · {booking.vehicleType}
                  </p>
                </div>
              </div>

              <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-[DM_Sans] text-sm font-medium ${meta.tone}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                {meta.label}
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-4 border-t border-white/10 pt-5 font-[DM_Sans] sm:grid-cols-3">
              <div>
                <dt className="text-xs text-white/35">Service</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm text-white">
                  <Wrench className="h-3.5 w-3.5 text-cyan-400" />
                  {booking.categoryName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-white/35">Scheduled</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm text-white">
                  <CalendarClock className="h-3.5 w-3.5 text-cyan-400" />
                  {formatDate(booking.schedule.date)}, {booking.schedule.slotStartingTime}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-white/35">Visit type</dt>
                <dd className="mt-1 text-sm text-white">{booking.visitType === "pickup-drop" ? "Pickup and drop" : "Drive-in"}</dd>
              </div>
            </dl>

            <ProgressTrack status={booking.status} />
          </div>
        </header>

        {/* Body */}
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Main column */}
          <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#0a0f1e]">
            <Section title="Customer's report">
              {booking.additionalInfo ? (
                <blockquote className="border-l-2 border-cyan-400/50 pl-4 font-[DM_Sans] text-sm leading-relaxed text-white/70">
                  {booking.additionalInfo}
                </blockquote>
              ) : (
                <Empty>The customer didn't add any details.</Empty>
              )}
            </Section>

            <Section title="Job card" icon={<Wrench className="h-4 w-4 text-cyan-400" />}>
              <JobCardTable job={booking.job} />
            </Section>

            {showPickup && booking.pickupLocation && (
              <Section title="Pickup location" icon={<MapPin className="h-4 w-4 text-cyan-400" />}>
                <p className="mb-3 font-[DM_Sans] text-sm text-white/65">{booking.pickupLocation.formatedAddress}</p>
                <div className="overflow-hidden rounded-xl border border-white/10">
                  <PickUpMapView lat={booking.pickupLocation.coordinates[1]} lng={booking.pickupLocation.coordinates[0]} />
                </div>
              </Section>
            )}

            {showProof && (
              <Section title="Completion proof">
                {booking.proof ? (
                  <figure>
                    <img
                      src={booking.proof.imageUrl}
                      alt="Completion proof"
                      className="w-full max-w-md rounded-xl border border-white/10 object-cover"
                    />
                    <figcaption className="mt-2 font-[DM_Sans] text-xs text-white/35">
                      Uploaded {formatDateTime(booking.proof.uploadedAt)}
                    </figcaption>
                  </figure>
                ) : (
                  <div className="flex items-center gap-2 font-[DM_Sans] text-sm text-white/35">
                    <ImageOff className="h-4 w-4" />
                    No completion proof uploaded yet.
                  </div>
                )}
              </Section>
            )}

            <Section title="History">
              <Timeline entries={timeline} />
            </Section>
          </div>

          {/* Side rail */}
          <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
            {/* Payment */}
            <div className="rounded-2xl border border-white/10 bg-[#0a0f1e] p-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-[Syne] text-base font-semibold text-white">
                  <CreditCard className="h-4 w-4 text-cyan-400" />
                  Advance payment
                </h2>
                <span className={`rounded-full border px-2.5 py-0.5 font-[DM_Sans] text-xs font-medium ${payMeta.tone}`}>
                  {payMeta.label}
                </span>
              </div>

              <p className="mt-4 font-[Syne] text-3xl font-bold tabular-nums text-white">{formatCurrency(pay.amount)}</p>
              <p className="mt-1 font-[DM_Sans] text-xs text-white/40">
                {pay.status === "refunded" && pay.refundedAt
                  ? `Refunded ${formatDateTime(pay.refundedAt)}`
                  : pay.paidAt
                  ? `Paid ${formatDateTime(pay.paidAt)}`
                  : "Not paid yet"}
              </p>

              {pay.status === "refund_due" && (
                <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
                  <p className="font-[DM_Sans] text-sm text-amber-200">
                    Refund {formatCurrency(pay.amount)} to the customer, then mark it as refunded here.
                  </p>
                  <button
                    onClick={() => setIsConfirmOpen(true)}
                    disabled={isMarkingRefunded}
                    className="mt-3 w-full rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 px-3 py-2 font-[DM_Sans] text-sm font-semibold text-[#060a14] transition hover:brightness-110 disabled:opacity-50"
                  >
                    {isMarkingRefunded ? "Saving…" : "Mark as refunded"}
                  </button>
                </div>
              )}
            </div>

            {/* Invoice */}
            {booking.status === "completed" && (
              <InvoiceCard
                invoice={invoice}
                generating={generating}
                error={invoiceError}
                onGenerate={handleGenerate}
              />
            )}

            {/* Customer */}
            <div className="rounded-2xl border border-white/10 bg-[#0a0f1e] p-5">
              <h2 className="mb-4 font-[Syne] text-base font-semibold text-white">Customer</h2>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/30 to-cyan-400/30 font-[Syne] text-sm font-bold text-cyan-200">
                  {initials(booking.customerName)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-[DM_Sans] text-sm font-medium text-white">{booking.customerName}</p>
                  <p className="font-[DM_Sans] text-xs text-white/40">{booking.customerPhone}</p>
                </div>
              </div>
            </div>

            {/* Mechanic */}
            <div className="rounded-2xl border border-white/10 bg-[#0a0f1e] p-5">
              <h2 className="mb-3 flex items-center gap-2 font-[Syne] text-base font-semibold text-white">
                <UserCog className="h-4 w-4 text-cyan-400" />
                Mechanic
              </h2>
              {booking.mechanicName ? (
                <p className="font-[DM_Sans] text-sm text-white/80">{booking.mechanicName}</p>
              ) : (
                <Empty>No mechanic assigned yet.</Empty>
              )}
            </div>
          </aside>
        </div>
      </div>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Mark refund as done?"
        description="Only confirm if you've already sent this refund from the Razorpay dashboard. This can't be undone."
        confirmLabel="Mark as refunded"
        isLoading={isMarkingRefunded}
        onConfirm={handleMarkRefunded}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </div>
  );
}