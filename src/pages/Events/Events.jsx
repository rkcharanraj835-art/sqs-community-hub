import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FaCalendarAlt, FaClock, FaGift, FaUsers } from "react-icons/fa";
import { Search, X } from "lucide-react";
import { collection, getDocs } from "firebase/firestore";

import SectionHeader from "../../components/common/SectionHeader";
import { db } from "../../firebase/firebase";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";

function getRegistrationUrl(event) {
  try {
    const url = new URL(event.registrationUrl || event.registerUrl);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

// Badge colour follows the meaning of the status text
function statusTone(status) {
  const value = String(status || "").toLowerCase();

  if (/open|live|ongoing|active/.test(value)) {
    return "bg-emerald-400/10 text-emerald-300";
  }
  if (/upcom|soon|announc|planned/.test(value)) {
    return "bg-sky-400/10 text-sky-300";
  }
  if (/clos|end|complet|past|finish/.test(value)) {
    return "bg-slate-400/10 text-slate-300";
  }
  return "bg-orange-400/10 text-orange-200";
}

function SkeletonEvent() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse rounded-xl border border-white/10 bg-white/[0.03] p-5 sm:p-8"
    >
      <div className="h-5 w-20 rounded-full bg-slate-700/60" />
      <div className="mt-4 h-7 w-2/3 rounded bg-slate-700/60" />
      <div className="mt-3 h-4 w-full rounded bg-slate-800" />
      <div className="mt-2 h-4 w-4/5 rounded bg-slate-800" />

      <div className="mt-6 grid grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-14 rounded-lg bg-slate-800/60" />
        ))}
      </div>
    </div>
  );
}

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

  useEffect(() => {
    let active = true;

    async function loadEvents() {
      setLoading(true);
      setError("");

      try {
        const snapshot = await getDocs(collection(db, "events"));

        if (active) {
          setEvents(
            snapshot.docs.map((eventDoc) => ({
              id: eventDoc.id,
              ...eventDoc.data(),
            }))
          );
        }
      } catch (loadError) {
        console.error("Unable to load community events.", loadError);

        if (active) {
          setError("Events could not be loaded right now. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEvents();

    return () => {
      active = false;
    };
  }, [retry]);

  const statuses = useMemo(
    () => [...new Set(events.map((event) => event.status).filter(Boolean))],
    [events]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();

    return events.filter((event) => {
      if (status !== "all" && event.status !== status) return false;
      if (!q) return true;

      return `${event.title || ""} ${event.description || ""} ${
        event.mode || ""
      } ${event.prize || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [events, query, status]);

  const filtered = query.trim() !== "" || status !== "all";
  const showTools = events.length > 3 || statuses.length > 1;

  function clearFilters() {
    setQuery("");
    setStatus("all");
  }

  return (
    <main className="min-h-screen bg-[#080b12] pb-20 pt-24 sm:pt-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <SectionHeader
          subtitle="SQS Tournaments"
          title="Community Events"
          description="Find event details and tournament updates published by Square Squad."
        />

        {/* Loading */}
        {loading && (
          <>
            <p role="status" aria-live="polite" className="sr-only">
              Loading community events…
            </p>

            <div className="mt-8 space-y-4">
              <SkeletonEvent />
              <SkeletonEvent />
            </div>
          </>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="mt-8 rounded-xl border border-red-300/20 bg-red-300/5 p-6 text-center sm:p-8">
            <p role="alert" className="text-red-200">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className={`mt-5 h-12 rounded-xl border border-white/20 px-6 font-semibold text-white transition hover:bg-white/10 ${focusRing}`}
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && events.length === 0 && (
          <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-12 text-center sm:px-6 sm:py-16">
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              No events published yet
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
              When Square Squad schedules a community event, its details will
              appear here. Check the community channels for announcements.
            </p>
          </div>
        )}

        {/* Events */}
        {!loading && !error && events.length > 0 && (
          <>
            {showTools && (
              <div className="mt-8">
                <div className="relative mx-auto max-w-xl">
                  <label htmlFor="event-search" className="sr-only">
                    Search events
                  </label>

                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    id="event-search"
                    type="search"
                    inputMode="search"
                    autoComplete="off"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search events"
                    className="h-12 w-full rounded-xl border border-white/10 bg-[#0b1019] pl-10 pr-11 text-base text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/20"
                  />

                  {query && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setQuery("")}
                      className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:text-white"
                    >
                      <X aria-hidden="true" size={16} />
                    </button>
                  )}
                </div>

                {statuses.length > 1 && (
                  <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:justify-center sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {["all", ...statuses].map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={status === value}
                        onClick={() => setStatus(value)}
                        className={`h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition ${focusRing} ${
                          status === value
                            ? "border-sky-400/60 bg-sky-400/15 text-sky-200"
                            : "border-white/10 text-slate-400 hover:border-sky-300/30"
                        }`}
                      >
                        {value === "all" ? "All events" : value}
                      </button>
                    ))}
                  </div>
                )}

                <p
                  className="mt-4 text-center text-xs text-slate-500"
                  aria-live="polite"
                >
                  {filtered
                    ? `${visible.length} of ${events.length} events shown`
                    : `${events.length} events`}
                </p>
              </div>
            )}

            {visible.length === 0 ? (
              <div className="mx-auto mt-4 max-w-md rounded-xl border border-dashed border-white/15 bg-white/[0.03] p-8 text-center">
                <p className="font-semibold text-white">No events found</p>

                <p className="mt-1 text-sm text-slate-400">
                  Try a different search or show all events.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className={`mt-4 h-11 rounded-lg border border-white/15 px-5 text-sm font-semibold text-slate-200 transition hover:border-sky-300/40 ${focusRing}`}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className={`${showTools ? "mt-4" : "mt-8"} space-y-4 sm:space-y-6`}>
                {visible.map((event, index) => {
                  const registrationUrl = getRegistrationUrl(event);
                  const canRegister =
                    registrationUrl && /open/i.test(event.status || "");

                  const details = [
                    ["Date", event.date, FaCalendarAlt],
                    ["Time", event.time, FaClock],
                    ["Prize", event.prize, FaGift],
                    ["Mode", event.mode, FaUsers],
                  ].filter(([, value]) => value);

                  return (
                    <motion.article
                      key={event.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "0px 0px -40px 0px" }}
                      transition={{
                        duration: 0.35,
                        delay: Math.min(index * 0.06, 0.24),
                      }}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-sky-300/30 sm:p-8"
                    >
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
                        <div className="min-w-0 max-w-3xl">
                          {event.status && (
                            <span
                              className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${statusTone(
                                event.status
                              )}`}
                            >
                              {event.status}
                            </span>
                          )}

                          <h2 className="mt-3 break-words text-xl font-bold text-white sm:text-3xl">
                            {event.title || "SQS Community Event"}
                          </h2>

                          {event.description && (
                            <p className="mt-3 text-sm leading-7 text-slate-300 sm:text-base">
                              {event.description}
                            </p>
                          )}

                          {(details.length > 0 || event.registrationClose) && (
                            <dl className="mt-5 grid grid-cols-2 gap-2 sm:gap-3">
                              {details.map(([label, value, Icon]) => (
                                <div
                                  key={label}
                                  className="flex min-w-0 items-start gap-2.5 rounded-lg bg-black/25 p-3"
                                >
                                  <Icon
                                    aria-hidden="true"
                                    className="mt-0.5 shrink-0 text-sky-300"
                                  />

                                  <div className="min-w-0">
                                    <dt className="text-xs text-slate-500">
                                      {label}
                                    </dt>
                                    <dd className="mt-0.5 break-words text-sm font-medium text-slate-100">
                                      {value}
                                    </dd>
                                  </div>
                                </div>
                              ))}

                              {event.registrationClose && (
                                <div className="col-span-2 rounded-lg border border-orange-300/20 bg-orange-300/[0.06] p-3">
                                  <dt className="text-xs text-orange-200/80">
                                    Registration closes
                                  </dt>
                                  <dd className="mt-0.5 text-sm font-medium text-orange-100">
                                    {event.registrationClose}
                                  </dd>
                                </div>
                              )}
                            </dl>
                          )}
                        </div>

                        {canRegister && (
                          <a
                            href={registrationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex min-h-12 w-full shrink-0 items-center justify-center rounded-xl bg-sky-300 px-6 font-semibold text-slate-950 transition hover:bg-sky-200 active:scale-[0.98] lg:w-auto ${focusRing}`}
                          >
                            Register
                            <span className="sr-only">
                              for {event.title || "this event"} (opens in a new tab)
                            </span>
                          </a>
                        )}
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default Events;