import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Search, X } from "lucide-react";
import { useGameCatalog } from "../../data/useGameCatalog";

import UpgradeCostCalculator from "../../components/calculators/UpgradeCostCalculator";
import { getUpgradeDataset } from "../../data/upgradeCosts";

import { mechs as mechImages } from "../../data/allMechs";

/* -------------------------------------------------------------------------- */
/*  Constants                                                                 */
/* -------------------------------------------------------------------------- */

const labels = {
  mech: "Mech",
  weapon: "Weapon",
  pilot: "Pilot",
  implant: "Implant",
  mod: "Mod",
};

const resourceLabels = {
  credits: "Credits",
  blueprints: "Blueprints",
  aCoins: "A-Coins",
  pilotMarks: "Pilot Marks",
  implantParts: "Implant Parts",
  basicModParts: "Basic Mod Parts",
  eliteModParts: "Elite Mod Parts",
};

const MAX_RANK = 6;
const MAX_LEVEL = 7;
const ENERGY_VARIANTS = [4, 6, 8, 10, 12, 16, 20];

const rarityStyles = {
  legendary: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  epic: "border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-300",
  rare: "border-sky-400/30 bg-sky-400/10 text-sky-300",
  uncommon: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  common: "border-slate-400/30 bg-slate-400/10 text-slate-300",
};

const fieldClass =
  "mt-1.5 h-12 w-full min-w-0 rounded-lg border border-white/10 bg-[#0b1019] px-3 text-base text-white outline-none transition focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/20";

const panelClass = "rounded-xl border border-white/10 bg-[#101725] p-4";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const formatNumber = (value) =>
  typeof value === "number" ? value.toLocaleString("en-US") : value;

const nodeKey = (node) => `${node?.rank ?? ""}:${node?.level ?? ""}`;

const rarityClass = (rarity) =>
  rarityStyles[String(rarity || "").toLowerCase()] ||
  "border-white/10 bg-white/5 text-slate-300";

// Breadth-first search through item-specific upgrade transitions
function findTransitionPath(rows, from, to) {
  const queue = [{ node: from, path: [] }];
  const visited = new Set([nodeKey(from)]);

  while (queue.length) {
    const current = queue.shift();

    if (nodeKey(current.node) === nodeKey(to)) {
      return current.path;
    }

    for (const row of rows) {
      if (nodeKey(row.from) !== nodeKey(current.node)) continue;

      const key = nodeKey(row.to);
      if (visited.has(key)) continue;

      visited.add(key);
      queue.push({ node: row.to, path: [...current.path, row] });
    }
  }

  return null;
}

/* -------------------------------------------------------------------------- */
/*  Small UI pieces                                                           */
/* -------------------------------------------------------------------------- */

