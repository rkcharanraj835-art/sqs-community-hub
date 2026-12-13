import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import mechs from "../../../data/mechs";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";

const TRAIL_SIZE = 176; // px, width and height of each trail image
const TRAIL_DISTANCE = 110; // px the cursor must move before the next image appears
const TRAIL_LIFETIME = 900; // ms before an image starts fading out
const TRAIL_MAX = 6; // images visible at once

function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches
  );

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);

    update();
    media.addEventListener("change", update);

    return () => media.removeEventListener("change", update);
  }, [query]);

  return matches;
}

/* -------------------------------------------------------------------------- */
/*  Desktop: cursor image trail                                               */
/* -------------------------------------------------------------------------- */

function MechTrail() {
  const stageRef = useRef(null);
  const lastPoint = useRef(null);
  const nextMech = useRef(0);
  const nextId = useRef(0);
  const timers = useRef(new Set());

  const [trail, setTrail] = useState([]);

  // Preload so images don't flicker when they appear
  useEffect(() => {
    mechs.forEach((mech) => {
      const img = new Image();
      img.src = mech.image;
    });

    const pending = timers.current;

    return () => {
      pending.forEach(clearTimeout);
      pending.clear();
    };
  }, []);

  function handlePointerMove(event) {
    if (event.pointerType === "touch" || !stageRef.current) return;

    const rect = stageRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const last = lastPoint.current;

    if (last && Math.hypot(x - last.x, y - last.y) < TRAIL_DISTANCE) return;

    lastPoint.current = { x, y };

    const mech = mechs[nextMech.current % mechs.length];
    nextMech.current += 1;

    const id = nextId.current++;
    const rotate = (Math.random() - 0.5) * 16;

    setTrail((items) => [
      ...items.slice(-(TRAIL_MAX - 1)),
      { id, x, y, rotate, mech },
    ]);

    const timer = setTimeout(() => {
      setTrail((items) => items.filter((item) => item.id !== id));
      timers.current.delete(timer);
    }, TRAIL_LIFETIME);

    timers.current.add(timer);
  }

  function handlePointerLeave() {
    lastPoint.current = null;
  }

  return (
    <>
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative h-[28rem] cursor-crosshair select-none overflow-hidden border border-[#f2f5ff]/10 bg-[#0b1019] lg:h-[34rem]"
      >
        {/* Centre hint */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <p className="sqs-eyebrow">Move your cursor</p>
          <p className="sqs-display mt-3 text-4xl text-[#f2f5ff]/90 lg:text-6xl">
            {mechs.length} mechs
          </p>
        </div>

        {/* Trail (decorative) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <AnimatePresence>
            {trail.map((item) => (
              <motion.figure
                key={item.id}
                initial={{ opacity: 0, scale: 0.6, rotate: item.rotate * 2 }}
                animate={{ opacity: 1, scale: 1, rotate: item.rotate }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                style={{
                  left: item.x - TRAIL_SIZE / 2,
                  top: item.y - TRAIL_SIZE / 2,
                  width: TRAIL_SIZE,
                  height: TRAIL_SIZE,
                }}
                className="absolute m-0 flex flex-col overflow-hidden rounded-lg border border-white/15 bg-[#111827] shadow-[0_10px_40px_rgba(0,0,0,0.5)]"
              >
                <img
                  src={item.mech.image}
                  alt=""
                  draggable="false"
                  className="min-h-0 flex-1 object-contain p-3"
                />
                <figcaption className="truncate border-t border-white/10 bg-black/40 px-2 py-1 text-center text-[11px] font-semibold text-white">
                  {item.mech.name}
                </figcaption>
              </motion.figure>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* The trail is decorative, so give screen readers the real list */}
      <ul className="sr-only">
        {mechs.map((mech) => (
          <li key={mech.id}>
            {mech.name} - {mech.role}
          </li>
        ))}
      </ul>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Mobile: auto-scrolling card ticker                                        */
/* -------------------------------------------------------------------------- */

const SECONDS_PER_CARD = 3.5; // lower = faster

function MechCard({ mech }) {
  return (
    <article className="w-56 shrink-0 overflow-hidden border border-[#f2f5ff]/10 bg-[#111827]">
      <div className="flex h-48 items-center justify-center p-4">
        <img
          src={mech.image}
          alt={mech.name}
          draggable="false"
          loading="lazy"
          decoding="async"
          className="h-full w-full select-none object-contain"
        />
      </div>

      <div className="border-t border-[#f2f5ff]/10 px-4 py-3">
        <p className="sqs-eyebrow text-[0.6rem]">{mech.role}</p>
        <h3 className="mt-1.5 truncate font-semibold text-[#f2f5ff]">
          {mech.name}
        </h3>
      </div>
    </article>
  );
}

function MechTicker() {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  // Reduced motion: no auto-movement, a normal scrollable row instead
  if (reduceMotion) {
    return (
      <div
        role="region"
        aria-label="Featured mechs"
        tabIndex={0}
        className={`-mx-5 flex gap-4 overflow-x-auto px-5 pb-2 ${focusRing}`}
      >
        {mechs.map((mech) => (
          <MechCard key={mech.id} mech={mech} />
        ))}
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Featured mechs"
      className="-mx-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
    >
      {/* Two identical copies side by side; sliding exactly half the width loops seamlessly */}
      <motion.div
        className="flex w-max"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          duration: mechs.length * SECONDS_PER_CARD,
          ease: "linear",
          repeat: Infinity,
        }}
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 gap-4 pr-4"
          >
            {mechs.map((mech) => (
              <MechCard key={`${copy}-${mech.id}`} mech={mech} />
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section                                                                   */
/* -------------------------------------------------------------------------- */

function FeaturedMechs() {
  // Trail only for real mouse devices on wide screens that allow motion.
  // Phones, tablets and reduced-motion users get the ticker.
  const useTrail = useMediaQuery(
    "(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
  );

  return (
    <section className="bg-[#080b12] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="sqs-eyebrow">Hangar / Mech archive</p>
            <h2 className="sqs-display mt-3 text-5xl leading-none text-[#f2f5ff] sm:text-6xl">
              Field profiles
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-[#9ba9c0] sm:text-base">
              A selection from the community mech collection. Explore the full
              catalog for more references.
            </p>
          </div>

          <Link
            to="/skin"
            className={`group inline-flex items-center gap-2 border-b border-sky-300/50 pb-2 text-sm font-semibold text-sky-200 transition hover:border-sky-200 ${focusRing}`}
          >
            Browse mech archive
            <ArrowUpRight
              aria-hidden="true"
              size={16}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {useTrail ? <MechTrail /> : <MechTicker />}
      </div>
    </section>
  );
}

export default FeaturedMechs;