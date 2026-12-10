import { ArrowUpRight } from "lucide-react";
import { FaDiscord, FaWhatsapp, FaYoutube } from "react-icons/fa";
import { socials } from "../../../data/socials";

const channels = [
  { label: "Discord", href: socials.discord, icon: FaDiscord },
  { label: "WhatsApp", href: socials.whatsapp, icon: FaWhatsapp },
  { label: "YouTube", href: socials.youtube, icon: FaYoutube },
];

function CommunityCTA() {
  return (
    <section className="relative overflow-hidden border-y border-white/10 bg-[#0b1020] py-16 text-[#f2f5ff] sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-end lg:px-10">
        <div>
          <p className="sqs-eyebrow">SQS / Comms</p>
          <h2 className="sqs-display mt-3 text-5xl leading-[0.9] sm:text-7xl">Find your people.</h2>
          <p className="mt-5 max-w-2xl text-sm leading-6 text-[#9ba9c0] sm:text-base">
            Choose an official Square Squad channel to connect with the community and follow updates.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 lg:justify-end">
          {channels.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-12 items-center gap-3 border border-white/15 bg-white/[0.03] px-4 py-3 text-sm font-bold text-[#dbe5fa] transition hover:border-sky-300/40 hover:bg-sky-300/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              <Icon aria-hidden="true" size={17} />
              {label}
              <ArrowUpRight aria-hidden="true" size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CommunityCTA;
