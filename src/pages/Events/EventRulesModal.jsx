import { useEffect, useMemo, useRef } from "react";
import { X } from "lucide-react";
import eventRules from "../../data/eventRules";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";

// Same props as before: open, onClose, registerUrl.
// Built on the native <dialog>, so focus trapping, Escape and returning focus
// to the button that opened it are handled by the browser.
function EventRulesModal({ open, onClose, registerUrl }) {
  const dialogRef = useRef(null);
  const bodyRef = useRef(null);

  // Open / close the native dialog
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      if (bodyRef.current) bodyRef.current.scrollTop = 0;
    }

    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Lock page scroll while open
  useEffect(() => {
    if (!open) return undefined;

    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [open]);

  const safeRegisterUrl = useMemo(() => {
    try {
      const url = new URL(registerUrl);
      return url.protocol === "https:" ? url.href : "";
    } catch {
      return "";
    }
  }, [registerUrl]);

  const sections = [
    ["General rules", eventRules.general],
    ["Controller", eventRules.controller],
    ["Attacker", eventRules.attacker],
    ["Cannon", eventRules.cannon],
    ["Important", eventRules.important, true],
  ];

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself
        if (event.target === event.currentTarget) onClose();
      }}
      aria-labelledby="event-rules-title"
      className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-2xl border border-white/10 bg-[#090d16] p-0 text-white shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm open:flex open:flex-col sm:m-auto sm:max-h-[88dvh] sm:max-w-3xl sm:rounded-2xl"
    >
      {/* Header */}
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-8 sm:py-5">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-orange-300">
            Before you register
          </p>

          <h2
            id="event-rules-title"
            className="mt-1 text-xl font-bold text-white sm:text-2xl"
          >
            {eventRules.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close event rules"
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-slate-300 transition hover:bg-white/10 hover:text-white ${focusRing}`}
        >
          <X aria-hidden="true" size={20} />
        </button>
      </div>

      {/* Rules: collapsible sections, all open by default */}
      <div
        ref={bodyRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 sm:py-6"
      >
        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          {sections.map(([heading, rules, highlight]) => (
            <details
              key={heading}
              open
              className={`group rounded-xl border p-4 ${
                highlight
                  ? "border-orange-300/30 bg-orange-300/[0.06] md:col-span-2"
                  : "border-white/10 bg-white/[0.03]"
              }`}
            >
              <summary
                className={`flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 text-base font-bold marker:hidden [&::-webkit-details-marker]:hidden ${
                  highlight ? "text-orange-200" : "text-sky-200"
                } ${focusRing}`}
              >
                {heading}

                <span
                  aria-hidden="true"
                  className="text-xs text-slate-500 transition-transform group-open:rotate-180"
                >
                  ▼
                </span>
              </summary>

              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-300">
                {(rules || []).map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </div>

      {/* Sticky actions */}
      <div
        className="flex shrink-0 flex-col-reverse gap-3 border-t border-white/10 bg-[#090d16] px-5 pt-4 sm:flex-row sm:justify-end sm:px-8"
        style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}
      >
        <button
          type="button"
          onClick={onClose}
          className={`min-h-12 rounded-xl border border-white/15 px-5 font-semibold text-white transition hover:bg-[#111827] ${focusRing}`}
        >
          Close
        </button>

        {safeRegisterUrl ? (
          <a
            href={safeRegisterUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex min-h-12 items-center justify-center rounded-xl bg-orange-400 px-5 text-center font-bold text-slate-950 transition hover:bg-orange-300 active:scale-[0.98] ${focusRing}`}
          >
            I agree &amp; register
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : (
          <p className="self-center text-sm text-slate-400">
            Registration is not available for this event.
          </p>
        )}
      </div>
    </dialog>
  );
}

export default EventRulesModal;