function RarityBadge({ rarity }) {
  if (!rarity) return null;

  return (
    <span
      className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${rarityClass(
        rarity
      )}`}
    >
      {rarity}
    </span>
  );
}

function CategoryTabs({ type, onChange }) {
  return (
    <div
      role="tablist"
      aria-label="Calculator category"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {Object.entries(labels).map(([key, label]) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={type === key}
          onClick={() => onChange(key)}
          className={`h-11 shrink-0 rounded-full border px-5 text-sm font-semibold transition ${
            type === key
              ? "border-sky-400/50 bg-sky-400/15 text-sky-200"
              : "border-white/10 bg-[#101725] text-slate-300 hover:border-sky-300/30"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// Searchable item list. Shows the selected item once chosen.
function ItemPicker({ typeLabel, items, selected, onSelect, onClear, badge }) {
  const [query, setQuery] = useState("");
  const [rarity, setRarity] = useState("all");

  const rarities = useMemo(
    () => [...new Set(items.map((item) => item.rarity).filter(Boolean))],
    [items]
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();

    return items.filter((item) => {
      if (rarity !== "all" && item.rarity !== rarity) return false;
      if (!q) return true;
      return `${item.name} ${item.rarity || ""}`.toLowerCase().includes(q);
    });
  }, [items, query, rarity]);

  if (selected) {
    return (
      <div className={`${panelClass} flex items-center justify-between gap-3`}>
        <div className="min-w-0">
          <p className="text-xs text-slate-400">Selected {typeLabel.toLowerCase()}</p>
          <h2 className="mt-1 truncate text-lg font-bold">{selected.name}</h2>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <RarityBadge rarity={selected.rarity || "Unknown rarity"} />
            {badge}
          </div>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="h-11 shrink-0 rounded-lg border border-white/10 px-4 text-sm font-semibold text-slate-200 transition hover:border-sky-300/40 hover:text-white"
        >
          Change
        </button>
      </div>
    );
  }

  return (
    <div className={panelClass}>
      <label className="block text-xs text-slate-400" htmlFor="item-search">
        Find a {typeLabel.toLowerCase()}
      </label>

      <div className="relative mt-1.5">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
        />

        <input
          id="item-search"
          type="search"
          inputMode="search"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={`Search ${items.length} ${typeLabel.toLowerCase()}s by name or rarity`}
          className="h-12 w-full rounded-lg border border-white/10 bg-[#0b1019] pl-10 pr-11 text-base text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/20"
        />

        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setQuery("")}
            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {rarities.length > 1 && (
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {["all", ...rarities].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRarity(value)}
              className={`h-9 shrink-0 rounded-full border px-4 text-xs font-semibold transition ${
                rarity === value
                  ? "border-sky-400/50 bg-sky-400/15 text-sky-200"
                  : "border-white/10 text-slate-400 hover:border-sky-300/30"
              }`}
            >
              {value === "all" ? "All" : value}
            </button>
          ))}
        </div>
      )}

      <ul
        className="mt-3 max-h-80 divide-y divide-white/5 overflow-y-auto overscroll-contain rounded-lg border border-white/10 bg-[#0b1019]"
        aria-label={`${typeLabel} results`}
      >
        {results.length === 0 ? (
          <li className="p-5 text-center text-sm text-slate-400">
            No {typeLabel.toLowerCase()} matches “{query}”. Try a shorter name or clear the rarity filter.
          </li>
        ) : (
          results.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                className="flex min-h-12 w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm transition hover:bg-white/5 focus:bg-white/5 focus:outline-none"
              >
                <span className="min-w-0 truncate font-medium text-white">
                  {item.name}
                </span>
                <RarityBadge rarity={item.rarity} />
              </button>
            </li>
          ))
        )}
      </ul>

      <p className="mt-2 text-xs text-slate-500">
        {results.length} of {items.length} shown
      </p>
    </div>
  );
}

