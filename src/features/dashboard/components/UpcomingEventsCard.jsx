import { Link } from "react-router-dom";

function UpcomingEventsCard() {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-7">
      <h2 className="text-xl font-bold text-white">Community events</h2>
      <p className="mt-3 text-sm leading-6 text-slate-400">
        View event information published by Square Squad. No event schedule is assumed here.
      </p>
      <Link
        to="/events"
        className="mt-5 inline-flex rounded-xl border border-sky-200/30 px-4 py-2.5 text-sm font-semibold text-sky-100 transition hover:bg-sky-200/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
      >
        View event updates
      </Link>
    </section>
  );
}

export default UpcomingEventsCard;
