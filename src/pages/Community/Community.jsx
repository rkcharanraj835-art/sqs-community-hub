import { motion } from "framer-motion";
import {
  FaDiscord,
  FaWhatsapp,
  FaYoutube,
  FaUsers,
  FaShieldAlt,
  FaHandshake,
} from "react-icons/fa";
import { ExternalLink } from "lucide-react";

import SectionHeader from "../../components/common/SectionHeader";
import { socials } from "../../data/socials";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";

const communityCards = [
  {
    title: "Discord server",
    description:
      "Join our official Discord server for announcements, tournaments, voice chats and community discussions.",
    icon: FaDiscord,
    color: "from-[#5865F2] to-[#7289DA]",
    link: socials.discord,
    button: "Join Discord",
  },
  {
    title: "WhatsApp group",
    description:
      "Stay connected with the SQS family, get quick updates and chat with members anytime.",
    icon: FaWhatsapp,
    color: "from-[#25D366] to-[#1EBE5D]",
    link: socials.whatsapp,
    button: "Join WhatsApp",
  },
  {
    title: "YouTube channel",
    description:
      "Watch tournament highlights, gameplay videos, tutorials and SQS community content.",
    icon: FaYoutube,
    color: "from-red-500 to-red-700",
    link: socials.youtube,
    button: "Visit channel",
  },
];

const rules = [
  {
    icon: FaUsers,
    title: "Respect everyone",
    description: "Treat every community member with kindness and respect.",
  },
  {
    icon: FaShieldAlt,
    title: "Fair play",
    description: "No cheating, exploiting or toxic behavior during events.",
  },
  {
    icon: FaHandshake,
    title: "Support your squad",
    description:
      "Help teammates improve and contribute positively to the community.",
  },
];

function Community() {
  return (
    <main className="min-h-screen bg-[#080b12] pb-20 pt-24 sm:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          subtitle="Join Our Community"
          title="Become a Part of SQS"
          description="Connect with Square Squad players, follow event announcements and find the official community channels."
        />

        {/* Community channels */}
        <div className="mt-8 grid gap-4 sm:gap-6 lg:grid-cols-3 lg:gap-8">
          {communityCards.map(
            ({ title, description, icon: Icon, color, link, button }, index) => (
              <motion.article
                key={title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -40px 0px" }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                className="flex flex-col rounded-xl border border-white/10 bg-[#111827] p-5 transition-colors duration-300 hover:border-sky-400/70 sm:p-7 md:hover:shadow-[0_0_40px_rgba(96,165,250,0.2)]"
              >
                <div className="flex items-center gap-4 lg:block">
                  <div
                    aria-hidden="true"
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r ${color} text-3xl text-white sm:h-16 sm:w-16 sm:text-4xl lg:h-20 lg:w-20`}
                  >
                    <Icon />
                  </div>

                  <h3 className="text-xl font-bold text-white sm:text-2xl lg:mt-7 lg:text-3xl">
                    {title}
                  </h3>
                </div>

                <p className="mt-4 flex-1 text-sm leading-7 text-slate-400 sm:text-base sm:leading-8">
                  {description}
                </p>

                {link ? (
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-sky-300 px-6 font-semibold text-slate-950 transition hover:bg-sky-200 active:scale-[0.98] sm:w-auto sm:self-start ${focusRing}`}
                  >
                    {button}
                    <ExternalLink aria-hidden="true" size={16} />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ) : (
                  <p className="mt-6 text-sm text-slate-500">
                    Link coming soon.
                  </p>
                )}
              </motion.article>
            )
          )}
        </div>

        {/* Community rules */}
        <div className="mt-16 sm:mt-24">
          <SectionHeader
            subtitle="Community Rules"
            title="Play Fair. Stay Respectful."
            description="These values help keep Square Squad welcoming, competitive and enjoyable for everyone."
          />

          <div className="mt-8 grid gap-3 sm:gap-5 md:grid-cols-3 md:gap-8">
            {rules.map(({ icon: Icon, title, description }, index) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -40px 0px" }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                className="flex items-start gap-4 rounded-xl border border-white/10 bg-[#111827] p-5 md:block md:p-8 md:text-center"
              >
                <div
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sky-500/10 text-2xl text-sky-400 md:mx-auto md:h-20 md:w-20 md:text-4xl"
                >
                  <Icon />
                </div>

                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-white md:mt-6 md:text-2xl">
                    {title}
                  </h3>

                  <p className="mt-1.5 text-sm leading-6 text-slate-400 md:mt-4 md:text-base md:leading-7">
                    {description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

export default Community;