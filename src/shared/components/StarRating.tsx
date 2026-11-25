import { useState } from "react";
import { Star } from "lucide-react";

interface Props { 

    value:number;
    onChange?: (value:number)=> void 
    size?: number
}
export function StarRating({ value, onChange, size = 20 }: Props) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  const icon = (n: number) => (
    <Star
      style={{ width: size, height: size }}
      className={n <= shown ? "fill-amber-400 text-amber-400" : "text-slate-600"}
    />
  );

  if (!onChange) {
    return (
      <span className="inline-flex gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => <span key={n}>{icon(n)}</span>)}
      </span>
    );
  }

  return (
    <div className="inline-flex gap-1" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={n === value}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          className="rounded p-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
        >
          {icon(n)}
        </button>
      ))}
    </div>
  );
}