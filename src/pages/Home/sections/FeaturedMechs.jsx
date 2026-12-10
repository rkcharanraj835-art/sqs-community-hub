import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import mechs from "../../../data/mechs";

function FeaturedMechs() {
  return (
    <section className="bg-[#080b12] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="sqs-eyebrow">Hangar / Mech archive</p>
            <h2 className="sqs-display mt-3 text-5xl leading-none text-[#f2f5ff] sm:text-6xl">Field profiles</h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-[#9ba9c0] sm:text-base">
              A selection from the community mech collection. Explore the full catalog for more references.
            </p>
          </div>
          <Link to="/news" className="group inline-flex items-center gap-2 border-b border-sky-300/50 pb-2 text-sm font-semibold text-sky-200 transition hover:border-sky-200">
            Browse mech archive <ArrowUpRight aria-hidden="true" size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="grid gap-px border border-[#f2f5ff]/10 bg-[#f2f5ff]/10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {mechs.map((mech, index) => (
            <motion.article
              key={mech.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.04 }}
              className="group min-w-0 bg-[#111827] transition-colors hover:bg-[#172033]"
            >
              <div className="flex h-56 items-center justify-center overflow-hidden p-5 sm:h-64">
                <img
                  src={mech.image}
                  alt={mech.name}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <div className="border-t border-[#f2f5ff]/10 px-5 py-4">
                <p className="sqs-eyebrow text-[0.6rem]">{mech.role}</p>
                <h3 className="mt-2 font-semibold text-[#f2f5ff]">{mech.name}</h3>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedMechs;
