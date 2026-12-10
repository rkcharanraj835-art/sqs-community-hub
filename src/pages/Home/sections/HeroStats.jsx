import { ArrowUpRight, CalendarDays, Radio, Users, Wrench } from "lucide-react";
import { Link } from "react-router-dom";

const destinations = [
  { icon: CalendarDays, index: "01", title: "Event desk", note: "Schedules & updates", to: "/events" },
  { icon: Users, index: "02", title: "Squad roster", note: "Clans & pilots", to: "/gallery" },
  { icon: Wrench, index: "03", title: "Mech archive", note: "Community resources", to: "/news" },
  { icon: Radio, index: "04", title: "SQS channels", note: "Creators & community", to: "/community" },
];

function HeroStats() {
  return (
    <nav aria-label="Explore SQS" className="grid border-t border-[#f2f5ff]/15 sm:grid-cols-2 lg:grid-cols-4">
      {destinations.map(({ icon: Icon, index, title, note, to }) => (
        <Link
          key={to}
          to={to}
          className="group flex min-h-24 items-center gap-4 border-b border-[#f2f5ff]/15 px-4 py-4 transition hover:bg-white/[0.035] focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300 sm:px-5 lg:border-b-0 lg:border-r lg:last:border-r-0"
        >
          <span className="sqs-eyebrow self-start pt-1 text-[0.65rem]">{index}</span>
          <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-sky-300" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-[#f2f5ff]">{title}</span>
            <span className="mt-1 block text-xs text-[#9ba9c0]">{note}</span>
          </span>
          <ArrowUpRight aria-hidden="true" size={16} className="text-[#7b8478] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky-200" />
        </Link>
      ))}
    </nav>
  );
}

export default HeroStats;