function RangeSelect({ label, value, onChange, max, isRank }) {
  return (
    <label className="block text-xs text-slate-400">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className={fieldClass}
      >
        {Array.from({ length: max }, (_, i) => i + 1).map((number) => (
          <option key={number} value={number}>
            {isRank ? `${number} ★` : `Level ${number}`}
          </option>
        ))}
      </select>
    </label>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main calculator page                                                      */
/* -------------------------------------------------------------------------- */

export default function UpgradeCalculator() {
  const { mechs, weapons, pilots, implants, mods, upgradeCosts } =
    useGameCatalog();

  const catalogs = {
    mech: mechs || [],
    weapon: weapons || [],
    pilot: pilots || [],
    implant: implants || [],
    mod: mods || [],
  };

  const { kind } = useParams();
  const navigate = useNavigate();

  const [itemId, setItemId] = useState("");
  const [startRank, setStartRank] = useState(1);
  const [startLevel, setStartLevel] = useState(1);
  const [targetRank, setTargetRank] = useState(MAX_RANK);
  const [targetLevel, setTargetLevel] = useState(MAX_LEVEL);
  const [energyCapacity, setEnergyCapacity] = useState("");

  const type = Object.hasOwn(catalogs, kind) ? kind : "mech";
  const available = catalogs[type];
  const selected = available.find((item) => item.id === itemId);

  // Get the selected mech's imported image
const selectedImage =
  type === "mech" && selected
    ? mechImages.find(
        (mech) =>
          mech.name.trim().toLowerCase() ===
          selected.name.trim().toLowerCase()
      )?.image
    : null;

  // Reset everything whenever the category changes (tabs, links or URL)
  useEffect(() => {
    setItemId("");
    setEnergyCapacity("");
    setStartRank(1);
    setStartLevel(1);
    setTargetRank(MAX_RANK);
    setTargetLevel(MAX_LEVEL);
  }, [type]);

  const hasSharedDataset = Boolean(
    selected && getUpgradeDataset(type, selected.rarity)
  );

  // Item-specific upgrade data
  const matching = useMemo(
    () =>
      (upgradeCosts?.transitions || []).filter(
        (row) =>
          row.entityType === type &&
          row.itemId === itemId &&
          (type !== "weapon" ||
            !row.energyCapacity ||
            Number(row.energyCapacity) === Number(energyCapacity))
      ),
    [upgradeCosts, type, itemId, energyCapacity]
  );

  const startIndex = (startRank - 1) * MAX_LEVEL + startLevel - 1;
  const targetIndex = (targetRank - 1) * MAX_LEVEL + targetLevel - 1;
  const invalidRange = targetIndex < startIndex;
  const samePosition = targetIndex === startIndex;

  const progression = useMemo(
    () =>
      findTransitionPath(
        matching,
        { rank: startRank, level: startLevel },
        { rank: targetRank, level: targetLevel }
      ),
    [matching, startRank, startLevel, targetRank, targetLevel]
  );

  const costs = progression?.map((row) => row.costs || {}) || [];

  const exactPath =
    Boolean(progression?.length) &&
    progression.every(
      (row) =>
        ["VERIFIED_OFFICIAL", "VERIFIED_COMMUNITY"].includes(row.status) &&
        row.sourceIds?.length
    );

  const resourceTotals = Object.fromEntries(
    Object.keys(resourceLabels).map((resource) => [
      resource,
      exactPath && costs.every((row) => Number.isFinite(row[resource]))
        ? costs.reduce((sum, row) => sum + row[resource], 0)
        : null,
    ])
  );

  const missing = (upgradeCosts?.missingProgressions || []).find(
    (row) =>
      row.entityType === type && (!row.itemId || row.itemId === itemId)
  );

  const sources = [
    ...new Set((progression || []).flatMap((row) => row.sourceIds || [])),
  ];

  const needsEnergy = selected && type === "weapon" && !hasSharedDataset;

  function setMaxTarget() {
    setTargetRank(MAX_RANK);
    setTargetLevel(MAX_LEVEL);
  }

  function resetRange() {
    setStartRank(1);
    setStartLevel(1);
    setMaxTarget();
  }

  function clearItem() {
    setItemId("");
    setEnergyCapacity("");
  }

  // Result banner state
  const status = invalidRange
    ? { tone: "red", title: "Invalid upgrade range" }
    : samePosition
    ? { tone: "slate", title: "No upgrade required" }
    : exactPath
    ? { tone: "emerald", title: "Verified upgrade path" }
    : { tone: "amber", title: "Exact cost data unavailable" };

  const toneClass = {
    red: "border-red-400/25 bg-red-400/[.05] text-red-200",
    slate: "border-white/10 bg-white/[.03] text-slate-200",
    emerald: "border-emerald-400/25 bg-emerald-400/[.05] text-emerald-200",
    amber: "border-amber-300/25 bg-amber-300/[.05] text-amber-100",
  }[status.tone];

  return (
    <main className="min-h-screen bg-[#080b12] pb-20 pt-24 text-white sm:pt-32">
      <div className="mx-auto max-w-4xl px-4 sm:px-8">
        {/* Header */}
        <Link
          to="/calculators"
          className="inline-flex h-10 items-center gap-1 text-sm text-sky-200 hover:text-sky-400"
        >
          <ChevronLeft className="h-4 w-4" />
          Calculators
        </Link>

        <h1 className="mt-4 text-3xl font-black sm:text-4xl">
          {labels[type]} upgrade calculator
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          Work out the Credits, A-Coins, Blueprints and other resources you
          need before you upgrade. Community-provided data is labelled
          separately from verified records.
        </p>

        {/* Category tabs */}
        <div className="mt-6">
          <CategoryTabs
            type={type}
            onChange={(key) => navigate(`/calculators/${key}`)}
          />
        </div>

        {/* Item search / selection */}
        <div className="mt-4">
          <ItemPicker
            key={type}
            typeLabel={labels[type]}
            items={available}
            selected={selected}
            onSelect={setItemId}
            onClear={clearItem}
            badge={
              hasSharedDataset && (
                <span className="rounded-md border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                  Upgrade data available
                </span>
              )
            }
          />
        </div>

        {/* Empty state */}

        {/* Shared rarity-based calculator */}
        {selected && hasSharedDataset && (
          <UpgradeCostCalculator
            key={`${type}-${selected.id}`}
            type={type}
            rarity={selected.rarity}
            itemName={selected.name}
            itemImage={selectedImage}
          />
        )}

        {/* Item-specific calculator */}
        {selected && !hasSharedDataset && (
          <>
            {/* Weapon energy variant */}
            {needsEnergy && (
              <div className={`${panelClass} mt-4`}>
                <p className="text-xs text-slate-400">Weapon energy variant</p>

                <div className="mt-2 flex flex-wrap gap-2">
                  {ENERGY_VARIANTS.map((energy) => (
                    <button
                      key={energy}
                      type="button"
                      aria-pressed={String(energyCapacity) === String(energy)}
                      onClick={() => setEnergyCapacity(String(energy))}
                      className={`h-11 min-w-[4.5rem] rounded-lg border px-3 text-sm font-semibold transition ${
                        String(energyCapacity) === String(energy)
                          ? "border-sky-400/50 bg-sky-400/15 text-sky-200"
                          : "border-white/10 text-slate-300 hover:border-sky-300/30"
                      }`}
                    >
                      {energy}
                    </button>
                  ))}
                </div>

                {!energyCapacity && (
                  <p className="mt-2 text-xs text-slate-500">
                    Pick the energy variant to match the right costs.
                  </p>
                )}
              </div>
            )}

            {/* Range selectors */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <fieldset className={panelClass}>
                <legend className="px-1 text-sm font-bold">Current</legend>

                <div className="mt-1 grid grid-cols-2 gap-3">
                  <RangeSelect
                    label="Rank"
                    value={startRank}
                    onChange={setStartRank}
                    max={MAX_RANK}
                    isRank
                  />
                  <RangeSelect
                    label="Level"
                    value={startLevel}
                    onChange={setStartLevel}
                    max={MAX_LEVEL}
                  />
                </div>
              </fieldset>

              <fieldset className={panelClass}>
                <legend className="px-1 text-sm font-bold">Target</legend>

                <div className="mt-1 grid grid-cols-2 gap-3">
                  <RangeSelect
                    label="Rank"
                    value={targetRank}
                    onChange={setTargetRank}
                    max={MAX_RANK}
                    isRank
                  />
                  <RangeSelect
                    label="Level"
                    value={targetLevel}
                    onChange={setTargetLevel}
                    max={MAX_LEVEL}
                  />
                </div>
              </fieldset>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={setMaxTarget}
                className="h-10 rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-300 transition hover:border-sky-300/40 hover:text-white"
              >
                Set target to max
              </button>
              <button
                type="button"
                onClick={resetRange}
                className="h-10 rounded-lg border border-white/10 px-4 text-xs font-semibold text-slate-300 transition hover:border-sky-300/40 hover:text-white"
              >
                Reset range
              </button>
            </div>

            {/* Results */}
            <section
              aria-live="polite"
              className={`mt-5 rounded-xl border p-4 sm:p-5 ${toneClass}`}
            >
              <h2 className="font-bold">{status.title}</h2>

              {invalidRange ? (
                <p className="mt-2 text-sm text-red-300">
                  The target must be at or above the current rank and level.
                </p>
              ) : samePosition ? (
                <p className="mt-2 text-sm text-slate-300">
                  Current and target are the same, so no resources are needed.
                </p>
              ) : progression?.length ? (
                <>
                  {/* Totals */}
                  <h3 className="mt-4 text-xs font-semibold text-slate-400">
                    Total {exactPath ? "(verified)" : "(incomplete)"}
                  </h3>

                  <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                    {Object.entries(resourceLabels).map(([resource, label]) => (
                      <div
                        key={resource}
                        className="rounded-lg border border-white/10 bg-[#0b1019] p-3"
                      >
                        <dt className="text-[11px] text-slate-400">{label}</dt>
                        <dd className="mt-1 text-base font-bold text-sky-100">
                          {formatNumber(resourceTotals[resource] ?? "Incomplete")}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {/* Steps: cards on mobile */}
                  <h3 className="mt-5 text-xs font-semibold text-slate-400">
                    Step by step
                  </h3>

                  <ol className="mt-2 space-y-2 md:hidden">
                    {progression.map((row, index) => (
                      <li
                        key={row.id || index}
                        className="rounded-lg border border-white/10 bg-[#0b1019] p-3"
                      >
                        <p className="text-sm font-bold text-white">
                          {row.from.rank}★ L{row.from.level} → {row.to.rank}★ L
                          {row.to.level}
                        </p>

                        <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                          {Object.entries(resourceLabels).map(
                            ([resource, label]) => (
                              <div
                                key={resource}
                                className="flex justify-between gap-2"
                              >
                                <dt className="text-slate-400">{label}</dt>
                                <dd className="font-semibold text-slate-100">
                                  {formatNumber(row.costs?.[resource] ?? "—")}
                                </dd>
                              </div>
                            )
                          )}
                        </dl>
                      </li>
                    ))}
                  </ol>

                  {/* Steps: table on larger screens */}
                  <div className="mt-2 hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-400">
                          <th className="p-2">From</th>
                          <th className="p-2">To</th>
                          {Object.values(resourceLabels).map((label) => (
                            <th key={label} className="p-2">
                              {label}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {progression.map((row, index) => (
                          <tr
                            key={row.id || index}
                            className="border-b border-white/5"
                          >
                            <td className="whitespace-nowrap p-2">
                              {row.from.rank}★ L{row.from.level}
                            </td>
                            <td className="whitespace-nowrap p-2">
                              {row.to.rank}★ L{row.to.level}
                            </td>
                            {Object.keys(resourceLabels).map((resource) => (
                              <td key={resource} className="p-2">
                                {formatNumber(row.costs?.[resource] ?? "—")}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="mt-4 text-xs leading-5 text-slate-400">
                    {exactPath
                      ? "Every step in this path is verified."
                      : "Some steps are unverified, so totals are not shown as exact."}
                  </p>

                  <p className="mt-1 break-words text-xs text-slate-500">
                    Sources: {sources.join(", ") || "None recorded"}
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    There is no complete cost data for{" "}
                    <strong>{selected.name}</strong> from {startRank}★ Level{" "}
                    {startLevel} to {targetRank}★ Level {targetLevel} yet.
                  </p>

                  <p className="mt-2 text-sm font-semibold text-amber-300">
                    Upgrade cost data coming soon.
                  </p>

                  {missing?.reason && (
                    <p className="mt-2 text-xs text-slate-500">
                      {missing.reason}
                    </p>
                  )}
                </>
              )}
            </section>
          </>
        )}

        {/* Other calculators */}
        <div className="mt-10 border-t border-white/10 pt-6">
          <h2 className="text-lg font-bold">Other calculators</h2>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Object.entries(labels)
              .filter(([key]) => key !== type)
              .map(([key, label]) => (
                <Link
                  key={key}
                  to={`/calculators/${key}`}
                  className="flex min-h-12 items-center rounded-lg border border-white/10 bg-[#101725] px-4 text-sm transition hover:border-sky-300/30"
                >
                  {label} calculator
                </Link>
              ))}

            <Link
              to="/calculators/resources"
              className="flex min-h-12 items-center rounded-lg border border-white/10 bg-[#101725] px-4 text-sm transition hover:border-sky-300/30"
            >
              Resource planner
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/*  Calculator landing page                                                   */
/* -------------------------------------------------------------------------- */

const landingCopy = {
  mech: "Calculate Legendary Mech upgrade costs and review detailed resource requirements.",
  resources: "Plan and manage your upgrade resources.",
};

export function CalculatorLanding() {
  return (
    <main className="min-h-screen bg-[#080b12] pb-20 pt-24 text-white sm:pt-32">
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <h1 className="text-3xl font-black sm:text-5xl">Upgrade calculators</h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base sm:leading-7">
          Plan your upgrades before you spend your resources. Pick a category
          to see what each upgrade costs.
        </p>

        {/* Featured dataset */}
        <div className="mt-6 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 sm:p-5">
          <h2 className="text-lg font-bold sm:text-xl">
            Legendary Mech upgrade costs
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Calculate costs from 1★ Level 1 to 6★ Level 7 for any Legendary
            Mech, using our community-provided dataset.
          </p>

          <Link
            to="/calculators/mech"
            className="mt-4 inline-flex h-11 items-center rounded-lg border border-amber-400/30 bg-amber-400/10 px-5 text-sm font-semibold text-amber-300 transition hover:bg-amber-400/20"
          >
            Open Mech calculator
          </Link>
        </div>

        {/* Categories */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {[...Object.entries(labels), ["resources", "Resource planner"]].map(
            ([key, label]) => (
              <Link
                key={key}
                to={`/calculators/${key}`}
                className="rounded-xl border border-white/10 bg-[#101725] p-4 transition hover:border-sky-300/30 sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-bold">
                    {key === "resources" ? label : `${label} calculator`}
                  </h2>

                  {key === "mech" && (
                    <span className="shrink-0 rounded-md border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                      Data available
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {landingCopy[key] ||
                    "Choose a target and review the available upgrade data."}
                </p>
              </Link>
            )
          )}
        </div>
      </div>
    </main>
  );
}