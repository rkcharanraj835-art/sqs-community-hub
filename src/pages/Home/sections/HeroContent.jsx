import { ArrowDown, ArrowUpRight } from "lucide-react";
import { FaDiscord } from "react-icons/fa";
import { Link } from "react-router-dom";

import { socials } from "../../../data/socials";

function HeroContent() {
  return (
    <div className="relative z-10 max-w-2xl">
      <p className="sqs-eyebrow mb-6 flex items-center gap-3">
        <span className="h-px w-8 bg-sky-300" />
        Square Squad · Mech Arena
      </p>

      <h1 className="sqs-display max-w-xl text-[clamp(4.2rem,10vw,8.5rem)] leading-[0.79] text-[#f2f5ff]">
        Built for
        <span className="mt-2 block text-sky-300">the next</span>
        <span className="block">deploy.</span>
      </h1>

      <p className="mt-8 max-w-lg text-base leading-7 text-[#9ba9c0] sm:text-lg sm:leading-8">
        Your base for the Square Squad community. Find the clans, meet the pilots,
        check published events, and connect with SQS.
      </p>

      <div className="mt-9 flex flex-wrap items-center gap-3">
        <Link
          to="/clan"
          className="group inline-flex min-h-12 items-center gap-3 bg-sky-300 px-5 py-3 text-sm font-bold text-[#080b12] transition hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200"
        >
          Explore the clans
          <ArrowUpRight aria-hidden="true" size={17} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
        <a
          href={socials.discord}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center gap-3 border border-[#f2f5ff]/20 px-5 py-3 text-sm font-semibold text-[#f2f5ff] transition hover:border-sky-300/60 hover:text-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200"
        >
          <FaDiscord aria-hidden="true" />
          Join the Discord
        </a>
      </div>

      <a href="#sqs-operations" className="mt-12 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.17em] text-[#9ba9c0] transition hover:text-sky-200">
        <ArrowDown aria-hidden="true" size={15} />
        The operations board
      </a>
    </div>
  );
}

export default HeroContent;
