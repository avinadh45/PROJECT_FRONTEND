import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../hooks/useAuth";
import { FullScreenLoader } from "../components";

const svgProps = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};
const EyeIcon = () => (
  <svg {...svgProps}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const EyeOffIcon = () => (
  <svg {...svgProps}>
    <path d="M17.9 17.9A10 10 0 0 1 12 19C5.6 19 2 12 2 12a17 17 0 0 1 4.1-5M9.9 5.2A9 9 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.2 3.2" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18" />
  </svg>
);
const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

const pillInput =
  "h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-5 text-[15px] text-white " +
  "placeholder:text-white/30 outline-none transition " +
  "hover:border-white/20 focus:border-cyan-400/60 focus:bg-white/[0.06] focus:ring-4 focus:ring-cyan-400/10";

const VP_X = 300;
const VP_Y = 60;
const BOTTOM = 400;

const dashes = Array.from({ length: 7 }, (_, i) => {
  const k = i * 2;
  const N = 14;
  const y1 = VP_Y + (BOTTOM - VP_Y) * Math.pow(k / N, 2.2);
  const y2 = VP_Y + (BOTTOM - VP_Y) * Math.pow((k + 1) / N, 2.2);
  const w = (y: number) => 0.6 + ((y - VP_Y) / (BOTTOM - VP_Y)) * 9;
  return `${VP_X - w(y1)},${y1} ${VP_X + w(y1)},${y1} ${VP_X + w(y2)},${y2} ${VP_X - w(y2)},${y2}`;
});

const Road = () => (
  <svg
    aria-hidden
    viewBox="0 0 600 400"
    preserveAspectRatio="xMidYMax slice"
    className="pointer-events-none absolute bottom-0 left-0 h-[58%] w-full"
    style={{
      maskImage: "linear-gradient(to top, #000 45%, transparent)",
      WebkitMaskImage: "linear-gradient(to top, #000 45%, transparent)",
    }}
  >
    <defs>
      <linearGradient id="mc-road" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#22d3ee" stopOpacity=".18" />
        <stop offset="100%" stopColor="#0b1230" stopOpacity=".6" />
      </linearGradient>
      <linearGradient id="mc-edge" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#67e8f9" stopOpacity=".9" />
        <stop offset="100%" stopColor="#3b82f6" stopOpacity=".25" />
      </linearGradient>
      <radialGradient id="mc-horizon" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#67e8f9" stopOpacity=".8" />
        <stop offset="100%" stopColor="#67e8f9" stopOpacity="0" />
      </radialGradient>
    </defs>

    <ellipse cx={VP_X} cy={VP_Y} rx="190" ry="46" fill="url(#mc-horizon)" />
    <polygon points={`${VP_X},${VP_Y} -90,${BOTTOM} 690,${BOTTOM}`} fill="url(#mc-road)" />
    <line x1={VP_X} y1={VP_Y} x2="-90" y2={BOTTOM} stroke="url(#mc-edge)" strokeWidth="2" />
    <line x1={VP_X} y1={VP_Y} x2="690" y2={BOTTOM} stroke="url(#mc-edge)" strokeWidth="2" />
    {dashes.map((points, i) => (
      <polygon key={i} points={points} fill="#e0f2fe" opacity={0.25 + i * 0.1} />
    ))}
  </svg>
);

const features = [
  "Book a verified garage in a few steps",
  "Follow every repair from booking to pickup",
  "Keep each vehicle's service history in one place",
];

const ShowcasePanel = () => (
  <aside className="relative hidden overflow-hidden lg:block">
    {/* aurora */}
    <div aria-hidden className="absolute inset-0 bg-[#0b1230]" />
    <div aria-hidden className="mc-blob absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-blue-600/70 blur-[90px]" />
    <div aria-hidden className="mc-blob mc-blob-b absolute -bottom-32 right-[-60px] h-[460px] w-[460px] rounded-full bg-cyan-400/50 blur-[100px]" />
    <div aria-hidden className="mc-blob mc-blob-c absolute left-1/3 top-1/2 h-[300px] w-[300px] rounded-full bg-indigo-500/50 blur-[90px]" />
    <div aria-hidden className="absolute inset-0 bg-[#060a14]/20" />

    <Road />

    <div className="relative p-10 xl:p-14">
      <h2 className="max-w-sm font-display text-3xl font-bold leading-[1.15] tracking-tight xl:text-4xl">
        Know what your vehicle needs before it breaks down.
      </h2>

      <ul className="mt-8 space-y-3.5">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-3 text-[15px] text-white/80">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15 text-cyan-200">
              <CheckIcon />
            </span>
            {f}
          </li>
        ))}
      </ul>
    </div>
  </aside>
);

