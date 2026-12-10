import { useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, Search, ShieldCheck } from "lucide-react";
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
import localMechAssets from "../../data/mechs";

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

function MechDetails({ gear }) {
  const details = mechDetailsByName[gear.name];
  const stats = details?.stats;
  const fields = [
    ["Role", gear.role],
    ["Grade", gear.rarity],
    ["Energy capacity", stats?.energyCapacity ? `${stats.energyCapacity.min}–${stats.energyCapacity.max}` : null],
    ["Speed", stats?.speedKph ? `${stats.speedKph} km/h` : null],
    ["Health at R1 / L1", stats?.health?.rank1Level1?.toLocaleString()],
    ["Health at R6 / L7", stats?.health?.rank6Level7?.toLocaleString()],
    ["Ability", stats?.ability],
    ["Cooldown", stats?.cooldownSeconds ? `${stats.cooldownSeconds} seconds` : null],
    ["Duration", stats?.durationSeconds ? `${stats.durationSeconds} seconds` : null],
  ];
  return (
    <>
      {stats?.abilitySummary && <p className="mb-5 text-sm leading-6 text-[#c5d0e2]">{stats.abilitySummary}</p>}
      <dl className="divide-y divide-white/10 border-y border-white/10">
        {fields.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-2.5 text-sm">
            <dt className="text-[#9ba9c0]">{label}</dt>
            <dd className="text-right font-medium text-[#f2f5ff]">{value ?? "Not sourced yet"}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function WeaponDetails({ gear }) {
  const fields = [
    ["Category", gear.category],
    ["Grade", gear.rarity],
    ["Known energy variant", gear.energyCost ? `${gear.energyCost} energy` : null],
    ["Damage per shot", null],
    ["Magazine / reload", null],
    ["Optimal / max range", null],
    ["Fire rate", null],
  ];
  return (
    <dl className="divide-y divide-white/10 border-y border-white/10">
      {fields.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-3 py-2.5 text-sm">
          <dt className="text-[#9ba9c0]">{label}</dt>
          <dd className="text-right font-medium text-[#f2f5ff]">{value ?? "Not sourced yet"}</dd>
        </div>
      ))}
    </dl>
  );
}

function ReferenceDetails({ entry }) {
  const fields = [
    ["Type", entry.kind],
    ["Category", entry.category],
    ["Availability", entry.availability],
    ["Structure", entry.structure],
    ["Publication date", entry.date],
    ["Affected content", entry.affected?.join(", ")],
  ];
  return (
    <>
      {entry.summary && <p className="mb-5 text-sm leading-6 text-[#c5d0e2]">{entry.summary}</p>}
      {entry.objective && <p className="mb-5 text-sm leading-6 text-[#c5d0e2]">{entry.objective}</p>}
      <dl className="divide-y divide-white/10 border-y border-white/10">
        {fields.filter(([, value]) => value).map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-2.5 text-sm">
            <dt className="text-[#9ba9c0]">{label}</dt>
            <dd className="text-right font-medium text-[#f2f5ff]">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function Intel() {
  const [kind, setKind] = useState("All entries");
  const [query, setQuery] = useState("");
  const [rarity, setRarity] = useState("All grades");
  const [category, setCategory] = useState("All roles / types");
  const [sortBy, setSortBy] = useState("name");
  const [selected, setSelected] = useState(null);
  const [compared, setCompared] = useState([]);
  const [recent, setRecent] = useState(readRecentSearches);

  const scopedGear = kind === "Mechs" ? mechs
    : kind === "Weapons" ? weapons
      : kind === "Pilots" ? pilots
        : kind === "Modes" ? gameModes
          : kind === "News" ? updates
            : kind === "All entries" ? allCatalogEntries : allGear;
  const availableCategories = [...new Set(scopedGear.map((item) => item.role || item.category).filter(Boolean))].sort();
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

  const compareItems = compared.map((id) => weapons.find((item) => item.id === id)).filter(Boolean);
  const selectedSourceUrl = selected?.kind === "Mech"
    ? mechDetailsByName[selected.name]?.sourceUrl || selected.sourceUrl
    : selected?.sourceUrl;

  return (
    <main className="min-h-screen bg-[#080b12] px-5 pb-20 pt-32 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 border-b border-white/10 pb-8">
          <p className="sqs-eyebrow">SQS / Game intelligence</p>
          <h1 className="sqs-display mt-3 text-6xl leading-[0.9] text-[#f2f5ff] sm:text-8xl">Game index</h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-[#9ba9c0]">
            Search the current Mech and Weapon catalogue, inspect what has a source, compare weapon records, and build a loadout with energy limits.
          </p>
          <p className="mt-4 text-xs leading-5 text-[#8291aa]">
            Fan-maintained reference. Listed names, grades, and roles are community-reported unless marked official. Missing numbers stay blank until sourced.
          </p>
        </div>

        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
          <section aria-label="Gear catalog">
            <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Gear type">
              {["All entries", "Mechs", "Weapons", "Pilots", "Modes", "News"].map((item) => (
                <button key={item} type="button" onClick={() => chooseKind(item)} aria-pressed={kind === item}
                  className={`min-h-10 border px-4 text-sm font-semibold transition ${kind === item ? "border-sky-300/50 bg-sky-300/10 text-sky-100" : "border-white/10 text-[#9ba9c0] hover:border-white/25 hover:text-white"}`}>
                  {item}
                </button>
              ))}
            </div>

            <form onSubmit={saveSearch} className="grid gap-3 md:grid-cols-[1fr_175px_195px_auto]">
              <label className="relative block">
                <span className="sr-only">Search Mechs, Weapons, abilities, or categories</span>
                <Search aria-hidden="true" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-sky-300" />
                <input list="intel-suggestions" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the gear index..."
                  className="min-h-12 w-full border border-white/10 bg-[#111827] pl-11 pr-4 text-sm text-white placeholder:text-[#75839a] focus:border-sky-300/60 focus:outline-none" />
                <datalist id="intel-suggestions">{allCatalogEntries.map((item) => <option key={item.id} value={item.name} />)}</datalist>
              </label>
              <label>
                <span className="sr-only">Filter by grade</span>
                <select value={rarity} onChange={(event) => setRarity(event.target.value)} className="min-h-12 w-full border border-white/10 bg-[#111827] px-3 text-sm text-white focus:border-sky-300/60 focus:outline-none">
                  <option>All grades</option>{rarityOrder.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label>
                <span className="sr-only">Filter by role or weapon type</span>
                <select value={category} onChange={(event) => setCategory(event.target.value)} className="min-h-12 w-full border border-white/10 bg-[#111827] px-3 text-sm text-white focus:border-sky-300/60 focus:outline-none">
                  <option>All roles / types</option>{availableCategories.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <button type="submit" className="min-h-12 bg-sky-300 px-5 text-sm font-bold text-[#080b12] transition hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200">Save search</button>
            </form>

            {recent.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#9ba9c0]">
                <span className="mr-1">Recent searches</span>
                {recent.map((item) => <button key={item} type="button" onClick={() => setQuery(item)} className="border border-white/10 px-2.5 py-1.5 hover:border-violet-300/40 hover:text-violet-200">{item}</button>)}
              </div>
            )}

            <div className="mb-3 mt-7 flex flex-wrap items-center justify-between gap-3 text-xs text-[#9ba9c0]">
              <p>{results.length} matching records</p>
              <label className="flex items-center gap-2">Sort by
                <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="min-h-9 border border-white/10 bg-[#111827] px-2 text-[#dbe5fa] focus:border-sky-300/60 focus:outline-none">
                  <option value="name">Name</option><option value="grade">Grade</option><option value="category">Role / type</option>
                </select>
              </label>
              <p>Compare up to four weapons</p>
            </div>

            <div className="grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((item) => {
                const image = item.kind === "Mech" ? localImages.get(item.name.toLowerCase()) : null;
                const isSelected = selected?.id === item.id;
                return (
                  <article key={item.id} className={`relative min-w-0 bg-[#111827] p-4 transition-colors hover:bg-[#172033] ${isSelected ? "ring-1 ring-inset ring-sky-300/60" : ""}`}>
                    {item.kind === "Weapon" && (
                      <label className="absolute right-3 top-3 flex items-center gap-2 text-[0.65rem] text-[#9ba9c0]">
                        <input type="checkbox" checked={compared.includes(item.id)} disabled={!compared.includes(item.id) && compared.length >= 4} onChange={() => toggleCompare(item)} aria-label={`Compare ${item.name}`} className="accent-sky-400" />
                        Compare
                      </label>
                    )}
                    <button type="button" onClick={() => setSelected(item)} className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300">
                      <div className="flex h-32 items-center justify-center border border-white/5 bg-[#0b1020]">
                        {image ? <img src={image} alt="" loading="lazy" className="h-full w-full object-contain p-2" /> : <span aria-hidden="true" className="sqs-display text-5xl text-white/20">{item.name.slice(0, 2).toUpperCase()}</span>}
                      </div>
                      <p className="mt-4 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-violet-200">{item.kind}{item.rarity ? ` / ${item.rarity}` : ""}</p>
                      <h2 className="mt-1 text-lg font-semibold text-[#f2f5ff]">{item.name}</h2>
                      <p className="mt-1 text-xs text-[#9ba9c0]">{item.role || item.category}</p>
                    </button>
                  </article>
                );
              })}
              {results.length === 0 && <p className="col-span-full bg-[#111827] px-6 py-16 text-center text-sm text-[#9ba9c0]">No matching records. Try a different name, grade, or category.</p>}
            </div>

            {(kind === "All entries" || kind === "Weapons") && (
              <section className="mt-10 border border-white/10 bg-[#0c1220] p-5 sm:p-7" aria-labelledby="compare-heading">
                <div className="mb-5 flex items-end justify-between gap-3">
                  <div><p className="sqs-eyebrow">Lab / 01</p><h2 id="compare-heading" className="sqs-display mt-2 text-4xl text-[#f2f5ff]">Weapon compare</h2></div>
                  {compareItems.length > 0 && <button type="button" onClick={() => setCompared([])} className="text-xs text-[#9ba9c0] underline underline-offset-4 hover:text-white">Clear selection</button>}
                </div>
                {compareItems.length === 0 ? <p className="text-sm text-[#9ba9c0]">Select up to four weapons above. The comparison only reports sourced fields.</p> : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                      <caption className="sr-only">Side-by-side comparison of selected Mech Arena weapons</caption>
                      <thead><tr><th scope="col" className="border-b border-white/10 p-3 text-xs uppercase tracking-wider text-[#9ba9c0]">Property</th>{compareItems.map((item) => <th scope="col" key={item.id} className="border-b border-white/10 p-3 text-[#f2f5ff]">{item.name}</th>)}</tr></thead>
                      <tbody>{[["Grade", (item) => item.rarity], ["Type", (item) => item.category], ["Known energy", (item) => item.energyCost ? `${item.energyCost}` : "Not sourced"], ["Damage / shot", () => "Not sourced"], ["Magazine", () => "Not sourced"], ["Optimal range", () => "Not sourced"]].map(([label, value]) => <tr key={label}><th scope="row" className="border-b border-white/5 p-3 font-medium text-[#9ba9c0]">{label}</th>{compareItems.map((item) => <td key={item.id} className="border-b border-white/5 p-3 text-[#dbe5fa]">{value(item)}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </section>

          <aside className="h-fit border border-white/10 bg-[#111827] p-5 xl:sticky xl:top-24" aria-live="polite">
            {selected ? (
              <>
                <div className="flex items-start justify-between gap-3"><div><p className="sqs-eyebrow">{selected.kind} file</p><h2 className="sqs-display mt-2 text-4xl leading-none text-white">{selected.name}</h2></div><button type="button" onClick={() => setSelected(null)} aria-label="Close gear details" className="border border-white/10 px-2 py-1 text-sm text-[#9ba9c0] hover:text-white">Close</button></div>
                <div className="mt-4"><VerificationBadge status={selected.verificationStatus} /></div>
                <div className="mt-5">{selected.kind === "Mech" ? <MechDetails gear={selected} /> : selected.kind === "Weapon" ? <WeaponDetails gear={selected} /> : <ReferenceDetails entry={selected} />}</div>
                <div className="mt-5 border-l-2 border-violet-400 pl-3 text-xs leading-5 text-[#9ba9c0]">
                  Source type: {selected.sourceType}<br />Last checked: {selected.lastVerified}<br />Game version: {selected.gameVersion || "Not recorded"}
                  {selected.verifiedFields?.length > 0 && <><br />Officially confirmed fields: {selected.verifiedFields.join(", ")}</>}
                </div>
                <a href={selectedSourceUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-200 hover:text-white">Open source <ArrowUpRight aria-hidden="true" size={15} /></a>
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

        <section className="mt-12 grid gap-5 border-t border-white/10 pt-7 md:grid-cols-3" aria-label="Verified game rules">
          <div><p className="sqs-eyebrow">Official rules</p><p className="mt-2 text-sm text-[#c5d0e2]">Up to {officialRules.maxWeaponSlots} weapons can be equipped. Total weapon energy must fit the Mech’s capacity.</p></div>
          <div><p className="sqs-eyebrow">Database coverage</p><p className="mt-2 text-sm text-[#c5d0e2]">{dataCoverage.mechs.listed} Mech records · {dataCoverage.weapons.listed} Weapon records. {dataCoverage.weapons.caveat}</p></div>
          <div><p className="sqs-eyebrow">Next tools</p><p className="mt-2 text-sm text-[#c5d0e2]">Open the planner to check loadout energy. Resource-cost calculations are withheld until verified tables are available.</p><Link to="/planner" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-sky-200 hover:text-white">Open loadout planner <ArrowUpRight aria-hidden="true" size={15} /></Link></div>
        </section>

        <section className="mt-12 grid gap-6 border-t border-white/10 pt-8 lg:grid-cols-2" aria-label="Progression, official updates, and data coverage">
          <div className="border border-white/10 bg-[#0c1220] p-5 sm:p-7">
            <p className="sqs-eyebrow">Progression / verified rules</p>
            <h2 className="sqs-display mt-2 text-4xl text-white">Rank &amp; level system</h2>
            <p className="mt-3 text-sm leading-6 text-[#c5d0e2]">Community catalogs list {progressionRules.ranks} ranks with {progressionRules.levelsPerRank} levels per rank. Plarium confirms Credits and Blueprints upgrade Mech and Weapon levels and A-Coins upgrade their ranks. Item transition costs are still being collected.</p>
            <a href={progressionRules.gearHubSourceUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex text-sm font-semibold text-sky-200 underline underline-offset-4">Gear Hub source</a>
          </div>
          <div className="border border-white/10 bg-[#0c1220] p-5 sm:p-7">
            <p className="sqs-eyebrow">Official sources / update tracker</p>
            <h2 className="sqs-display mt-2 text-4xl text-white">Recent notes</h2>
            <div className="mt-4 space-y-4">
              {officialUpdates.map((item) => <article key={item.headline} className="border-t border-white/10 pt-4"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold text-white">{item.headline}</h3><time dateTime={item.date} className="text-xs text-[#9ba9c0]">{item.date}</time></div><p className="mt-2 text-sm leading-6 text-[#9ba9c0]">{item.summary}</p><a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex text-xs font-semibold text-sky-200 underline underline-offset-4">Official announcement</a></article>)}
            </div>
          </div>
        </section>

        <section className="mt-8 border border-violet-300/15 bg-violet-300/[0.035] p-5 sm:p-7" aria-labelledby="coverage-heading">
          <p className="sqs-eyebrow">Research log / coverage limits</p>
          <h2 id="coverage-heading" className="sqs-display mt-2 text-4xl text-white">What is and isn’t catalogued</h2>
          <div className="mt-4 grid gap-4 text-sm leading-6 text-[#c5d0e2] sm:grid-cols-2 lg:grid-cols-4">
            <p><strong className="text-white">Mechs</strong><br />{dataCoverage.mechs.caveat}</p>
            <p><strong className="text-white">Weapons</strong><br />{dataCoverage.weapons.caveat}</p>
            <p><strong className="text-white">Pilots</strong><br />{dataCoverage.pilots.listed} roster entries ({dataCoverage.pilots.officialNames} with current official confirmation). {dataCoverage.pilots.caveat}</p>
            <p><strong className="text-white">Implants &amp; maps</strong><br />{dataCoverage.implants.caveat} {dataCoverage.maps.caveat}</p>
          </div>
          <p className="mt-5 text-xs leading-5 text-[#8291aa]">Mech Arena and its trademarks belong to Plarium. SQS Community Hub is an independent fan project and is not affiliated with, endorsed by, or sponsored by Plarium.</p>
        </section>
      </div>
    </main>
  );
}

export default Intel;
