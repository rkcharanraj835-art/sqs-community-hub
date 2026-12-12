
import { useState } from "react";
import { calculateUpgradeCost } from "../../lib/calculateUpgradeCost";
import { getUpgradeDataset } from "../../data/upgradeCosts";

const format = (value) =>
  Number(value || 0).toLocaleString("en-US");

const fieldClass =
  "mt-1.5 h-12 w-full min-w-0 rounded-lg border border-white/10 bg-[#0b1019] px-3 text-base text-white outline-none transition focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/20";

const resources = [
  {
    key: "credits",
    totalKey: "totalCredits",
    label: "Credits",
    icon: "◉",
    color: "text-slate-100",
    background: "bg-slate-400/10",
  },
  {
    key: "aCoins",
    totalKey: "totalACoins",
    label: "A-Coins",
    icon: "⬡",
    color: "text-amber-400",
    background: "bg-amber-400/10",
  },
  {
    key: "blueprints",
    totalKey: "totalBlueprints",
    label: "Blueprints",
    icon: "▤",
    color: "text-sky-400",
    background: "bg-sky-400/10",
  },
];

function RangeSelect({
  label,
  value,
  onChange,
  min,
  max,
  isRank,
}) {
  return (
    <label className="block text-xs text-slate-400">
      {label}

      <select
        value={value}
        onChange={(event) =>
          onChange(Number(event.target.value))
        }
        className={fieldClass}
      >
        {Array.from(
          { length: max - min + 1 },
          (_, i) => i + min
        ).map((number) => (
          <option key={number} value={number}>
            {isRank
              ? `${number} ★`
              : `Level ${number}`}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function UpgradeCostCalculator({
  type = "mech",
  rarity,
  itemName,
  itemImage,
}) {
  // Rarity-specific upgrade dataset
  const dataset = getUpgradeDataset(type, rarity);

  const minRank = dataset?.minRank ?? 1;
  const maxRank = dataset?.maxRank ?? 6;
  const maxLevel = dataset?.maxLevel ?? 7;

  const [startRank, setStartRank] = useState(minRank);
  const [startLevel, setStartLevel] = useState(1);
  const [targetRank, setTargetRank] = useState(maxRank);
  const [targetLevel, setTargetLevel] = useState(maxLevel);
  const [showBreakdown, setShowBreakdown] = useState(false);

  const result = calculateUpgradeCost({
    type,
    rarity,
    startRank,
    startLevel,
    targetRank,
    targetLevel,
  });

  const rarityLabel = String(rarity || "Unknown")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  function setMaxTarget() {
    setTargetRank(maxRank);
    setTargetLevel(maxLevel);
  }

  function resetRange() {
    setStartRank(minRank);
    setStartLevel(1);
    setMaxTarget();
    setShowBreakdown(false);
  }

  return (
    <section className="mt-5 rounded-xl border border-white/10 bg-[#101725] p-4 text-white sm:p-6">

      {/* Selected Mech Artwork and Information */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0b1019]">
        <div className="flex items-center gap-4 p-3 sm:gap-6 sm:p-5">

          {/* Actual imported mech image */}
          <div className="flex h-32 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/5 bg-[#151e2d] sm:h-44 sm:w-40">
            {type === "mech" && itemImage ? (
              <img
                src={itemImage}
                alt={`${itemName || "Selected"} mech`}
                loading="lazy"
                className="h-full w-full object-contain p-1 transition-transform duration-300 hover:scale-110"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="flex flex-col items-center text-slate-500">
                <span className="text-4xl">⚙</span>
                <span className="mt-2 text-[10px]">
                  Image unavailable
                </span>
              </div>
            )}
          </div>

          {/* Mech details */}
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-sky-300">
              SQS Mech Database
            </p>

            <h2 className="mt-2 break-words text-2xl font-black text-white sm:text-3xl">
              {itemName || type}
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              {rarityLabel} {type}
            </p>

            <span className="mt-3 inline-flex rounded-md border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-bold uppercase text-amber-400">
              {rarityLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Calculator heading */}
      <div className="mt-6">
        <h3 className="text-xl font-black sm:text-2xl">
          Upgrade Cost Calculator
        </h3>

        <p className="mt-1 text-sm text-slate-400">
          Calculate the resources needed for your next upgrade.
        </p>
      </div>

      {/* Unsupported rarity */}
      {!dataset ? (
        <div className="mt-5 rounded-lg border border-amber-400/20 bg-amber-400/5 p-4">
          <h3 className="font-bold text-amber-200">
            Upgrade data coming soon
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            There is no upgrade cost dataset for this category
            and rarity yet.
          </p>
        </div>
      ) : (
        <>
          {/* Current and target selections */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">

            <fieldset className="rounded-lg border border-white/10 bg-[#0b1019]/40 p-3">
              <legend className="px-1 text-sm font-bold">
                Current
              </legend>

              <div className="grid grid-cols-2 gap-3">
                <RangeSelect
                  label="Rank"
                  value={startRank}
                  onChange={setStartRank}
                  min={minRank}
                  max={maxRank}
                  isRank
                />

                <RangeSelect
                  label="Level"
                  value={startLevel}
                  onChange={setStartLevel}
                  min={1}
                  max={maxLevel}
                />
              </div>
            </fieldset>

            <fieldset className="rounded-lg border border-white/10 bg-[#0b1019]/40 p-3">
              <legend className="px-1 text-sm font-bold">
                Target
              </legend>

              <div className="grid grid-cols-2 gap-3">
                <RangeSelect
                  label="Rank"
                  value={targetRank}
                  onChange={setTargetRank}
                  min={minRank}
                  max={maxRank}
                  isRank
                />

                <RangeSelect
                  label="Level"
                  value={targetLevel}
                  onChange={setTargetLevel}
                  min={1}
                  max={maxLevel}
                />
              </div>
            </fieldset>
          </div>

          {/* Quick actions */}
          <div className="mt-3 flex flex-wrap gap-2">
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
          {!result.success ? (
            <div
              aria-live="polite"
              className="mt-5 rounded-lg border border-amber-400/20 bg-amber-400/5 p-4"
            >
              <p className="text-sm text-amber-200">
                {result.message}
              </p>
            </div>
          ) : (
            <div
              aria-live="polite"
              className="mt-6 border-t border-white/10 pt-5"
            >
              <h3 className="text-lg font-bold">
                Total Upgrade Cost
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                {startRank}★ L{startLevel} → {targetRank}★ L{targetLevel}
                {" · "}
                {result.totalSteps} upgrade steps
              </p>

              {/* Resource totals */}
              <div className="mt-4 grid gap-2 sm:grid-cols-3 sm:gap-3">
                {resources.map((resource) => (
                  <div
                    key={resource.key}
                    className={`flex items-center justify-between gap-3 rounded-lg border border-white/10 p-3 sm:block sm:p-4 ${resource.background}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`text-lg ${resource.color}`}>
                        {resource.icon}
                      </span>

                      <span className="text-sm text-slate-300">
                        {resource.label}
                      </span>
                    </div>

                    <p
                      className={`text-xl font-black tabular-nums sm:mt-3 sm:text-2xl ${resource.color}`}
                    >
                      {format(result.totals[resource.key])}
                    </p>
                  </div>
                ))}
              </div>

              {/* Breakdown toggle */}
              <button
                type="button"
                aria-expanded={showBreakdown}
                onClick={() =>
                  setShowBreakdown((previous) => !previous)
                }
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-sky-400/20 bg-sky-400/5 px-4 text-sm font-semibold text-sky-300 transition hover:bg-sky-400/10"
              >
                {showBreakdown
                  ? "Hide breakdown"
                  : "Show breakdown"}

                <span
                  aria-hidden="true"
                  className={`transition-transform ${
                    showBreakdown ? "rotate-180" : ""
                  }`}
                >
                  ▾
                </span>
              </button>

              {showBreakdown && (
                <>
                  {/* Mobile breakdown */}
                  <ol className="mt-4 space-y-2 md:hidden">
                    {result.breakdown.map((step, index) => {
                      const isRankUp =
                        step.from.rank !== step.to.rank;

                      return (
                        <li
                          key={index}
                          className={`rounded-lg border p-3 ${
                            isRankUp
                              ? "border-amber-400/25 bg-amber-400/5"
                              : "border-white/10 bg-[#0b1019]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p
                              className={`text-sm font-bold ${
                                isRankUp
                                  ? "text-amber-300"
                                  : "text-white"
                              }`}
                            >
                              {step.from.rank}★ L{step.from.level}
                              {" → "}
                              {step.to.rank}★ L{step.to.level}
                            </p>

                            {isRankUp && (
                              <span className="text-[11px] font-semibold text-amber-300">
                                Rank up
                              </span>
                            )}
                          </div>

                          <dl className="mt-2 space-y-1.5 text-xs">
                            {resources.map((resource) => (
                              <div
                                key={resource.key}
                                className="flex items-baseline justify-between gap-3"
                              >
                                <dt className="text-slate-400">
                                  {resource.label}
                                </dt>

                                <dd className="tabular-nums text-slate-200">
                                  {format(step[resource.key])}

                                  <span className="ml-2 text-slate-500">
                                    ({format(step[resource.totalKey])} total)
                                  </span>
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </li>
                      );
                    })}
                  </ol>

                  {/* Desktop breakdown */}
                  <div className="mt-4 hidden overflow-x-auto rounded-lg border border-white/10 md:block">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#080b12] text-slate-400">
                        <tr>
                          {[
                            "Step",
                            "Credits",
                            "Total Credits",
                            "A-Coins",
                            "Total A-Coins",
                            "Blueprints",
                            "Total Blueprints",
                          ].map((heading) => (
                            <th key={heading} className="p-3">
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {result.breakdown.map((step, index) => {
                          const isRankUp =
                            step.from.rank !== step.to.rank;

                          return (
                            <tr
                              key={index}
                              className={`border-t border-white/5 ${
                                isRankUp
                                  ? "bg-amber-400/5 text-amber-300"
                                  : "text-slate-300"
                              }`}
                            >
                              <td className="whitespace-nowrap p-3 font-semibold">
                                {step.from.rank}★ L{step.from.level}
                                {" → "}
                                {step.to.rank}★ L{step.to.level}
                              </td>

                              <td className="p-3">
                                {format(step.credits)}
                              </td>

                              <td className="p-3">
                                {format(step.totalCredits)}
                              </td>

                              <td className="p-3">
                                {format(step.aCoins)}
                              </td>

                              <td className="p-3">
                                {format(step.totalACoins)}
                              </td>

                              <td className="p-3">
                                {format(step.blueprints)}
                              </td>

                              <td className="p-3">
                                {format(step.totalBlueprints)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>

                      <tfoot className="border-t border-sky-400/20 bg-sky-400/5 font-bold text-sky-200">
                        <tr>
                          <td className="p-3">Total</td>

                          <td className="p-3" colSpan={2}>
                            {format(result.totals.credits)}
                          </td>

                          <td className="p-3" colSpan={2}>
                            {format(result.totals.aCoins)}
                          </td>

                          <td className="p-3" colSpan={2}>
                            {format(result.totals.blueprints)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </>
              )}

              {/* Dataset note */}
              
            </div>
          )}
        </>
      )}
    </section>
  );
}
