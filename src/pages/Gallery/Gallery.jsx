
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FaCrown, FaRobot } from "react-icons/fa";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Search,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import SectionHeader from "../../components/common/SectionHeader";
import membersData from "../../data/members";

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";

const roleColors = {
  Leader: "bg-yellow-500 text-black",
  SQS_Moderator: "bg-sky-500 text-black",
  Content_creator: "bg-purple-500 text-white",
  Member: "bg-slate-700 text-white",
  Discord_Developer: "bg-[#5865F2] text-white",
  Web_Developer:"bg-gradient-to-r from-yellow-400 via-orange-400 to-yellow-600 text-black",
};

const roleOrder = [
  "Leader",
  "SQS_Moderator",
  "Web_Developer",
  "Discord_Developer",
  "Content_creator",
  "Member",
];

const roleRank = (role) => {
  const index = roleOrder.indexOf(role);
  return index === -1 ? roleOrder.length : index;
};

const roleLabel = (role) =>
  String(role || "Member").replaceAll("_", " ");

/* -------------------------------------------------------------------------- */
/* Small Components                                                           */
/* -------------------------------------------------------------------------- */

function RoleBadge({ role }) {
  return (
    <span
      className={`inline-block max-w-full truncate rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide sm:px-3 sm:py-1 sm:text-xs ${
        roleColors[role] || "bg-slate-700 text-white"
      }`}
    >
      {roleLabel(role)}
    </span>
  );
}

