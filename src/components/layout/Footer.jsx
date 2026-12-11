import { Link } from "react-router-dom";
import { FaDiscord, FaWhatsapp, FaYoutube, FaEnvelope, FaArrowUp } from "react-icons/fa";

import { footerNavigation } from "../../data/navigation";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";

// Same chamfered corner as the navbar logo so the two feel like one system.
const chamfer = {
  clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
};

const communityLinks = [
  {
    name: "Discord",
    href: "https://discord.gg/arqHG7P9dM",
    icon: FaDiscord,
    hover: "hover:text-sky-300",
    external: true,
  },
  {
    name: "WhatsApp",
    href: "https://chat.whatsapp.com/IQoL9gozNpcDLklvGbyERi",
    icon: FaWhatsapp,
    hover: "hover:text-green-400",
    external: true,
  },
  {
    name: "YouTube",
    href: "https://youtube.com/@blacksquare-sqs?si=m6cdZ4Wvf9ns-ZTT",
    icon: FaYoutube,
    hover: "hover:text-red-400",
    external: true,
  },
  {
    name: "Email",
    href: "mailto:brainy1008@gmail.com",
    icon: FaEnvelope,
    hover: "hover:text-orange-300",
    external: false,
  },
];

function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <footer
      className="relative border-t border-white/10 bg-[#080b12]"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div aria-hidden="true" className="absolute left-0 top-0 h-px w-full bg-sky-300/40" />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-7 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <section aria-label="About Square Squad" className="sm:col-span-2 lg:col-span-5">
            <div className="mb-5 flex items-center gap-3">
              <span
                aria-hidden="true"
                style={chamfer}
                className="flex h-12 w-12 shrink-0 items-center justify-center bg-sky-300 text-sm font-black text-[#080b12]"
              >
                SQS
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate font-orbitron text-xl font-bold text-white">SQUARE SQUAD</p>
                <p className="text-sm text-sky-300">Mech Arena community</p>
              </div>
            </div>

            <p className="max-w-md leading-7 text-slate-400">
              Square Squad's community hub for Mech Arena clans, event updates, creators, and player
              resources.
            </p>
          </section>

          {/* Navigation */}
          <nav aria-label="Footer navigation" className="lg:col-span-2">
            <h2 className="mb-3 text-base font-semibold text-white">Navigation</h2>
            <ul className="-mx-2 grid">
              {footerNavigation.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className={`flex min-h-11 items-center rounded-lg px-2 text-slate-400 transition-colors hover:text-sky-300 ${focusRing}`}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Community */}
          <section aria-label="Community links" className="lg:col-span-2">
            <h2 className="mb-3 text-base font-semibold text-white">Community</h2>
            <ul className="-mx-2 grid">
              {communityLinks.map(({ name, href, icon: Icon, hover, external }) => (
                <li key={name}>
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className={`flex min-h-11 items-center gap-3 rounded-lg px-2 text-slate-400 transition-colors ${hover} ${focusRing}`}
                  >
                    <Icon aria-hidden="true" size={18} />
                    <span>{name}</span>
                    {external && <span className="sr-only">(opens in a new tab)</span>}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {/* Join */}
          <section aria-label="Join Square Squad" className="sm:col-span-2 lg:col-span-3">
            <h2 className="mb-3 text-base font-semibold text-white">Ready to join?</h2>
            <p className="mb-5 max-w-sm text-slate-400">
              Join Square Squad and compete with the best Mech Arena players.
            </p>
            <a
              href="https://discord.gg/arqHG7P9dM"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-sky-300 px-6 font-semibold text-[#080b12] transition-colors hover:bg-sky-200 sm:w-auto ${focusRing}`}
            >
              <FaDiscord aria-hidden="true" size={18} />
              Join our Discord
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </section>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col gap-5 border-t border-white/10 pt-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid gap-1">
            <p>© {currentYear} Square Squad (SQS). All rights reserved.</p>
            <p>Built by the SQS clan</p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className={`inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-lg border border-white/15 px-4 font-medium text-slate-300 transition hover:border-sky-300/50 hover:text-sky-200 sm:self-auto ${focusRing}`}
          >
            <FaArrowUp aria-hidden="true" size={14} />
            Back to top
          </button>
        </div>

        <p className="mt-6 max-w-3xl text-xs leading-5 text-slate-500 sm:mx-auto sm:text-center">
          Mech Arena and related trademarks belong to Plarium. SQS Community Hub is an independent
          fan community and is not affiliated with or endorsed by Plarium.
        </p>
      </div>
    </footer>
  );
}

export default Footer;