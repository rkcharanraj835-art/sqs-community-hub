import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  Search,
  X,
} from "lucide-react";
import clansData from "../../data/clans";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";

const fieldClass =
  "h-12 w-full min-w-0 rounded-lg border border-white/10 bg-[#0b1019] px-3 text-base text-white outline-none transition focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/20";

const sortOptions = [
  { value: "power", label: "Highest power" },
  { value: "order", label: "Clan order" },
  { value: "name", label: "Name A–Z" },
];

const formatNumber = (value) => Number(value || 0).toLocaleString("en-US");

const scrollTop = () =>
  window.scrollTo({ top: 0, behavior: "smooth" });

function StatTile({ label, value }) {
  return (
    <div className="rounded-lg border border-white/10 bg-[#0b1019] p-3">
      <dt className="text-xs text-slate-400">{label}</dt>
      <dd className="mt-1 text-lg font-bold tabular-nums text-white sm:text-xl">
        {value}
      </dd>
    </div>
  );
}

function RoleBadge({ role }) {
  if (!role) return null;

  return (
    <span className="inline-block rounded-full bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-400">
      {role}
    </span>
  );
}

// Tap to copy a player ID
function CopyId({ id }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(String(id));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked; the ID is still visible to copy by hand
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Player ID copied" : `Copy player ID ${id}`}
      className={`inline-flex min-h-8 items-center gap-1.5 rounded-md px-1.5 text-sm text-slate-300 transition hover:text-white ${focusRing}`}
    >
      <span className="tabular-nums">{id}</span>
      {copied ? (
        <Check aria-hidden="true" size={14} className="text-emerald-400" />
      ) : (
        <Copy aria-hidden="true" size={14} className="text-slate-500" />
      )}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*  Clan details                                                              */
/* -------------------------------------------------------------------------- */

function ClanDetails({ clan, onBack }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("power");
  const [role, setRole] = useState("all");

  const members = clan.members || [];

  const roles = useMemo(
    () => [...new Set(members.map((member) => member.role).filter(Boolean))],
    [members]
  );

  const totalPower = useMemo(
    () => members.reduce((sum, member) => sum + Number(member.power || 0), 0),
    [members]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = members.filter((member) => {
      if (role !== "all" && member.role !== role) return false;
      if (!q) return true;
      return `${member.name} ${member.id}`.toLowerCase().includes(q);
    });

    if (sort === "power") {
      return [...list].sort(
        (a, b) => Number(b.power || 0) - Number(a.power || 0)
      );
    }

    if (sort === "name") {
      return [...list].sort((a, b) =>
        String(a.name).localeCompare(String(b.name))
      );
    }

    return list;
  }, [members, query, sort, role]);

  const filtered = query.trim() !== "" || role !== "all";

  return (
    <>
      <button
        type="button"
        onClick={onBack}
        className={`inline-flex h-11 items-center gap-2 rounded-xl border border-sky-400/60 px-4 text-sm font-semibold text-sky-400 transition hover:bg-sky-400 hover:text-black ${focusRing}`}
      >
        <ArrowLeft aria-hidden="true" size={18} />
        All clans
      </button>

      {/* Clan header */}
      <div className="mt-6 flex items-center gap-4">
        {clan.image && (
          <img
            src={clan.image}
            alt=""
            className="h-16 w-16 shrink-0 rounded-xl border border-white/10 bg-slate-900 object-contain p-1 sm:h-20 sm:w-20"
          />
        )}

        <h1 className="min-w-0 break-words font-orbitron text-2xl font-bold text-white sm:text-4xl">
          {clan.name}
        </h1>
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
        <StatTile label="Members" value={members.length} />
        <StatTile label="Total power" value={formatNumber(totalPower)} />
        <StatTile
          label="Average power"
          value={formatNumber(
            members.length ? Math.round(totalPower / members.length) : 0
          )}
        />
      </dl>

      {/* Search, sort and role filter */}
      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_12rem]">
        <div className="relative">
          <label htmlFor="member-search" className="sr-only">
            Search members
          </label>

          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
          />

          <input
            id="member-search"
            type="search"
            inputMode="search"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by player name or ID"
            className={`${fieldClass} pl-10 pr-11 placeholder:text-slate-500`}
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

        <label className="sr-only" htmlFor="member-sort">
          Sort members
        </label>

        <select
          id="member-sort"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className={fieldClass}
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {roles.length > 1 && (
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
              {value === "all" ? "All roles" : value}
            </button>
          ))}
        </div>
      )}

      <p className="mt-4 text-xs text-slate-500" aria-live="polite">
        {filtered
          ? `${visible.length} of ${members.length} members shown`
          : `${members.length} members`}
      </p>

      {/* Members */}
      {visible.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed border-white/15 bg-[#111827]/60 p-8 text-center">
          <p className="font-semibold text-white">No members found</p>
          <p className="mt-1 text-sm text-slate-400">
            Try a different name or ID, or clear the role filter.
          </p>

          <button
            type="button"
            onClick={() => {
              setQuery("");
              setRole("all");
            }}
            className={`mt-4 h-11 rounded-lg border border-white/15 px-5 text-sm font-semibold text-slate-200 transition hover:border-sky-300/40 ${focusRing}`}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          {/* Phones: one card per member */}
          <ul className="mt-3 space-y-2 md:hidden">
            {visible.map((member, index) => (
              <li
                key={member.id}
                className="rounded-xl border border-white/10 bg-[#111827] p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-400/10 text-sm font-bold tabular-nums text-sky-300">
                    {index + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold text-white">
                      {member.name}
                    </p>

                    <div className="-ml-1.5 mt-0.5">
                      <CopyId id={member.id} />
                    </div>
                  </div>

                  <RoleBadge role={member.role} />
                </div>

                <div className="mt-3 flex items-baseline justify-between border-t border-white/10 pt-3">
                  <span className="text-xs text-slate-400">
                    Inventory power
                  </span>

                  <span className="text-lg font-bold tabular-nums text-sky-400">
                    {formatNumber(member.power)}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          {/* Tablets and desktops: table */}
          <div className="mt-3 hidden overflow-x-auto rounded-xl border border-white/10 bg-[#111827] md:block">
            <table className="w-full text-left">
              <thead className="bg-sky-500/10 text-sm text-sky-400">
                <tr>
                  <th scope="col" className="px-6 py-4 font-semibold">
                    #
                  </th>
                  <th scope="col" className="px-6 py-4 font-semibold">
                    Player
                  </th>
                  <th scope="col" className="px-6 py-4 font-semibold">
                    Player ID
                  </th>
                  <th scope="col" className="px-6 py-4 text-right font-semibold">
                    Inventory power
                  </th>
                  <th scope="col" className="px-6 py-4 font-semibold">
                    Role
                  </th>
                </tr>
              </thead>

              <tbody>
                {visible.map((member, index) => (
                  <tr
                    key={member.id}
                    className="border-t border-white/10 transition hover:bg-white/[0.03]"
                  >
                    <td className="px-6 py-4 tabular-nums text-slate-400">
                      {index + 1}
                    </td>

                    <td className="px-6 py-4 font-semibold text-white">
                      {member.name}
                    </td>

                    <td className="px-4 py-4">
                      <CopyId id={member.id} />
                    </td>

                    <td className="px-6 py-4 text-right font-semibold tabular-nums text-sky-400">
                      {formatNumber(member.power)}
                    </td>

                    <td className="px-6 py-4">
                      <RoleBadge role={member.role} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

function Clan() {
  const [selectedClan, setSelectedClan] = useState(null);

  const clans = clansData;

  const handleSelectClan = (clan) => {
    scrollTop();
    setSelectedClan(clan);
  };

  const handleBack = () => {
    scrollTop();
    setSelectedClan(null);
  };

  return (
    <section className="min-h-screen bg-[#080b12] px-4 pb-20 pt-28 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {!selectedClan ? (
          <>
            <h1 className="text-center font-orbitron text-3xl font-bold text-white sm:text-5xl">
              Our clans
            </h1>

            <p className="mx-auto mb-8 mt-3 max-w-md text-center text-sm text-slate-400 sm:mb-12 sm:text-base">
              Choose a clan to see its members and their power.
            </p>

            {clans.length === 0 ? (
              <p className="rounded-lg border border-white/10 p-8 text-center text-slate-300 sm:p-10">
                No clan information has been published yet.
              </p>
            ) : (
              <div className="grid gap-5 sm:gap-8 md:grid-cols-2">
                {clans.map((clan) => (
                  <motion.button
                    type="button"
                    key={clan.id || clan.name}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSelectClan(clan)}
                    className={`group overflow-hidden rounded-xl border border-white/10 bg-[#111827] text-left transition duration-200 hover:border-sky-400 hover:shadow-[0_0_40px_rgba(96,165,250,.2)] md:hover:-translate-y-1 ${focusRing}`}
                  >
                    {/* Image */}
                    <div className="flex h-56 items-center justify-center bg-gradient-to-b from-slate-800 via-slate-900 to-[#080b12] p-5 sm:h-72 sm:p-6">
                      <img
                        src={clan.image}
                        alt={`${clan.name} clan emblem`}
                        loading="lazy"
                        decoding="async"
                        className="max-h-full w-auto max-w-full rounded-lg object-contain transition duration-300 md:group-hover:scale-105"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex items-center justify-between gap-3 border-t border-white/10 p-4 sm:p-5">
                      <div className="min-w-0">
                        <h2 className="truncate font-orbitron text-xl font-bold text-white sm:text-2xl">
                          {clan.name}
                        </h2>

                        <p className="mt-1 text-sm text-sky-400">
                          {clan.members.length} members
                        </p>
                      </div>

                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-slate-300 transition group-hover:border-sky-400 group-hover:text-sky-300"
                      >
                        <ChevronRight size={20} />
                      </span>
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </>
        ) : (
          <ClanDetails clan={selectedClan} onBack={handleBack} />
        )}
      </div>
    </section>
  );
}

export default Clan;