function MemberImage({ member }) {
  const [failed, setFailed] = useState(false);

  if (!member.image || failed) {
    return (
      <div
        aria-hidden="true"
        className="flex h-full w-full items-center justify-center bg-gradient-to-b from-slate-800 to-slate-900 font-orbitron text-5xl font-bold text-sky-300/60"
      >
        {String(member.ign || member.name || "?")
          .trim()
          .charAt(0)
          .toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={member.image}
      alt={`${member.ign} profile picture`}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition duration-500 md:group-hover:scale-105"
    />
  );
}

function MemberCard({ member, index, onOpen }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -40px 0px" }}
      transition={{
        duration: 0.35,
        delay: (index % 4) * 0.05,
      }}
      className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#111827] transition-colors duration-300 hover:border-sky-400/70 md:hover:shadow-[0_0_40px_rgba(96,165,250,0.2)]"
    >
      {/* Image */}
      <div className="relative aspect-[4/5] overflow-hidden bg-slate-900">
        <MemberImage member={member} />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#111827] to-transparent"
        />

        {member.image && (
          <button
            type="button"
            onClick={onOpen}
            aria-label={`View ${member.ign} profile picture in full screen`}
            className={`absolute inset-0 cursor-zoom-in ${focusRing}`}
          >
            <span
              aria-hidden="true"
              className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition group-hover:bg-sky-400 group-hover:text-black"
            >
              <Maximize2 size={16} />
            </span>
          </button>
        )}

        {member.role === "Leader" && (
          <div
            title="Leader"
            className="pointer-events-none absolute right-2 top-2 rounded-full bg-yellow-500 p-2 text-sm text-black shadow-lg sm:right-3 sm:top-3 sm:p-2.5"
          >
            <FaCrown aria-hidden="true" />
            <span className="sr-only">Leader</span>
          </div>
        )}
      </div>

      {/* Member information */}
      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <div>
          <RoleBadge role={member.role} />
        </div>

        <h3 className="mt-3 break-words font-orbitron text-base font-bold leading-tight text-white sm:text-xl lg:text-2xl">
          {member.ign}
        </h3>

        {member.name && (
          <p className="mt-1 truncate text-xs text-sky-400 sm:text-sm">
            {member.name}
          </p>
        )}

        {member.favoriteMech && (
          <div className="mt-auto flex items-center gap-2.5 rounded-lg bg-black/25 p-2.5 pt-2.5 sm:mt-5 sm:gap-3 sm:p-3">
            <FaRobot
              aria-hidden="true"
              className="shrink-0 text-lg text-orange-400 sm:text-xl"
            />

            <div className="min-w-0">
              <p className="text-[10px] text-slate-500 sm:text-xs">
                Top mech
              </p>

              <p className="truncate text-xs font-semibold text-white sm:text-sm">
                {member.favoriteMech}
              </p>
            </div>
          </div>
        )}
      </div>
    </motion.article>
  );
}

/* -------------------------------------------------------------------------- */
/* Fullscreen Image Viewer                                                    */
/* -------------------------------------------------------------------------- */

function Lightbox({ members, index, onChange }) {
  const dialogRef = useRef(null);
  const touchStartX = useRef(null);

  const [zoomed, setZoomed] = useState(false);
  const [broken, setBroken] = useState(false);

  const open = index !== null && index !== undefined;
  const member = open ? members[index] : null;
  const total = members.length;

  const close = useCallback(
    () => onChange(null),
    [onChange]
  );

  const go = useCallback(
    (step) => {
      if (total < 2) return;

      onChange((current) =>
        current === null
          ? current
          : (current + step + total) % total
      );
    },
    [onChange, total]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    setZoomed(false);
    setBroken(false);

    if (!open) return;

    [-1, 1].forEach((step) => {
      const neighbour = members[(index + step + total) % total];

      if (neighbour?.image) {
        const preload = new Image();
        preload.src = neighbour.image;
      }
    });
  }, [index, open, members, total]);

  function handleKeyDown(event) {
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  }

  function handleTouchEnd(event) {
    if (touchStartX.current === null || zoomed) return;

    const distance =
      event.changedTouches[0].clientX - touchStartX.current;

    touchStartX.current = null;

    if (Math.abs(distance) > 60) {
      go(distance > 0 ? -1 : 1);
    }
  }

  const iconButton =
    "flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 active:scale-95 " +
    focusRing;

  return (
    <dialog
      ref={dialogRef}
      onClose={close}
      onKeyDown={handleKeyDown}
      aria-label={
        member
          ? `${member.ign} profile picture`
          : "Profile picture"
      }
      className="m-0 h-[100dvh] max-h-none w-screen max-w-none border-0 bg-[#05070c] p-0 text-white backdrop:bg-black"
    >
      {member && (
        <div
          className="flex h-full flex-col"
          style={{
            paddingTop: "env(safe-area-inset-top, 0px)",
            paddingBottom: "env(safe-area-inset-bottom, 0px)",
          }}
        >
          {/* Top bar */}
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate font-orbitron text-lg font-bold">
                {member.ign}
              </p>

              <div className="mt-1">
                <RoleBadge role={member.role} />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((value) => !value)}
                aria-pressed={zoomed}
                aria-label={zoomed ? "Zoom out" : "Zoom in"}
                className={iconButton}
              >
                {zoomed ? (
                  <ZoomOut aria-hidden="true" size={20} />
                ) : (
                  <ZoomIn aria-hidden="true" size={20} />
                )}
              </button>

              <button
                type="button"
                onClick={close}
                aria-label="Close full screen view"
                className={iconButton}
              >
                <X aria-hidden="true" size={22} />
              </button>
            </div>
          </div>

          {/* Image stage */}
          <div
            className="flex min-h-0 flex-1 overflow-auto px-2"
            onClick={(event) => {
              if (
                event.target === event.currentTarget &&
                !zoomed
              ) {
                close();
              }
            }}
            onTouchStart={(event) => {
              touchStartX.current = event.touches[0].clientX;
            }}
            onTouchEnd={handleTouchEnd}
          >
            {broken ? (
              <p className="m-auto text-sm text-slate-400">
                This image could not be loaded.
              </p>
            ) : (
              <img
                key={member.id}
                src={member.image}
                alt={`${member.ign} profile picture`}
                decoding="async"
                onError={() => setBroken(true)}
                onClick={() => setZoomed((value) => !value)}
                className={`m-auto select-none rounded-lg ${
                  zoomed
                    ? "max-w-none cursor-zoom-out w-[200%] md:w-[150%]"
                    : "max-h-[calc(100dvh-10rem)] max-w-full cursor-zoom-in object-contain"
                }`}
              />
            )}
          </div>

          {/* Bottom navigation */}
          <div className="flex items-center justify-center gap-4 px-4 py-3">
            <button
              type="button"
              onClick={() => go(-1)}
              disabled={total < 2}
              aria-label="Previous member"
              className={`${iconButton} disabled:opacity-30`}
            >
              <ChevronLeft aria-hidden="true" size={22} />
            </button>

            <p
              className="min-w-[4.5rem] text-center text-sm tabular-nums text-slate-300"
              aria-live="polite"
            >
              {index + 1} / {total}
            </p>

            <button
              type="button"
              onClick={() => go(1)}
              disabled={total < 2}
              aria-label="Next member"
              className={`${iconButton} disabled:opacity-30`}
            >
              <ChevronRight aria-hidden="true" size={22} />
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

/* -------------------------------------------------------------------------- */
/* Gallery Page                                                               */
/* -------------------------------------------------------------------------- */

function Gallery() {
  // Local data replaces Firebase completely
  const members = membersData;

  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const [openIndex, setOpenIndex] = useState(null);

  // Available roles in display order
  const roles = useMemo(
    () =>
      [
        ...new Set(
          members.map((member) => member.role).filter(Boolean)
        ),
      ].sort((a, b) => roleRank(a) - roleRank(b)),
    [members]
  );

  // Search and filter members
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();

    return members
      .filter((member) => {
        if (role !== "all" && member.role !== role) {
          return false;
        }

        if (!q) return true;

        return `${member.ign || ""} ${member.name || ""} ${
          member.favoriteMech || ""
        }`
          .toLowerCase()
          .includes(q);
      })
      .sort(
        (a, b) =>
          roleRank(a.role) - roleRank(b.role) ||
          String(a.ign || "").localeCompare(
            String(b.ign || "")
          )
      );
  }, [members, query, role]);

  const filtered = query.trim() !== "" || role !== "all";

  function clearFilters() {
    setQuery("");
    setRole("all");
  }

  return (
    <main className="min-h-screen bg-[#080b12] pb-20 pt-24 sm:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">

        <SectionHeader
          subtitle="SQS Roster"
          title="Meet The Squad"
          description="Every member of Square Squad plays an important role in our success. Meet the pilots behind the community."
        />

        {/* Empty local data */}
        {members.length === 0 ? (
          <p className="mt-8 rounded-xl border border-white/10 p-8 text-center text-slate-300">
            No public member profiles are available yet.
          </p>
        ) : (
          <>
            {/* Search and role filters */}
            <div className="mt-8">
              <div className="relative mx-auto max-w-xl">
                <label
                  htmlFor="roster-search"
                  className="sr-only"
                >
                  Search members
                </label>

                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                />

                <input
                  id="roster-search"
                  type="search"
                  inputMode="search"
                  autoComplete="off"
                  value={query}
                  onChange={(event) =>
                    setQuery(event.target.value)
                  }
                  placeholder="Search by in-game name, name or mech"
                  className="h-12 w-full rounded-xl border border-white/10 bg-[#0b1019] pl-10 pr-11 text-base text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/20"
                />

                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                    className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:text-white"
                  >
                    <X aria-hidden="true" size={16} />
                  </button>
                )}
              </div>

              {/* Role filters */}
              {roles.length > 1 && (
                <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:justify-center sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {["all", ...roles].map((value) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={role === value}
                      onClick={() => setRole(value)}
                      className={`h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition ${focusRing} ${
                        role === value
                          ? "border-sky-400/60 bg-sky-400/15 text-sky-200"
                          : "border-white/10 text-slate-400 hover:border-sky-300/30"
                      }`}
                    >
                      {value === "all"
                        ? "Everyone"
                        : roleLabel(value)}
                    </button>
                  ))}
                </div>
              )}

              <p
                className="mt-4 text-center text-xs text-slate-500"
                aria-live="polite"
              >
                {filtered
                  ? `${visible.length} of ${members.length} members shown`
                  : `${members.length} members`}
              </p>
            </div>

            {/* Member cards */}
            {visible.length === 0 ? (
              <div className="mx-auto mt-4 max-w-md rounded-xl border border-dashed border-white/15 bg-[#111827]/60 p-8 text-center">
                <p className="font-semibold text-white">
                  No members found
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  Try a different name or clear the role filter.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className={`mt-4 h-11 rounded-lg border border-white/15 px-5 text-sm font-semibold text-slate-200 transition hover:border-sky-300/40 ${focusRing}`}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
                {visible.map((member, index) => (
                  <MemberCard
                    key={member.id}
                    member={member}
                    index={index}
                    onOpen={() => setOpenIndex(index)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Fullscreen image viewer */}
      <Lightbox
        members={visible}
        index={openIndex}
        onChange={setOpenIndex}
      />
    </main>
  );
}

export default Gallery;
