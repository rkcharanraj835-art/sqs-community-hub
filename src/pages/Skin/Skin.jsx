import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play, Search } from "lucide-react";

import skins from "../../data/skins";

/* Images */
const images = import.meta.glob(
  "../../assets/images/skins/**/*.{png,jpg,jpeg,webp}",
  { eager: true, import: "default" }
);

const imageIndex = Object.entries(images).map(([path, src]) => ({
  path: path.toLowerCase(),
  src,
}));

function getSkinImage(folder, skinName) {
  const folderPart = `/skins/${folder.toLowerCase()}/`;
  const name = skinName.toLowerCase();

  // Match the exact file name, with any supported extension
  const match = imageIndex.find((entry) => {
    if (!entry.path.includes(folderPart)) return false;
    const file = entry.path.split("/").pop();
    return file.slice(0, file.lastIndexOf(".")) === name;
  });

  return match ? match.src : null;
}

/* Constants */
const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";

const roundButton = `h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-white backdrop-blur transition active:scale-95 ${focusRing}`;

const AUTOPLAY_SECONDS = 4;
const SWIPE_DISTANCE = 40; // px

const css = `
@keyframes sqs-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
`;

/* Small pieces */
function Placeholder({ label, className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center font-orbitron font-bold text-sky-300/40 ${className}`}
    >
      {String(label).charAt(0)}
    </div>
  );
}

// Phone: small stacked tile. PC: wide row, same as before.
function MechTab({ mech, active, onSelect }) {
  const image = getSkinImage(mech.folder, mech.skins[0]);

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`flex w-24 shrink-0 snap-start flex-col items-center gap-1 rounded-xl border p-2 text-center transition lg:w-auto lg:flex-row lg:gap-3 lg:p-2.5 lg:text-left ${focusRing} ${
        active
          ? "border-sky-400/70 bg-sky-400/10 shadow-[0_0_25px_rgba(96,165,250,0.18)]"
          : "border-white/10 bg-[#0d1320] hover:border-sky-300/30"
      }`}
    >
      {image ? (
        <img src={image} alt="" loading="lazy" decoding="async" draggable="false" className="h-12 w-12 shrink-0 object-contain" />
      ) : (
        <Placeholder label={mech.mech} className="h-12 w-12 shrink-0 text-xl" />
      )}

      <span className="w-full min-w-0">
        <span className={`block truncate text-xs font-bold lg:text-sm ${active ? "text-white" : "text-slate-200"}`}>
          {mech.mech}
        </span>
        <span className="block text-[11px] text-sky-400 lg:text-xs">
          {mech.skins.length} skins
        </span>
      </span>
    </button>
  );
}

/* Stage */
function Stage({ mech, list, index, setIndex }) {
  const reduceMotion = useReducedMotion();
  const stripRef = useRef(null);
  const thumbRefs = useRef([]);
  const touchStart = useRef(null);

  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false); // hover, focus or finger down

  const total = list.length;
  const skin = list[index];
  const image = skin ? getSkinImage(mech.folder, skin) : null;

  const autoplay = playing && !reduceMotion && total > 1;
  const running = autoplay && !held;

  const go = (step) => setIndex((index + step + total) % total);

  // 3D tilt that follows the mouse (PC only)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const spring = { stiffness: 120, damping: 16 };
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), spring);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), spring);

  function handlePointerMove(event) {
    if (event.pointerType !== "mouse" || reduceMotion) return;

    const rect = event.currentTarget.getBoundingClientRect();
    mx.set((event.clientX - rect.left) / rect.width - 0.5);
    my.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function handlePointerLeave(event) {
    if (event.pointerType !== "mouse") return;
    mx.set(0);
    my.set(0);
    setHeld(false);
  }

  // Swipe left / right on phones
  function handleTouchStart(event) {
    const { clientX, clientY } = event.touches[0];
    touchStart.current = { x: clientX, y: clientY };
    setHeld(true);
  }

  function handleTouchEnd(event) {
    setHeld(false);
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || total < 2) return;

    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;

    if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) {
      go(dx < 0 ? 1 : -1);
    }
  }

  // Preload the next skin
  useEffect(() => {
    if (total < 2) return;
    const next = getSkinImage(mech.folder, list[(index + 1) % total]);
    if (next) new Image().src = next;
  }, [mech, list, index, total]);

  // Keep the active thumbnail in view inside the strip (no page jump)
  useEffect(() => {
    const strip = stripRef.current;
    const thumb = thumbRefs.current[index];
    if (!strip || !thumb || strip.scrollWidth <= strip.clientWidth) return;

    strip.scrollTo({
      left: thumb.offsetLeft - strip.clientWidth / 2 + thumb.clientWidth / 2,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [index, reduceMotion, list]);

  if (!skin) return null;

  return (
    <div className="min-w-0">
      <style>{css}</style>

      {/* Showcase */}
      <div
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
        onBlur={() => setHeld(false)}
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b1019]"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(56,189,248,0.18),transparent_65%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />

        <p aria-hidden="true" className="pointer-events-none absolute left-4 top-3 hidden select-none font-orbitron text-6xl font-black uppercase leading-none text-white/[0.05] sm:block">
          {mech.mech}
        </p>

        <p className="absolute right-3 top-3 z-10 rounded-full bg-black/50 px-3 py-1 text-xs tabular-nums text-slate-200 backdrop-blur sm:right-4 sm:top-4">
          {index + 1} / {total}
        </p>

        {/* Image */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={() => setHeld(false)}
          className="relative flex h-[46svh] max-h-[24rem] min-h-[15rem] touch-pan-y items-center justify-center px-3 pt-10 sm:h-[28rem] sm:max-h-none sm:px-20 sm:pt-6"
          style={{ perspective: 900 }}
        >
          <motion.div
            style={reduceMotion ? undefined : { rotateX, rotateY }}
            className="flex h-full w-full items-center justify-center"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${mech.mech}-${skin}`}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="flex h-full w-full items-center justify-center"
              >
                {image ? (
                  <img
                    src={image}
                    alt={`${mech.mech} - ${skin}`}
                    decoding="async"
                    draggable="false"
                    className="h-full w-full select-none object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)]"
                  />
                ) : (
                  <Placeholder label={skin} className="h-full w-full text-8xl" />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Side arrows: PC and tablet only */}
          {total > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label="Previous skin" className={`absolute left-2 top-1/2 hidden -translate-y-1/2 bg-black/40 hover:bg-white/15 sm:flex ${roundButton}`}>
                <ChevronLeft aria-hidden="true" size={22} />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next skin" className={`absolute right-2 top-1/2 hidden -translate-y-1/2 bg-black/40 hover:bg-white/15 sm:flex ${roundButton}`}>
                <ChevronRight aria-hidden="true" size={22} />
              </button>
            </>
          )}
        </div>

        {/* Caption + controls */}
        <div className="relative flex flex-col items-center gap-3 px-4 pb-5 pt-2 text-center sm:flex-row sm:justify-between sm:px-5 sm:text-left">
          <div className="w-full min-w-0">
            <p className="text-xs uppercase tracking-widest text-sky-400">{mech.mech}</p>
            <h2 aria-live="polite" className="break-words font-orbitron text-lg font-bold leading-tight text-white sm:truncate sm:text-2xl">
              {skin}
            </h2>
          </div>

          {total > 1 && (
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => go(-1)} aria-label="Previous skin" className={`flex bg-white/5 sm:hidden ${roundButton}`}>
                <ChevronLeft aria-hidden="true" size={22} />
              </button>

              {!reduceMotion && (
                <button
                  type="button"
                  onClick={() => setPlaying((value) => !value)}
                  aria-label={playing ? "Pause slideshow" : "Play slideshow"}
                  className={`flex bg-white/5 hover:bg-white/15 ${roundButton}`}
                >
                  {playing ? <Pause aria-hidden="true" size={18} /> : <Play aria-hidden="true" size={18} />}
                </button>
              )}

              <button type="button" onClick={() => go(1)} aria-label="Next skin" className={`flex bg-white/5 sm:hidden ${roundButton}`}>
                <ChevronRight aria-hidden="true" size={22} />
              </button>
            </div>
          )}
        </div>

        {autoplay && (
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-white/5">
            <div
              key={`${mech.mech}-${index}`}
              onAnimationEnd={() => go(1)}
              className="h-full origin-left bg-sky-400"
              style={{
                animation: `sqs-progress ${AUTOPLAY_SECONDS}s linear forwards`,
                animationPlayState: running ? "running" : "paused",
              }}
            />
          </div>
        )}
      </div>

      {/* Skin strip */}
      <div
        ref={stripRef}
        className="relative -mx-4 mt-3 flex snap-x gap-2 overflow-x-auto scroll-px-4 px-4 pb-2 sm:mx-0 sm:gap-3 sm:px-0 md:flex-wrap md:overflow-visible"
      >
        {list.map((item, i) => {
          const thumb = getSkinImage(mech.folder, item);

          return (
            <button
              key={item}
              ref={(node) => {
                thumbRefs.current[i] = node;
              }}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show ${item}`}
              aria-current={i === index}
              className={`w-24 shrink-0 snap-start overflow-hidden rounded-lg border bg-[#111827] transition ${focusRing} ${
                i === index
                  ? "border-sky-400 shadow-[0_0_20px_rgba(96,165,250,0.35)]"
                  : "border-white/10 opacity-70 hover:border-sky-300/40 hover:opacity-100"
              }`}
            >
              {thumb ? (
                <img src={thumb} alt="" loading="lazy" decoding="async" draggable="false" className="h-20 w-full object-contain p-1.5" />
              ) : (
                <Placeholder label={item} className="h-20 w-full text-xl" />
              )}
              <span className="block truncate border-t border-white/10 px-1.5 py-1 text-center text-[10px] font-semibold text-slate-200">
                {item}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* Page */
function LegendarySkins() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [index, setIndex] = useState(0);

  const query = search.trim().toLowerCase();

  const mechs = useMemo(
    () =>
      skins.filter(
        (mech) =>
          !query ||
          mech.mech.toLowerCase().includes(query) ||
          mech.skins.some((skin) => skin.toLowerCase().includes(query))
      ),
    [query]
  );

  const current = mechs.find((mech) => mech.mech === selected) || mechs[0];

  const list = useMemo(() => {
    if (!current) return [];
    if (!query || current.mech.toLowerCase().includes(query)) return current.skins;
    return current.skins.filter((skin) => skin.toLowerCase().includes(query));
  }, [current, query]);

  const safeIndex = list.length ? Math.min(index, list.length - 1) : 0;

  function selectMech(mech) {
    setSelected(mech.mech);
    setIndex(0);
  }

  return (
    <section className="min-h-screen overflow-x-hidden bg-[#080b12] px-4 pb-12 pt-24 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-2 text-center font-orbitron text-3xl font-bold text-white sm:mb-4 sm:text-5xl">
          Legendary Skins
        </h1>

        <p className="mb-5 text-center text-sm text-slate-400 sm:mb-10 sm:text-base">
          Browse the mech and skin references collected by the SQS community.
        </p>

        {/* Search */}
        <div className="relative mx-auto mb-5 max-w-xl sm:mb-10">
          <Search aria-hidden="true" size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-sky-400" />
          <input
            type="search"
            aria-label="Search by mech or skin"
            placeholder="Search by mech or skin..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setIndex(0);
            }}
            className="w-full rounded-lg border border-sky-500/30 bg-[#111827] py-3 pl-12 pr-4 text-base text-white placeholder-slate-500 outline-none transition duration-300 focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 sm:py-4"
          />
        </div>

        {mechs.length === 0 ? (
          <div className="rounded-xl border border-red-500/20 bg-[#111827] px-4 py-14 text-center sm:py-20">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">No Mechs Found</h2>
            <p className="mt-4 break-words text-slate-400">
              We couldn't find any mech or skin matching
              <span className="font-semibold text-sky-400"> "{search}"</span>.
            </p>
            <button
              type="button"
              onClick={() => setSearch("")}
              className={`mt-8 rounded-xl bg-sky-400 px-6 py-3 font-semibold text-black transition hover:bg-sky-300 ${focusRing}`}
            >
              Clear Search
            </button>
          </div>
        ) : (
          // minmax(0,1fr) stops the scrolling rows from stretching the page on phones
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-6">
            <nav
              aria-label="Mechs"
              className="-mx-4 flex min-w-0 snap-x gap-2 overflow-x-auto scroll-px-4 px-4 pb-2 sm:mx-0 sm:gap-3 sm:px-0 lg:max-h-[44rem] lg:snap-none lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0 lg:pr-1"
            >
              {mechs.map((mech) => (
                <MechTab
                  key={mech.mech}
                  mech={mech}
                  active={mech.mech === current.mech}
                  onSelect={() => selectMech(mech)}
                />
              ))}
            </nav>

            <Stage mech={current} list={list} index={safeIndex} setIndex={setIndex} />
          </div>
        )}

        {/* Missing skin CTA */}
        <div className="mt-10 rounded-xl border border-white/10 bg-[#111827] p-5 text-center sm:mt-16 sm:p-8">
          <h2 className="mb-3 text-xl font-bold text-white sm:text-2xl">Missing a Skin?</h2>
          <p className="mb-6 text-sm text-slate-400 sm:text-base">
            Help us expand the community skin reference. Submit a missing skin for review.
          </p>
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSdqOZkANp21-mm7bCK5TaM5Lf_Gxjv-QMasZg9lPR8sKPwcZg/viewform?usp=publish-editor"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex w-full items-center justify-center rounded-xl bg-sky-400 px-6 py-3 font-semibold text-black transition-all duration-300 hover:scale-105 hover:bg-sky-300 hover:shadow-[0_0_30px_rgba(96,165,250,0.5)] sm:w-auto ${focusRing}`}
          >
            📤 Submit a Skin
          </a>
        </div>
      </div>
    </section>
  );
}

export default LegendarySkins;