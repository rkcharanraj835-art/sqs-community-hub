import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, Search, ShieldCheck, X } from "lucide-react";
import { Link } from "react-router-dom";

import {
  dataCoverage,
  gameModes,
  gameSystems,
  mechDetailsByName,
  mechs,
  officialRules,
  officialUpdates,
  pilots,
  progressionRules,
  weapons,
} from "../../data/gameCatalog";
import localMechAssets from "../../data/allMechs";

const updates = officialUpdates.map((item, index) => ({
  ...item,
  id: item.id || `update-${index}`,
  name: item.headline || item.name,
  date: item.date || item.publicationDate,
  kind: "Official update",
  category: "News",
  verificationStatus: item.verificationStatus || "UNVERIFIED",
  sourceType: item.sourceType || "Official Plarium announcement",
  lastVerified: item.lastVerified || "2026-12-10",
  gameVersion: item.gameVersion || null,
}));
const allCatalogEntries = [...mechs, ...weapons, ...pilots, ...gameModes, ...gameSystems, ...updates];
const allGear = [...mechs, ...weapons];
const localImages = new Map(localMechAssets.map((item) => [item.name.trim().toLowerCase(), item.image]));
const rarityOrder = ["Common", "Uncommon", "Rare", "Epic", "Legendary"];
const KINDS = ["All entries", "Mechs", "Weapons", "Pilots", "Modes", "News"];
const PAGE_SIZE = 24;
const UPDATES_PREVIEW = 4;

const inputClass =
  "min-h-12 w-full border border-white/10 bg-[#111827] text-sm text-white focus:border-sky-300/60 focus:outline-none";

function readRecentSearches() {
  try {
    const saved = JSON.parse(window.localStorage.getItem("sqs-intel-searches") || "[]");
    return Array.isArray(saved) ? saved.filter((item) => typeof item === "string").slice(0, 5) : [];
  } catch {
    return [];
  }
}

function VerificationBadge({ status }) {
  const verified = status === "VERIFIED" || status === "VERIFIED_OFFICIAL";
  const communityVerified = status === "VERIFIED_COMMUNITY";
  const partial = status === "PARTIALLY_VERIFIED";
  const label = verified ? "Officially verified" : communityVerified ? "Community verified" : partial ? "Partially verified" : status === "OUTDATED" ? "Outdated" : status === "MISSING" ? "Missing data" : status === "UNVERIFIED" ? "Unverified" : "Community reported";
  return (
    <span className={`inline-flex items-center gap-1.5 border px-2 py-1 text-[0.62rem] font-semibold uppercase tracking-wider ${verified || communityVerified ? "border-sky-300/30 bg-sky-300/10 text-sky-200" : partial ? "border-amber-300/25 bg-amber-300/10 text-amber-100" : "border-violet-300/25 bg-violet-300/10 text-violet-200"}`}>
      {verified && <ShieldCheck aria-hidden="true" size={12} />}
      {label}
    </span>
  );
}

/* Shared definition list: label left, value right, wraps cleanly on narrow screens */
function FieldList({ fields, hideEmpty = false }) {
  const rows = hideEmpty ? fields.filter(([, value]) => value) : fields;
  return (
    <dl className="divide-y divide-white/10 border-y border-white/10">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
          <dt className="shrink-0 text-[#9ba9c0]">{label}</dt>
          <dd className="min-w-0 break-words text-right font-medium text-[#f2f5ff]">{value ?? "Not sourced yet"}</dd>
        </div>
      ))}
    </dl>
  );
}