export default function Login() {
  const auth = useAuth();
  const [showPass, setShowPass] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const start = Date.now();
    try {
      await auth.Login({ email, password });
    } catch (error) {
      console.error(error);
    } finally {
      const elapsed = Date.now() - start;
      const minTime = 500;
      if (elapsed < minTime) {
        setTimeout(() => setLoading(false), minTime - elapsed);
      } else {
        setLoading(false);
      }
    }
  };

  return (
    <>
      <style>{`
        @keyframes mc-drift { 0% { transform: translate(0,0) scale(1); } 50% { transform: translate(40px,30px) scale(1.08); } 100% { transform: translate(0,0) scale(1); } }
        .mc-blob { animation: mc-drift 16s ease-in-out infinite; }
        .mc-blob-b { animation-duration: 20s; animation-direction: reverse; }
        .mc-blob-c { animation-duration: 24s; }
        @media (prefers-reduced-motion: reduce) { .mc-blob { animation: none; } }
      `}</style>

      {loading && <FullScreenLoader text="Signing you in..." />}

      <div className="min-h-screen bg-[#060a14] p-3 text-white font-body sm:p-5">
        <div className="mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-[1280px] overflow-hidden rounded-[28px] border border-white/10 bg-[#0a0f1e] sm:min-h-[calc(100vh-2.5rem)] lg:grid-cols-2">
          {/* ===== form side ===== */}
          <main className="flex flex-col px-6 py-8 sm:px-12 lg:px-16">
            <a href="/" className="inline-block w-fit rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50">
              <img src="/motocline-logo.svg" alt="Motocline" className="h-9 w-auto" />
            </a>

            <div className="mx-auto flex w-full max-w-[380px] flex-1 flex-col justify-center py-10">
              <h1 className="font-display text-4xl font-bold tracking-tight">Hello again</h1>
              <p className="mt-2 text-[15px] text-white/50">Sign in to see your vehicles and bookings.</p>

              {auth.errors.general && (
                <div
                  role="alert"
                  className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                >
                  {auth.errors.general}
                </div>
              )}

              <form onSubmit={handleLogin} className="mt-8 space-y-4">
                <div>
                  <label htmlFor="email" className="mb-1.5 ml-1 block text-sm text-white/60">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                    className={pillInput}
                  />
                </div>

                <div>
                  <div className="mb-1.5 mx-1 flex items-center justify-between">
                    <label htmlFor="password" className="text-sm text-white/60">
                      Password
                    </label>
                    <a
                      href="/forgot-password"
                      className="rounded text-sm text-cyan-300 transition hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50"
                    >
                      Forgot?
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPass ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      placeholder="Your password"
                      value={password}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                      className={`${pillInput} pr-12`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((s) => !s)}
                      aria-label={showPass ? "Hide password" : "Show password"}
                      aria-pressed={showPass}
                      className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-white/40 transition hover:bg-white/5 hover:text-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50"
                    >
                      {showPass ? <EyeIcon /> : <EyeOffIcon />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="h-12 w-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 text-[15px] font-semibold text-white
                             shadow-[0_12px_30px_-12px_rgba(34,211,238,.55)] transition
                             hover:brightness-110 active:scale-[0.99]
                             focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/30
                             disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Sign in
                </button>
              </form>

              <div className="my-6 flex items-center gap-3 text-xs text-white/30">
                <span className="h-px flex-1 bg-white/10" />
                or
                <span className="h-px flex-1 bg-white/10" />
              </div>

              <div className="flex justify-center overflow-hidden rounded-full">
                <GoogleLogin
                  onSuccess={(credentialResponse) => {
                    if (credentialResponse.credential) {
                      auth.googleLoginHandler(credentialResponse.credential);
                    }
                  }}
                  onError={() => {
                    auth.setErrors({ general: "Google login failed. Try again." });
                  }}
                  width="380"
                  theme="filled_black"
                  size="large"
                  shape="pill"
                  text="continue_with"
                />
              </div>

              <p className="mt-8 text-center text-sm text-white/45">
                Don't have an account?
                <a
                  href="/register"
                  className="ml-1.5 font-semibold text-white transition hover:text-cyan-300"
                >
                  Create one
                </a>
              </p>
            </div>

            <p className="text-center text-xs text-white/25">
              © 2026 Motocline Inc.
              <a href="#" className="mx-2 transition-colors hover:text-white/60">Privacy Policy</a>·
              <a href="#" className="mx-2 transition-colors hover:text-white/60">Terms of Service</a>
            </p>
          </main>

          
          <ShowcasePanel />
        </div>
      </div>
    </>
  );
}