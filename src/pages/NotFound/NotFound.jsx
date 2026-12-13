import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Home } from "lucide-react";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";

function Radar() {
  return (
    <div
      aria-hidden="true"
      className="relative aspect-square w-64 max-w-full sm:w-80"
    >
      {/* Rings */}
      <div className="absolute inset-0 rounded-full border border-sky-400/30 bg-sky-400/5 shadow-[0_0_60px_rgba(56,189,248,0.15)]" />
      <div className="absolute inset-[17%] rounded-full border border-sky-400/20" />
      <div className="absolute inset-[34%] rounded-full border border-sky-400/20" />

      {/* Crosshair */}
      <div className="absolute inset-y-0 left-1/2 w-px bg-sky-400/15" />
      <div className="absolute inset-x-0 top-1/2 h-px bg-sky-400/15" />

      {/* Sweep */}
      <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_270deg,rgba(56,189,248,0.4))] motion-safe:animate-[spin_3s_linear_infinite]" />

      {/* Lost signal */}
      <span className="absolute right-[18%] top-[24%] h-3 w-3 rounded-full bg-red-400 shadow-[0_0_12px_rgba(248,113,113,0.9)] motion-safe:animate-pulse" />

      <span className="absolute inset-0 flex items-center justify-center font-orbitron text-6xl font-black text-white drop-shadow-[0_0_20px_rgba(8,11,18,1)] sm:text-7xl">
        404
      </span>
    </div>
  );
}

function NotFound() {
  const { pathname, key } = useLocation();
  const navigate = useNavigate();

  // "default" means the visitor landed here directly, with no page to go back to
  const canGoBack = key !== "default";

  return (
    <section className="flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#080b12] px-5 py-24 text-center">
      <Radar />

      <h1 className="mt-10 font-orbitron text-3xl font-bold text-white sm:text-5xl">
        Target not found
      </h1>

      <p className="mt-4 max-w-md text-slate-400">
        We scanned the whole arena, but there's no page at
      </p>

      <code className="mt-3 max-w-full break-all rounded-lg border border-white/10 bg-[#111827] px-3 py-1.5 text-sm text-sky-300">
        {pathname}
      </code>

      <div className="mt-8 flex w-full max-w-xs flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
        <Link
          to="/"
          className={`inline-flex items-center justify-center gap-2 rounded-xl bg-sky-400 px-6 py-3 font-semibold text-black transition hover:bg-sky-300 hover:shadow-[0_0_30px_rgba(96,165,250,0.5)] ${focusRing}`}
        >
          <Home aria-hidden="true" size={18} />
          Back to home
        </Link>

        {canGoBack && (
          <button
            type="button"
            onClick={() => navigate(-1)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-6 py-3 font-semibold text-white transition hover:bg-white/10 ${focusRing}`}
          >
            <ArrowLeft aria-hidden="true" size={18} />
            Previous page
          </button>
        )}
      </div>
    </section>
  );
}

export default NotFound;