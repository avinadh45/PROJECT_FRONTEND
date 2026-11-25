import { ArrowLeft, Home, Wrench } from "lucide-react";

interface NotFoundPageProps {
  onGoHome: () => void;
  onGoBack: () => void;
  homeLabel?: string; // e.g. "Back to home", "Back to dashboard"
  accent?: string;    // role accent colour, green for the user side
  embedded?: boolean; // true when shown inside a layout (sidebar + topbar)
}

const HEADING_FONT = "'Syne',sans-serif";
const BODY_FONT = "'DM Sans',sans-serif";

export default function NotFoundPage({
  onGoHome,
  onGoBack,
  homeLabel = "Back to home",
  accent = "#10b981",
  embedded = false,
}: NotFoundPageProps) {
  return (
    <div
      className={
        embedded
          ? "relative flex flex-1 items-center justify-center overflow-hidden px-6 py-16"
          : "relative flex min-h-screen items-center justify-center overflow-hidden px-6"
      }
      // inside a layout the page keeps the layout's own background
      style={embedded ? undefined : { background: "#0a120e" }}
    >
      {/* soft glow behind the content */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: `radial-gradient(circle, ${accent}22 0%, transparent 70%)` }}
      />

      <div
        className="relative z-10 flex max-w-md flex-col items-center text-center"
        style={{ animation: "fadeUp .5s ease both" }}
      >
        <div
          className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl"
          style={{ background: `${accent}1f`, border: `1px solid ${accent}40`, color: accent }}
        >
          <Wrench size={26} />
        </div>

        <h1
          className="text-8xl font-extrabold tracking-tight"
          style={{
            fontFamily: HEADING_FONT,
            background: `linear-gradient(135deg, #ffffff 30%, ${accent})`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          404
        </h1>

        <h2 className="mt-4 text-xl font-bold text-white" style={{ fontFamily: HEADING_FONT }}>
          Page not found
        </h2>
        <p
          className="mt-2 text-[13.5px] leading-relaxed"
          style={{ color: "rgba(255,255,255,0.5)", fontFamily: BODY_FONT }}
        >
          The page you are looking for doesn&apos;t exist, or it may have been moved. Check the address, or head back to a page that does.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onGoHome}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-[13px] font-bold text-white transition-transform duration-200 hover:-translate-y-0.5"
            style={{
              background: `linear-gradient(135deg, ${accent}cc, ${accent})`,
              border: "none",
              cursor: "pointer",
              fontFamily: HEADING_FONT,
              boxShadow: `0 4px 16px ${accent}40`,
            }}
          >
            <Home size={15} />
            {homeLabel}
          </button>

          <button
            onClick={onGoBack}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-[13px] font-medium text-white transition-colors duration-200 hover:bg-white/10"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.1)",
              cursor: "pointer",
              fontFamily: BODY_FONT,
            }}
          >
            <ArrowLeft size={15} />
            Go back
          </button>
        </div>
      </div>
    </div>
  );
}