import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays } from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import { Link } from "react-router-dom";

import { db } from "../../../firebase/firebase";

function getRegistrationUrl(event) {
  try {
    const url = new URL(event.registrationUrl || event.registerUrl);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function UpcomingEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadEvents() {
      setLoading(true);
      setError(false);
      try {
        const snapshot = await getDocs(collection(db, "events"));
        if (active) {
          setEvents(snapshot.docs.slice(0, 3).map((eventDoc) => ({
            id: eventDoc.id,
            ...eventDoc.data(),
          })));
        }
      } catch (loadError) {
        console.error("Unable to load the homepage event board.", loadError);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEvents();
    return () => { active = false; };
  }, [retry]);

  return (
    <section id="sqs-operations" className="bg-[#111827] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="sqs-eyebrow">SQS Dispatch / 01</p>
            <h2 className="sqs-display mt-3 text-5xl leading-none text-[#f2f5ff] sm:text-6xl">On the board</h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-[#9ba9c0] sm:text-base">
              Events published by Square Squad. Check the full event desk for rules and registration details.
            </p>
          </div>
          <Link to="/events" className="group inline-flex min-h-11 items-center gap-2 border-b border-sky-300/50 pb-2 text-sm font-semibold text-sky-200 transition hover:border-sky-200 hover:text-sky-100">
            Open event desk <ArrowRight aria-hidden="true" size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {loading && (
          <div role="status" className="grid gap-px border border-[#f2f5ff]/10 bg-[#f2f5ff]/10 sm:grid-cols-3">
            {[0, 1, 2].map((item) => <div key={item} className="min-h-44 animate-pulse bg-[#111827] p-6"><span className="sr-only">Loading published events</span><div className="h-3 w-20 bg-white/10" /><div className="mt-7 h-6 w-3/4 bg-white/10" /><div className="mt-4 h-3 w-1/2 bg-white/10" /></div>)}
          </div>
        )}

        {!loading && error && (
          <div className="border border-[#f2f5ff]/10 bg-[#080b12] p-8 sm:p-10">
            <p role="alert" className="text-[#f2f5ff]">The event board could not be loaded.</p>
            <button type="button" onClick={() => setRetry((value) => value + 1)} className="mt-4 text-sm font-semibold text-sky-200 underline decoration-sky-300/50 underline-offset-4 hover:text-sky-100">Retry</button>
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="flex flex-col gap-5 border border-[#f2f5ff]/10 bg-[#080b12] p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
            <div className="flex items-start gap-4">
              <CalendarDays aria-hidden="true" className="mt-1 shrink-0 text-sky-300" />
              <div>
                <h3 className="font-semibold text-[#f2f5ff]">Nothing published right now</h3>
                <p className="mt-2 max-w-xl text-sm leading-6 text-[#9ba9c0]">When SQS publishes an event, it will appear here. Check the event desk or community channels for updates.</p>
              </div>
            </div>
            <Link to="/events" className="shrink-0 text-sm font-semibold text-sky-200 hover:text-sky-100">Visit event desk <span aria-hidden="true">↗</span></Link>
          </div>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="grid gap-px border border-[#f2f5ff]/10 bg-[#f2f5ff]/10 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event, index) => {
              const registrationUrl = getRegistrationUrl(event);
              return (
                <article key={event.id} className="group flex min-h-52 flex-col bg-[#111827] p-6 transition-colors hover:bg-[#172033] sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <span className="sqs-eyebrow text-[0.62rem]">Dispatch / 0{index + 1}</span>
                    {event.status && <span className="border border-sky-300/25 px-2 py-1 text-[0.62rem] font-semibold uppercase tracking-wider text-sky-200">{event.status}</span>}
                  </div>
                  <h3 className="sqs-display mt-7 text-3xl leading-none text-[#f2f5ff]">{event.title || "SQS Community Event"}</h3>
                  {event.description && <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#9ba9c0]">{event.description}</p>}
                  <div className="mt-auto flex items-end justify-between gap-3 pt-6">
                    <p className="text-xs text-[#9ba9c0]">{event.date || "Details on event desk"}</p>
                    {registrationUrl && /open/i.test(event.status || "") && <a href={registrationUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-bold uppercase tracking-wider text-sky-200 hover:text-sky-100">Register ↗</a>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default UpcomingEvents;
