import { useState } from "react";
import { StarRating } from "../../../shared/components/StarRating";

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

interface Props {
  initialRating?: number;
  initialComment?: string;
  submitLabel: string;
  submittingLabel: string;
  submitting: boolean;
  error: string;
  onSubmit: (rating: number, comment: string) => void;
  onCancel?: () => void;
}

export function ReviewForm({
  initialRating = 0,
  initialComment = "",
  submitLabel,
  submittingLabel,
  submitting,
  error,
  onSubmit,
  onCancel,
}: Props) {
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);
  const [localError, setLocalError] = useState("");

  const isEdit = initialRating > 0;
  const unchanged = rating === initialRating && comment.trim() === initialComment.trim();

  const handleSubmit = () => {
    if (rating < 1) {
      setLocalError("Please select a star rating");
      return;
    }
    setLocalError("");
    onSubmit(rating, comment.trim());
  };

  const shownError = localError || error;

  return (
    <div>
      <div className="flex items-center gap-3">
        <StarRating value={rating} onChange={setRating} size={28} />
        {rating > 0 && <span className="text-sm text-slate-400">{LABELS[rating]}</span>}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={500}
        rows={4}
        placeholder="Tell others about your experience (optional)"
        className="mt-4 w-full resize-none rounded-xl border border-white/10 bg-[#060a14] p-3 text-sm text-white placeholder:text-slate-600 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
      />
      <div className="mt-1 text-right text-xs text-slate-500">{comment.length}/500</div>

      {shownError && <p className="mt-2 text-sm text-red-400">{shownError}</p>}

      <div className="mt-3 flex gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-slate-300 hover:bg-white/5 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting || (isEdit && unchanged)}
          className="flex-1 rounded-xl bg-blue-500 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </div>
  );
}