import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import eventRules from "../../data/eventRules";

function EventRulesModal({ open, onClose, registerUrl }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previousFocus = document.activeElement;
    const dialog = dialogRef.current;
    const focusable = dialog?.querySelectorAll("button, a[href]");
    focusable?.[0]?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab" && focusable?.length) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  let safeRegisterUrl = "";
  try {
    const url = new URL(registerUrl);
    if (url.protocol === "https:") safeRegisterUrl = url.href;
  } catch {
    safeRegisterUrl = "";
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-rules-title"
            initial={{ scale: 0.98, y: 12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.98, y: 12, opacity: 0 }}
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-white/10 bg-[#090d16] p-5 shadow-2xl sm:p-8"
          >
            <div className="mb-7 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300">Before you register</p>
                <h2 id="event-rules-title" className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                  {eventRules.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close event rules"
                className="rounded-full border border-white/10 px-3 py-2 text-slate-300 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
              >
                Close
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {[
                ["General Rules", eventRules.general],
                ["Controller", eventRules.controller],
                ["Attacker", eventRules.attacker],
                ["Cannon", eventRules.cannon],
                ["Important", eventRules.important],
              ].map(([heading, rules]) => (
                <section key={heading}>
                  <h3 className="mb-3 text-lg font-bold text-sky-200">{heading}</h3>
                  <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-slate-300">
                    {rules.map((rule) => <li key={rule}>{rule}</li>)}
                  </ul>
                </section>
              ))}
            </div>

            <div className="mt-8 flex flex-col-reverse justify-end gap-3 border-t border-white/10 pt-6 sm:flex-row">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/15 px-5 py-3 font-semibold text-white hover:bg-[#111827] focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
              >
                Close
              </button>
              {safeRegisterUrl ? (
                <a
                  href={safeRegisterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-orange-400 px-5 py-3 text-center font-bold text-slate-950 hover:bg-orange-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-200"
                >
                  I Agree &amp; Register
                </a>
              ) : (
                <p className="self-center text-sm text-slate-400">
                  Registration is not available for this event.
                </p>
              )}
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default EventRulesModal;
