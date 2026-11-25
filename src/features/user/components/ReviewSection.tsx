import { useState } from "react";
import { StarRating } from "../../../shared/components/StarRating";
import { ReviewForm } from "./ReviewForm";
import { useBookingReview, useCreateReview, useUpdateReview, useDeleteReview } from "../queries/useReviews";

const box = "rounded-2xl border border-white/[0.08] bg-[#0a0f1e] p-5";

export default function ReviewSection({ bookingId }: { bookingId: string }) {
  const { data, isLoading } = useBookingReview(bookingId);
  const createMutation = useCreateReview(bookingId);
  const updateMutation = useUpdateReview(bookingId);
  const deleteMutation = useDeleteReview(bookingId);

  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (isLoading || !data) return null;
  const { review, canReview } = data;

  const run = async (action: () => Promise<unknown>, onDone?: () => void) => {
    setError("");
    setBusy(true);
    try {
      await action();
      onDone?.();
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  // edit mode
  if (review && editing) {
    return (
      <div className={box}>
        <p className="mb-4 text-sm font-semibold text-white">Edit your review</p>
        <ReviewForm
          initialRating={review.rating}
          initialComment={review.comment ?? ""}
          submitLabel="Save changes"
          submittingLabel="Saving..."
          submitting={busy}
          error={error}
          onCancel={() => { setEditing(false); setError(""); }}
          onSubmit={(rating, comment) =>
            run(
              () => updateMutation.mutateAsync({ rating, comment: comment || undefined }),
              () => setEditing(false),
            )
          }
        />
      </div>
    );
  }

  
  if (review) {
    return (
      <div className={box}>
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-white">Your review</p>
          {review.edited && <span className="text-xs text-slate-500">Edited</span>}
        </div>
        <div className="mt-2"><StarRating value={review.rating} /></div>
        {review.comment && <p className="mt-3 text-sm text-slate-300">{review.comment}</p>}

        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

        {confirmingDelete ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-3">
            <span className="text-sm text-red-200">Delete this review?</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                disabled={busy}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/5 disabled:opacity-50"
              >
                Keep
              </button>
              <button
                type="button"
                onClick={() => run(() => deleteMutation.mutateAsync(), () => setConfirmingDelete(false))}
                disabled={busy}
                className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                {busy ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => { setEditing(true); setError(""); }}
              className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/5"
            >
              Edit review
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="rounded-lg border border-red-500/30 px-4 py-2 text-xs font-medium text-red-300 hover:bg-red-500/10"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    );
  }

  // not completed yet
  if (!canReview) return null;

  // create
  return (
    <div className={box}>
      <p className="mb-4 text-sm font-semibold text-white">How was your service?</p>
      <ReviewForm
        submitLabel="Submit review"
        submittingLabel="Submitting..."
        submitting={busy}
        error={error}
        onSubmit={(rating, comment) =>
          run(() => createMutation.mutateAsync({ rating, comment: comment || undefined }))
        }
      />
    </div>
  );
}