import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaCalendarAlt, FaClock, FaGift, FaUsers } from "react-icons/fa";
import { collection, getDocs } from "firebase/firestore";

import SectionHeader from "../../components/common/SectionHeader";
import { db } from "../../firebase/firebase";

function getRegistrationUrl(event) {
  try {
    const url = new URL(event.registrationUrl || event.registerUrl);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadEvents() {
      setLoading(true);
      setError("");
      try {
        const snapshot = await getDocs(collection(db, "events"));
        if (active) {
          setEvents(snapshot.docs.map((eventDoc) => ({
            id: eventDoc.id,
            ...eventDoc.data(),
          })));
        }
      } catch (loadError) {
        console.error("Unable to load community events.", loadError);
        if (active) setError("Events could not be loaded right now. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEvents();
    return () => { active = false; };
  }, [retry]);

  return (
    <main className="min-h-screen bg-[#080b12] py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          subtitle="SQS Tournaments"
          title="Community Events"
          description="Find event details and tournament updates published by Square Squad."
        />

        {loading && (
          <p role="status" className="py-16 text-center text-slate-300">
            Loading community events…
          </p>
        )}

        {!loading && error && (
          <div className="rounded-lg border border-red-300/20 bg-red-300/5 p-8 text-center">
            <p role="alert" className="text-red-200">{error}</p>
            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="mt-5 rounded-xl border border-white/20 px-5 py-2.5 font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="rounded-lg border border-white/10 bg-white/[0.03] px-6 py-16 text-center">
            <h2 className="text-2xl font-bold text-white">No events published yet</h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-400">
              When Square Squad schedules a community event, its details will appear here.
              Check the community channels for announcements.
            </p>
          </div>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="space-y-6">
            {events.map((event, index) => (
              <motion.article
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(index * 0.08, 0.32) }}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-sky-300/30 sm:p-8"
              >
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-3xl">
                    {event.status && (
                      <span className="rounded-full bg-orange-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-200">
                        {event.status}
                      </span>
                    )}
                    <h2 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
                      {event.title || "SQS Community Event"}
                    </h2>
                    {event.description && (
                      <p className="mt-3 leading-7 text-slate-300">{event.description}</p>
                    )}
                    <dl className="mt-6 grid gap-4 text-sm text-slate-300 sm:grid-cols-2">
                      {[
                        ["Date", event.date, FaCalendarAlt],
                        ["Time", event.time, FaClock],
                        ["Prize", event.prize, FaGift],
                        ["Mode", event.mode, FaUsers],
                      ].filter(([, value]) => value).map(([label, value, Icon]) => (
                        <div key={label} className="flex min-w-0 items-start gap-3">
                          <Icon aria-hidden="true" className="mt-0.5 shrink-0 text-sky-300" />
                          <div className="min-w-0">
                            <dt className="text-xs uppercase tracking-wider text-slate-500">{label}</dt>
                            <dd className="mt-1 break-words">{value}</dd>
                          </div>
                        </div>
                      ))}
                      {event.registrationClose && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs uppercase tracking-wider text-slate-500">Registration closes</dt>
                          <dd className="mt-1">{event.registrationClose}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                  {getRegistrationUrl(event) && /open/i.test(event.status || "") && (
                    <a
                      href={getRegistrationUrl(event)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center justify-center rounded-xl bg-sky-300 px-5 py-3 font-semibold text-slate-950 hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-100"
                    >
                      Register
                    </a>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default Events;