function MechDetails({ gear }) {
  const stats =
  mechDetailsByName[gear.name]?.stats ||
  mechDetailsByName[gear.name.toLowerCase().replace(/[^a-z0-9]/g, "")]?.stats;
  return (
    <>
      {stats?.abilitySummary && <p className="mb-5 text-sm leading-6 text-[#c5d0e2]">{stats.abilitySummary}</p>}
      <FieldList fields={[
        ["Role", gear.role],
        ["Grade", gear.rarity],
        ["Energy capacity", stats?.energyCapacity ? `${stats.energyCapacity.min}–${stats.energyCapacity.max}` : null],
        ["Speed", stats?.speedKph ? `${stats.speedKph} km/h` : null],
        ["Health at R1 / L1", stats?.health?.rank1Level1?.toLocaleString()],
        ["Health at R6 / L7", stats?.health?.rank6Level7?.toLocaleString()],
        ["Ability", stats?.ability],
        ["Cooldown", stats?.cooldownSeconds ? `${stats.cooldownSeconds} seconds` : null],
        ["Duration", stats?.durationSeconds ? `${stats.durationSeconds} seconds` : null],
      ]} />
    </>
  );
}

function WeaponDetails({ gear }) {
  return (
    <FieldList fields={[
      ["Category", gear.category],
      ["Grade", gear.rarity],
      ["Known energy variant", gear.energyCost ? `${gear.energyCost} energy` : null],
      ["Damage per shot", null],
      ["Magazine / reload", null],
      ["Optimal / max range", null],
      ["Fire rate", null],
    ]} />
  );
}

function ReferenceDetails({ entry }) {
  return (
    <>
      {entry.summary && <p className="mb-5 text-sm leading-6 text-[#c5d0e2]">{entry.summary}</p>}
      {entry.objective && <p className="mb-5 text-sm leading-6 text-[#c5d0e2]">{entry.objective}</p>}
      <FieldList hideEmpty fields={[
        ["Type", entry.kind],
        ["Category", entry.category],
        ["Availability", entry.availability],
        ["Structure", entry.structure],
        ["Publication date", entry.date],
        ["Affected content", entry.affected?.join(", ")],
      ]} />
    </>
  );
}

