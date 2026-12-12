import { NavLink } from "react-router-dom";
import {
  FaArrowUp,
  FaDiscord,
  FaEnvelope,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa";

import { footerNavigation } from "../../data/navigation";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";

// Same chamfered corner as the navbar logo so the two feel like one system.
const chamfer = {
  clipPath:
    "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
};

const chamferSmall = {
  clipPath:
    "polygon(0 0, calc(100% - 7px) 0, 100% 7px, 100% 100%, 7px 100%, 0 calc(100% - 7px))",
};

const DISCORD_URL = "https://discord.gg/arqHG7P9dM";

const communityLinks = [
  {
    name: "Discord",
    href: DISCORD_URL,
    icon: FaDiscord,
    accent: "group-hover:bg-sky-300 group-hover:text-[#080b12]",
    external: true,
  },
  {
    name: "WhatsApp",
    href: "https://chat.whatsapp.com/IQoL9gozNpcDLklvGbyERi",
    icon: FaWhatsapp,
    accent: "group-hover:bg-green-400 group-hover:text-[#080b12]",
    external: true,
  },
  {
    name: "YouTube",
    href: "https://youtube.com/@blacksquare-sqs?si=m6cdZ4Wvf9ns-ZTT",
    icon: FaYoutube,
    accent: "group-hover:bg-red-400 group-hover:text-[#080b12]",
    external: true,
  },
  {
    name: "Email",
    href: "mailto:brainy1008@gmail.com",
    icon: FaEnvelope,
    accent: "group-hover:bg-orange-300 group-hover:text-[#080b12]",
    external: false,
  },
];

// Explore links are grouped by name. Anything not listed here still shows up
// under "More", so new items added to footerNavigation are never lost.
const groupRules = [
  {
    title: "Play & tools",
    names: [
      "game intel",
      "database",
      "calculators",
      "loadout planner",
      "resources & skins",
    ],
  },
  {
    title: "Community",
    names: ["community", "events", "our squad", "clan", "rewards", "videos"],
  },
  {
    title: "Site",
    names: ["home", "about sqs"],
  },
];

function buildGroups(items) {
  const used = new Set();

  const groups = groupRules
    .map(({ title, names }) => {
      const links = items.filter((item) => {
        const hit = names.includes(String(item.name).toLowerCase());
        if (hit) used.add(item.path + item.name);
        return hit;
      });

      return { title, links };
    })
    .filter((group) => group.links.length > 0);

  const rest = items.filter((item) => !used.has(item.path + item.name));

  if (rest.length) groups.push({ title: "More", links: rest });

  return groups;
}

const exploreGroups = buildGroups(footerNavigation);

function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <footer
      className="relative overflow-hidden border-t border-white/10 bg-[#080b12]"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      {/* Top accent line and soft glow */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-sky-400/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-12 sm:px-7 sm:pt-16">
        {/* Join call to action */}
        <section
          aria-label="Join Square Squad"
          className="flex flex-col gap-5 rounded-2xl border border-sky-300/20 bg-gradient-to-br from-sky-300/[0.10] via-[#0d1320] to-[#0d1320] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-8"
        >
          <div className="min-w-0">
            <h2 className="font-orbitron text-xl font-bold text-white sm:text-2xl">
              Ready to join Square Squad?
            </h2>

            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400 sm:text-base">
              Compete with the best Mech Arena players, find a clan and stay
              up to date on events.
            </p>
          </div>

          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-300 px-6 font-semibold text-[#080b12] transition hover:bg-sky-200 active:scale-[0.98] sm:w-auto ${focusRing}`}
          >
            <FaDiscord aria-hidden="true" size={20} />
            Join our Discord
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </section>

        {/* Main grid */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-8">
          {/* Brand */}
          <section
            aria-label="About Square Squad"
            className="lg:col-span-5 lg:col-start-1 lg:row-start-1"
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                style={chamfer}
                className="flex h-12 w-12 shrink-0 items-center justify-center bg-sky-300 text-sm font-black text-[#080b12]"
              >
                SQS
              </span>

              <div className="min-w-0 leading-tight">
                <p className="truncate font-orbitron text-xl font-bold text-white">
                  SQUARE SQUAD
                </p>
                <p className="text-sm text-sky-300">Mech Arena community</p>
              </div>
            </div>

            <p className="mt-5 max-w-md leading-7 text-slate-400">
              The community hub for Mech Arena clans, event updates, creators
              and player resources.
            </p>
          </section>

          {/* Explore: grouped, pills on phones and short columns on desktop */}
          <nav
            aria-label="Footer navigation"
            className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1"
          >
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {exploreGroups.map((group) => (
                <div key={group.title}>
                  <h2 className="mb-3 text-sm font-semibold text-white">
                    {group.title}
                  </h2>

                  <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-0.5">
                    {group.links.map((item) => (
                      <li key={item.name}>
                        <NavLink
                          to={item.path}
                          end={item.path === "/"}
                          className={({ isActive }) =>
                            `flex h-11 items-center rounded-full border px-4 text-sm transition-colors lg:h-10 lg:rounded-lg lg:border-transparent lg:px-2 lg:-mx-2 ${focusRing} ${
                              isActive
                                ? "border-sky-300/40 bg-sky-300/10 text-sky-200"
                                : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-sky-300/40 hover:text-sky-200 lg:bg-transparent lg:text-slate-400 lg:hover:bg-white/5"
                            }`
                          }
                        >
                          {item.name}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>

          {/* Community buttons */}
          <section
            aria-label="Community links"
            className="lg:col-span-5 lg:col-start-1 lg:row-start-2"
          >
            <h2 className="mb-3 text-sm font-semibold text-white">Connect</h2>

            <ul className="grid max-w-md grid-cols-2 gap-2.5">
              {communityLinks.map(
                ({ name, href, icon: Icon, accent, external }) => (
                  <li key={name}>
                    <a
                      href={href}
                      {...(external
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className={`group flex min-h-14 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm font-medium text-slate-200 transition hover:border-white/25 active:scale-[0.98] ${focusRing}`}
                    >
                      <span
                        aria-hidden="true"
                        style={chamferSmall}
                        className={`flex h-9 w-9 shrink-0 items-center justify-center bg-white/10 text-slate-100 transition-colors ${accent}`}
                      >
                        <Icon size={18} />
                      </span>

                      <span className="truncate">{name}</span>

                      {external && (
                        <span className="sr-only">(opens in a new tab)</span>
                      )}
                    </a>
                  </li>
                )
              )}
            </ul>
          </section>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex items-end justify-between gap-4 border-t border-white/10 pt-6 text-sm text-slate-500">
          <div className="grid gap-1">
            <p>© {currentYear} Square Squad (SQS). All rights reserved.</p>
            <p>Built by the SQS clan</p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/15 text-slate-300 transition hover:border-sky-300/60 hover:text-sky-200 active:scale-95 ${focusRing}`}
          >
            <FaArrowUp aria-hidden="true" size={16} />
          </button>
        </div>

        <p className="mt-6 max-w-3xl text-xs leading-5 text-slate-500">
          Mech Arena and related trademarks belong to Plarium. SQS Community
          Hub is an independent fan community and is not affiliated with or
          endorsed by Plarium.
        </p>
      </div>
    </footer>
  );
}

export default Footer;