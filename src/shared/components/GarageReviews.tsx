import { useRef, useState } from "react"; 

import { StarRating } from "./StarRating";
import { useGarageReviews } from "../../features/user/queries/useReviews";
import type { ReviewList } from "../types/reviewTypes";

const PAGE_SIZE = 5; 

export default function GarageReviews({ serviceCenterId,emptyText = "No reviews yet.", }: { serviceCenterId: string,emptyText?: string; }) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const { data, isLoading, isFetching, isError } = useGarageReviews(serviceCenterId, limit);

const lastData = useRef<ReviewList | undefined>(undefined);
if (data) lastData.current = data;
const reviews = data ?? lastData.current;
  if (isError && !reviews) {
    return <p className="text-sm text-slate-500">Could not load reviews right now.</p>;
  }
  if (isLoading && !reviews) {
    return <p className="text-sm text-slate-500">Loading reviews…</p>;
  }
  if (!reviews || reviews.items.length === 0) {
    return <p className="text-sm text-slate-500">No reviews yet. Be the first after your service.</p>;
  }

  return (
    <div className="space-y-3">
      {reviews.items.map((r) => (
        <div key={r.id} className="rounded-2xl border border-white/[0.08] bg-[#0a0f1e] p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-white">{r.userName}</span>
            <span className="text-xs text-slate-500">
              {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
            </span>
          </div>
          <div className="mt-1.5"><StarRating value={r.rating} size={14} /></div>
          {r.comment && <p className="mt-2 text-sm leading-relaxed text-slate-300">{r.comment}</p>}
        </div>
      ))}

      {reviews.total > reviews.items.length && (
        <button
          type="button"
          onClick={() => setLimit((l) => l + PAGE_SIZE)}
          disabled={isFetching}
          className="w-full rounded-xl border border-white/10 py-2.5 text-sm font-medium text-cyan-300 transition-colors hover:bg-white/5 disabled:opacity-50"
        >
          {isFetching ? "Loading…" : "Show more reviews"}
        </button>
      )}
    </div>
  );
}