/* Card: compact row on phones, tall tile from sm upward */
function EntryCard({ item, isSelected, isCompared, compareDisabled, onSelect, onCompare }) {
  const image = item.kind === "Mech" ? localImages.get(item.name.toLowerCase()) : null;
  const isWeapon = item.kind === "Weapon";
  return (
    <article className={`relative min-w-0 bg-[#111827] transition-colors hover:bg-[#172033] ${isSelected ? "ring-1 ring-inset ring-sky-300/60" : ""}`}>
      <button
        type="button"
        onClick={() => onSelect(item)}
        className="flex w-full min-w-0 items-center gap-3 p-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-300 sm:block sm:p-4"
      >
        <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-white/5 bg-[#0b1020] sm:h-32 sm:w-full">
          {image
            ? <img src={image} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain p-1.5 sm:p-2" />
            : <span aria-hidden="true" className="sqs-display text-xl text-white/20 sm:text-5xl">{item.name.slice(0, 2).toUpperCase()}</span>}
        </div>
        <div className={`min-w-0 flex-1 sm:mt-4 ${isWeapon ? "pr-20 sm:pr-0" : ""}`}>
          <p className="truncate text-[0.6rem] font-bold uppercase tracking-[0.16em] text-violet-200 sm:text-[0.62rem]">
            {item.kind}{item.rarity ? ` / ${item.rarity}` : ""}
          </p>
          <h2 className="mt-0.5 truncate text-base font-semibold text-[#f2f5ff] sm:mt-1 sm:text-lg">{item.name}</h2>
          <p className="mt-0.5 truncate text-xs text-[#9ba9c0] sm:mt-1">{item.role || item.category}</p>
        </div>
      </button>
      {isWeapon && (
        <label className="absolute right-3 top-1/2 flex min-h-9 -translate-y-1/2 cursor-pointer items-center gap-2 border border-white/10 bg-[#0b1020]/90 px-2.5 text-[0.65rem] text-[#9ba9c0] sm:top-3 sm:min-h-0 sm:translate-y-0 sm:py-1">
          <input
            type="checkbox"
            checked={isCompared}
            disabled={compareDisabled}
            onChange={() => onCompare(item)}
            aria-label={`Compare ${item.name}`}
            className="h-4 w-4 accent-sky-400"
          />
          Compare
        </label>
      )}
    </article>
  );
}

const compareRows = [
  ["Grade", (item) => item.rarity],
  ["Type", (item) => item.category],
  ["Known energy", (item) => (item.energyCost ? `${item.energyCost}` : "Not sourced")],
  ["Damage / shot", () => "Not sourced"],
  ["Magazine", () => "Not sourced"],
  ["Optimal range", () => "Not sourced"],
];

function Intel() {
  const [kind, setKind] = useState("All entries");
  const [query, setQuery] = useState("");
  const [rarity, setRarity] = useState("All grades");
  const [category, setCategory] = useState("All roles / types");
  const [sortBy, setSortBy] = useState("name");
  const [selected, setSelected] = useState(null);
  const [compared, setCompared] = useState([]);
  const [recent, setRecent] = useState(readRecentSearches);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showAllUpdates, setShowAllUpdates] = useState(false);

  const scopedGear = kind === "Mechs" ? mechs
    : kind === "Weapons" ? weapons
      : kind === "Pilots" ? pilots
        : kind === "Modes" ? gameModes
          : kind === "News" ? updates
            : kind === "All entries" ? allCatalogEntries : allGear;

  const availableCategories = useMemo(
    () => [...new Set(scopedGear.map((item) => item.role || item.category).filter(Boolean))].sort(),
    [scopedGear],
  );

  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = scopedGear.filter((item) => {
      const matchesQuery = !normalizedQuery || [item.name, item.rarity, item.role, item.category, mechDetailsByName[item.name]?.stats?.ability, item.summary, item.objective, ...(item.affected || [])]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedQuery));
      const matchesRarity = rarity === "All grades" || item.rarity === rarity;
      const itemCategory = item.role || item.category;
      const matchesCategory = category === "All roles / types" || itemCategory === category;
      return matchesQuery && matchesRarity && matchesCategory;
    });
    return filtered.sort((a, b) => sortBy === "grade"
      ? rarityOrder.indexOf(a.rarity) - rarityOrder.indexOf(b.rarity) || a.name.localeCompare(b.name)
      : sortBy === "category"
        ? (a.role || a.category || "").localeCompare(b.role || b.category || "") || a.name.localeCompare(b.name)
        : a.name.localeCompare(b.name));
  }, [category, query, rarity, scopedGear, sortBy]);

  // Start from the first page whenever the filters change
  useEffect(() => setVisibleCount(PAGE_SIZE), [kind, query, rarity, category, sortBy]);

  // Detail panel: Escape closes it; on phones/tablets it is a bottom sheet, so lock page scroll
  useEffect(() => {
    if (!selected) return undefined;
    const onKey = (event) => event.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    const isSheet = window.matchMedia("(max-width: 1279px)").matches;
    const previous = document.body.style.overflow;
    if (isSheet) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [selected]);

  function saveSearch(event) {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    const next = [value, ...recent.filter((item) => item.toLowerCase() !== value.toLowerCase())].slice(0, 5);
    setRecent(next);
    try {
      window.localStorage.setItem("sqs-intel-searches", JSON.stringify(next));
    } catch {
      // Search still works when browser storage is unavailable.
    }
  }

  function toggleCompare(item) {
    setCompared((current) => current.includes(item.id)
      ? current.filter((id) => id !== item.id)
      : current.length < 4 ? [...current, item.id] : current);
  }

  function chooseKind(value) {
    setKind(value);
    setCategory("All roles / types");
    setSelected(null);
  }

  const visibleResults = results.slice(0, visibleCount);
  const compareItems = compared.map((id) => weapons.find((item) => item.id === id)).filter(Boolean);
  const showCompare = kind === "All entries" || kind === "Weapons";
  const selectedSourceUrl = selected?.kind === "Mech"
    ? mechDetailsByName[selected.name]?.sourceUrl || selected.sourceUrl
    : selected?.sourceUrl;
  const shownUpdates = showAllUpdates ? officialUpdates : officialUpdates.slice(0, UPDATES_PREVIEW);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080b12] px-4 pb-24 pt-24 sm:px-8 sm:pt-32 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 border-b border-white/10 pb-6 sm:mb-10 sm:pb-8">
          <p className="sqs-eyebrow">SQS / Game intelligence</p>
          <h1 className="sqs-display mt-3 text-5xl leading-[0.9] text-[#f2f5ff] sm:text-7xl lg:text-8xl">Game index</h1>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-[#9ba9c0] sm:mt-5 sm:text-base sm:leading-7">
            Search the current Mech and Weapon catalogue, inspect what has a source, compare weapon records, and build a loadout with energy limits.
          </p>
          <p className="mt-3 max-w-3xl text-xs leading-5 text-[#8291aa] sm:mt-4">
            Fan-maintained reference. Listed names, grades, and roles are community-reported unless marked official. Missing numbers stay blank until sourced.
          </p>
        </header>

        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
          <section aria-label="Gear catalog" className="min-w-0">
            {/* Type tabs: swipe on phones, wrap on larger screens */}
            <div
              className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:mb-5 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
              role="group"
              aria-label="Gear type"
            >
              {KINDS.map((item) => (
                <button key={item} type="button" onClick={() => chooseKind(item)} aria-pressed={kind === item}
                  className={`min-h-10 shrink-0 whitespace-nowrap border px-4 text-sm font-semibold transition ${kind === item ? "border-sky-300/50 bg-sky-300/10 text-sky-100" : "border-white/10 text-[#9ba9c0] hover:border-white/25 hover:text-white"}`}>
                  {item}
                </button>
              ))}
            </div>

            <form onSubmit={saveSearch} className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-[1fr_160px_190px_auto]">
              <label className="relative col-span-2 block md:col-span-1">
                <span className="sr-only">Search Mechs, Weapons, abilities, or categories</span>
                <Search aria-hidden="true" size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sky-300" />
                <input
                  type="search"
                  enterKeyHint="search"
                  list="intel-suggestions"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search the gear index..."
                  className={`${inputClass} pl-11 pr-4 text-base placeholder:text-[#75839a] sm:text-sm`}
                />
                <datalist id="intel-suggestions">{allCatalogEntries.map((item) => <option key={item.id} value={item.name} />)}</datalist>
              </label>
              <label className="min-w-0">
                <span className="sr-only">Filter by grade</span>
                <select value={rarity} onChange={(event) => setRarity(event.target.value)} className={`${inputClass} px-3`}>
                  <option>All grades</option>{rarityOrder.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label className="min-w-0">
                <span className="sr-only">Filter by role or weapon type</span>
                <select value={category} onChange={(event) => setCategory(event.target.value)} className={`${inputClass} px-3`}>
                  <option>All roles / types</option>{availableCategories.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <button type="submit" className="col-span-2 min-h-12 bg-sky-300 px-5 text-sm font-bold text-[#080b12] transition hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200 md:col-span-1">
                Save search
              </button>
            </form>

            {recent.length > 0 && (
              <div className="-mx-4 mt-4 flex items-center gap-2 overflow-x-auto px-4 text-xs text-[#9ba9c0] [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
                <span className="mr-1 shrink-0">Recent</span>
                {recent.map((item) => (
                  <button key={item} type="button" onClick={() => setQuery(item)} className="min-h-8 shrink-0 whitespace-nowrap border border-white/10 px-2.5 hover:border-violet-300/40 hover:text-violet-200">
                    {item}
                  </button>
                ))}
              </div>
            )}

            <div className="mb-3 mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-[#9ba9c0] sm:mt-7">
              <p aria-live="polite">{results.length} matching records</p>
              <label className="flex items-center gap-2">Sort by
                <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="min-h-9 border border-white/10 bg-[#111827] px-2 text-[#dbe5fa] focus:border-sky-300/60 focus:outline-none">
                  <option value="name">Name</option><option value="grade">Grade</option><option value="category">Role / type</option>
                </select>
              </label>
              {showCompare && <p className="hidden sm:block">Compare up to four weapons</p>}
            </div>

            <div className="grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
              {visibleResults.map((item) => (
                <EntryCard
                  key={item.id}
                  item={item}
                  isSelected={selected?.id === item.id}
                  isCompared={compared.includes(item.id)}
                  compareDisabled={!compared.includes(item.id) && compared.length >= 4}
                  onSelect={setSelected}
                  onCompare={toggleCompare}
                />
              ))}
              {results.length === 0 && (
                <p className="col-span-full bg-[#111827] px-6 py-16 text-center text-sm text-[#9ba9c0]">No matching records. Try a different name, grade, or category.</p>
              )}
            </div>

            {results.length > visibleCount && (
              <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
                <p className="text-xs text-[#9ba9c0]">Showing {visibleResults.length} of {results.length}</p>
                <div className="flex w-full gap-2 sm:w-auto">
                  <button type="button" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)} className="min-h-11 flex-1 border border-sky-300/40 px-5 text-sm font-semibold text-sky-100 hover:bg-sky-300/10 sm:flex-none">
                    Show {Math.min(PAGE_SIZE, results.length - visibleCount)} more
                  </button>
                  <button type="button" onClick={() => setVisibleCount(results.length)} className="min-h-11 flex-1 border border-white/10 px-5 text-sm text-[#9ba9c0] hover:text-white sm:flex-none">
                    Show all
                  </button>
                </div>
              </div>
            )}

            {showCompare && (
              <section id="weapon-compare" className="mt-10 scroll-mt-24 border border-white/10 bg-[#0c1220] p-4 sm:p-7" aria-labelledby="compare-heading">
                <div className="mb-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="sqs-eyebrow">Lab / 01</p>
                    <h2 id="compare-heading" className="sqs-display mt-2 text-3xl text-[#f2f5ff] sm:text-4xl">Weapon compare</h2>
                  </div>
                  {compareItems.length > 0 && (
                    <button type="button" onClick={() => setCompared([])} className="min-h-9 text-xs text-[#9ba9c0] underline underline-offset-4 hover:text-white">Clear selection</button>
                  )}
                </div>
                {compareItems.length === 0 ? (
                  <p className="text-sm text-[#9ba9c0]">Select up to four weapons above. The comparison only reports sourced fields.</p>
                ) : (
                  <>
                    {/* Phones: one card per weapon */}
                    <div className="grid gap-3 sm:grid-cols-2 md:hidden">
                      {compareItems.map((item) => (
                        <div key={item.id} className="border border-white/10 bg-[#111827] p-4">
                          <div className="mb-3 flex items-start justify-between gap-3">
                            <h3 className="min-w-0 break-words font-semibold text-[#f2f5ff]">{item.name}</h3>
                            <button type="button" onClick={() => toggleCompare(item)} aria-label={`Remove ${item.name} from comparison`} className="-m-1 shrink-0 p-1 text-[#9ba9c0] hover:text-white">
                              <X aria-hidden="true" size={16} />
                            </button>
                          </div>
                          <FieldList fields={compareRows.map(([label, value]) => [label, value(item)])} />
                        </div>
                      ))}
                    </div>
                    {/* Tablets and desktop: side-by-side table */}
                    <div className="hidden overflow-x-auto md:block">
                      <table className="w-full border-collapse text-left text-sm">
                        <caption className="sr-only">Side-by-side comparison of selected Mech Arena weapons</caption>
                        <thead>
                          <tr>
                            <th scope="col" className="sticky left-0 border-b border-white/10 bg-[#0c1220] p-3 text-xs uppercase tracking-wider text-[#9ba9c0]">Property</th>
                            {compareItems.map((item) => <th scope="col" key={item.id} className="border-b border-white/10 p-3 text-[#f2f5ff]">{item.name}</th>)}
                          </tr>
                        </thead>
                        <tbody>
                          {compareRows.map(([label, value]) => (
                            <tr key={label}>
                              <th scope="row" className="sticky left-0 whitespace-nowrap border-b border-white/5 bg-[#0c1220] p-3 font-medium text-[#9ba9c0]">{label}</th>
                              {compareItems.map((item) => <td key={item.id} className="border-b border-white/5 p-3 text-[#dbe5fa]">{value(item)}</td>)}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </section>
            )}
          </section>

          {/* Backdrop for the mobile bottom sheet */}
          {selected && (
            <button type="button" aria-label="Close details" onClick={() => setSelected(null)} className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] xl:hidden" />
          )}

          {/* Details: bottom sheet below xl, sticky sidebar on xl+ */}
          <aside
            aria-label="Entry details"
            className={`${selected ? "fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-2xl border-t" : "hidden"} border-white/10 bg-[#111827] p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] xl:sticky xl:inset-auto xl:top-24 xl:z-auto xl:block xl:h-fit xl:max-h-[calc(100vh-7rem)] xl:rounded-none xl:border xl:pb-5`}
          >
            {selected ? (
              <>
                <div aria-hidden="true" className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 xl:hidden" />
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="sqs-eyebrow">{selected.kind} file</p>
                    <h2 className="sqs-display mt-2 break-words text-3xl leading-none text-white sm:text-4xl">{selected.name}</h2>
                  </div>
                  <button type="button" onClick={() => setSelected(null)} aria-label="Close gear details" className="flex min-h-10 shrink-0 items-center gap-1 border border-white/10 px-3 text-sm text-[#9ba9c0] hover:text-white">
                    <X aria-hidden="true" size={14} /> Close
                  </button>
                </div>
                <div className="mt-4"><VerificationBadge status={selected.verificationStatus} /></div>
                <div className="mt-5">
                  {selected.kind === "Mech" ? <MechDetails gear={selected} /> : selected.kind === "Weapon" ? <WeaponDetails gear={selected} /> : <ReferenceDetails entry={selected} />}
                </div>
                <div className="mt-5 break-words border-l-2 border-violet-400 pl-3 text-xs leading-5 text-[#9ba9c0]">
                  Source type: {selected.sourceType}<br />Last checked: {selected.lastVerified}<br />Game version: {selected.gameVersion || "Not recorded"}
                  {selected.verifiedFields?.length > 0 && <><br />Officially confirmed fields: {selected.verifiedFields.join(", ")}</>}
                </div>
                {selectedSourceUrl ? (
                  <a href={selectedSourceUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-sky-200 hover:text-white">
                    Open source <ArrowUpRight aria-hidden="true" size={15} />
                  </a>
                ) : (
                  <p className="mt-5 text-xs text-[#8291aa]">No source link recorded yet.</p>
                )}
              </>
            ) : (
              <div>
                <BookOpen aria-hidden="true" className="text-violet-300" />
                <h2 className="sqs-display mt-4 text-3xl text-white">Select a file</h2>
                <p className="mt-3 text-sm leading-6 text-[#9ba9c0]">Open an entry to see sourced details, data gaps, and where each record came from.</p>
              </div>
            )}
          </aside>
        </div>

        <section className="mt-12 grid gap-6 border-t border-white/10 pt-7 sm:grid-cols-2 lg:grid-cols-3" aria-label="Verified game rules">
          <div>
            <p className="sqs-eyebrow">Official rules</p>
            <p className="mt-2 text-sm leading-6 text-[#c5d0e2]">Up to {officialRules.maxWeaponSlots} weapons can be equipped. Total weapon energy must fit the Mech’s capacity.</p>
          </div>
          <div>
            <p className="sqs-eyebrow">Database coverage</p>
            <p className="mt-2 text-sm leading-6 text-[#c5d0e2]">{dataCoverage.mechs.listed} Mech records, {dataCoverage.weapons.listed} Weapon records. {dataCoverage.weapons.caveat}</p>
          </div>
          <div className="sm:col-span-2 lg:col-span-1">
            <p className="sqs-eyebrow">Next tools</p>
            <p className="mt-2 text-sm leading-6 text-[#c5d0e2]">Open the planner to check loadout energy. Resource-cost calculations are withheld until verified tables are available.</p>
            <Link to="/planner" className="mt-3 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-sky-200 hover:text-white">Open loadout planner <ArrowUpRight aria-hidden="true" size={15} /></Link>
          </div>
        </section>

        <section className="mt-12 grid gap-4 border-t border-white/10 pt-8 sm:gap-6 lg:grid-cols-2" aria-label="Progression, official updates, and data coverage">
          <div className="border border-white/10 bg-[#0c1220] p-4 sm:p-7">
            <p className="sqs-eyebrow">Progression / verified rules</p>
            <h2 className="sqs-display mt-2 text-3xl text-white sm:text-4xl">Rank &amp; level system</h2>
            <p className="mt-3 text-sm leading-6 text-[#c5d0e2]">Community catalogs list {progressionRules.ranks} ranks with {progressionRules.levelsPerRank} levels per rank. Plarium confirms Credits and Blueprints upgrade Mech and Weapon levels and A-Coins upgrade their ranks. Item transition costs are still being collected.</p>
            <a href={progressionRules.gearHubSourceUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-10 items-center text-sm font-semibold text-sky-200 underline underline-offset-4">Gear Hub source</a>
          </div>
          <div className="border border-white/10 bg-[#0c1220] p-4 sm:p-7">
            <p className="sqs-eyebrow">Official sources / update tracker</p>
            <h2 className="sqs-display mt-2 text-3xl text-white sm:text-4xl">Recent notes</h2>
            <div className="mt-4 space-y-4">
              {shownUpdates.map((item) => (
                <article key={item.headline} className="border-t border-white/10 pt-4">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                    <h3 className="min-w-0 break-words font-semibold text-white">{item.headline}</h3>
                    <time dateTime={item.date} className="shrink-0 text-xs text-[#9ba9c0]">{item.date}</time>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[#9ba9c0]">{item.summary}</p>
                  {item.sourceUrl && (
                    <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-8 items-center text-xs font-semibold text-sky-200 underline underline-offset-4">Official announcement</a>
                  )}
                </article>
              ))}
            </div>
            {officialUpdates.length > UPDATES_PREVIEW && (
              <button type="button" onClick={() => setShowAllUpdates((value) => !value)} className="mt-5 min-h-11 w-full border border-white/10 text-sm text-[#c5d0e2] hover:border-white/25 hover:text-white sm:w-auto sm:px-5">
                {showAllUpdates ? "Show fewer notes" : `Show all ${officialUpdates.length} notes`}
              </button>
            )}
          </div>
        </section>

        <section className="mt-8 border border-violet-300/15 bg-violet-300/[0.035] p-4 sm:p-7" aria-labelledby="coverage-heading">
          <p className="sqs-eyebrow">Research log / coverage limits</p>
          <h2 id="coverage-heading" className="sqs-display mt-2 text-3xl text-white sm:text-4xl">What is and isn’t catalogued</h2>
          <div className="mt-4 grid gap-4 text-sm leading-6 text-[#c5d0e2] sm:grid-cols-2 lg:grid-cols-4">
            <p><strong className="text-white">Mechs</strong><br />{dataCoverage.mechs.caveat}</p>
            <p><strong className="text-white">Weapons</strong><br />{dataCoverage.weapons.caveat}</p>
            <p><strong className="text-white">Pilots</strong><br />{dataCoverage.pilots.listed} roster entries ({dataCoverage.pilots.officialNames} with current official confirmation). {dataCoverage.pilots.caveat}</p>
            <p><strong className="text-white">Implants &amp; maps</strong><br />{dataCoverage.implants.caveat} {dataCoverage.maps.caveat}</p>
          </div>
          <p className="mt-5 text-xs leading-5 text-[#8291aa]">Mech Arena and its trademarks belong to Plarium. SQS Community Hub is an independent fan project and is not affiliated with, endorsed by, or sponsored by Plarium.</p>
        </section>
      </div>

      {/* Phone shortcut to the comparison once weapons are picked */}
      {showCompare && compareItems.length > 0 && !selected && (
        <a
          href="#weapon-compare"
          className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] right-4 z-30 inline-flex min-h-12 items-center gap-2 bg-sky-300 px-5 text-sm font-bold text-[#080b12] shadow-lg shadow-black/40 md:hidden"
        >
          Compare ({compareItems.length})
        </a>
      )}
    </main>
  );
}

export default Intel;