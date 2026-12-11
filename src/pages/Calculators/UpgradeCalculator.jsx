import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useGameCatalog } from "../../data/useGameCatalog";

const labels = { mech: "Mech", weapon: "Weapon", pilot: "Pilot", implant: "Implant", mod: "Mod" };
const resourceLabels = { credits: "Credits", blueprints: "Blueprints", aCoins: "A-Coins", pilotMarks: "Pilot Marks", implantParts: "Implant Parts", basicModParts: "Basic Mod Parts", eliteModParts: "Elite Mod Parts" };
const nodeKey = (node) => `${node?.rank ?? ""}:${node?.level ?? ""}`;
function findTransitionPath(rows, from, to) {
  const queue = [{ node: from, path: [] }];
  const visited = new Set([nodeKey(from)]);
  while (queue.length) {
    const current = queue.shift();
    if (nodeKey(current.node) === nodeKey(to)) return current.path;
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

export default function UpgradeCalculator() {
  const { mechs, weapons, pilots, implants, mods, upgradeCosts } = useGameCatalog();
  const catalogs = { mech: mechs, weapon: weapons, pilot: pilots, implant: implants, mod: mods };
  const { kind } = useParams();
  const navigate = useNavigate();
  const [itemId, setItemId] = useState("");
  const [startRank, setStartRank] = useState(1);
  const [startLevel, setStartLevel] = useState(1);
  const [targetRank, setTargetRank] = useState(1);
  const [targetLevel, setTargetLevel] = useState(1);
  const [energyCapacity, setEnergyCapacity] = useState("");
  const type = catalogs[kind] ? kind : "mech";
  const available = catalogs[type];
  const selected = available.find((item) => item.id === itemId);
  const matching = useMemo(() => upgradeCosts.transitions.filter((row) => row.entityType === type && row.itemId === itemId && (type !== "weapon" || !row.energyCapacity || Number(row.energyCapacity) === Number(energyCapacity))), [upgradeCosts, type, itemId, energyCapacity]);
  const progression = findTransitionPath(matching, { rank: startRank, level: startLevel }, { rank: targetRank, level: targetLevel });
  const costs = progression?.map((row) => row.costs || {}) || [];
  const exactPath = Boolean(progression?.length) && progression.every((row) => ["VERIFIED_OFFICIAL", "VERIFIED_COMMUNITY"].includes(row.status) && row.sourceIds?.length);
  const resourceTotals = Object.fromEntries(Object.keys(resourceLabels).map((resource) => [resource, exactPath && costs.every((row) => Number.isFinite(row[resource])) ? costs.reduce((sum, row) => sum + row[resource], 0) : null]));
  const missing = upgradeCosts.missingProgressions.find((row) => row.entityType === type && (!row.itemId || row.itemId === itemId));
  const selectors = [["Current rank", startRank, setStartRank, 6], ["Current level", startLevel, setStartLevel, 7], ["Target rank", targetRank, setTargetRank, 6], ["Target level", targetLevel, setTargetLevel, 7]];
  return <main className="min-h-screen bg-[#080b12] pb-20 pt-24 sm:pt-36 text-white"><div className="mx-auto max-w-5xl px-4 sm:px-8"><Link to="/calculators" className="text-sm text-sky-200">← Calculators</Link><p className="mt-8 text-xs font-bold uppercase tracking-[.22em] text-sky-300">Progression planner</p><h1 className="mt-2 text-4xl font-black">{labels[type]} upgrade calculator</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-slate-400">Totals come from individual upgrade transitions. When costs are unconfirmed, this tool reports the missing data instead of treating it as zero.</p>
    <div className="mt-7 grid gap-3 sm:grid-cols-2"><label className="text-xs text-slate-400">Category<select value={type} onChange={(e) => { setItemId(""); navigate(`/calculators/${e.target.value}`); }} className="mt-2 min-h-12 w-full min-w-0 border border-white/10 bg-[#101725] px-3 text-sm text-white">{Object.keys(catalogs).map((key) => <option key={key} value={key}>{labels[key]}</option>)}</select></label><label className="text-xs text-slate-400">Item<select value={itemId} onChange={(e) => setItemId(e.target.value)} className="mt-2 min-h-12 w-full min-w-0 border border-white/10 bg-[#101725] px-3 text-sm text-white"><option value="">Choose an item</option>{available.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label></div>
    {selected && type === "weapon" && <label className="mt-3 block max-w-xs text-xs text-slate-400">Weapon energy variant<select value={energyCapacity} onChange={(e) => setEnergyCapacity(e.target.value)} className="mt-2 min-h-12 w-full min-w-0 border border-white/10 bg-[#101725] px-3 text-sm text-white"><option value="">Select energy variant</option>{[4, 6, 8, 10, 12, 16, 20].map((energy) => <option key={energy} value={energy}>{energy} energy</option>)}</select></label>}
    {selected && <><div className="mt-4 grid gap-3 grid-cols-2 lg:grid-cols-4">{selectors.map(([label, value, set, max]) => <label key={label} className="text-xs text-slate-400">{label}<select value={value} onChange={(e) => set(Number(e.target.value))} className="mt-2 min-h-12 w-full min-w-0 border border-white/10 bg-[#101725] px-3 text-sm text-white">{Array.from({ length: max }, (_, i) => i + 1).map((num) => <option key={num} value={num}>{num}</option>)}</select></label>)}</div>
      <section className="mt-6 border border-amber-300/20 bg-amber-300/[.04] p-5"><h2 className="font-bold text-amber-100">{exactPath ? "Verified transition path" : "Exact cost data unavailable"}</h2>{progression?.length ? <><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[640px] text-left text-xs"><thead><tr className="border-b border-white/10 text-slate-400"><th className="p-2">From</th><th className="p-2">To</th>{Object.values(resourceLabels).map((label) => <th key={label} className="p-2">{label}</th>)}</tr></thead><tbody>{progression.map((row) => <tr key={row.id} className="border-b border-white/5"><td className="p-2">R{row.from.rank} L{row.from.level}</td><td className="p-2">R{row.to.rank} L{row.to.level}</td>{Object.keys(resourceLabels).map((resource) => <td key={resource} className="p-2">{row.costs?.[resource] ?? "Unknown"}</td>)}</tr>)}<tr className="font-bold text-sky-100"><td className="p-2" colSpan="2">Total verified transitions</td>{Object.keys(resourceLabels).map((resource) => <td key={resource} className="p-2">{resourceTotals[resource] ?? "Incomplete"}</td>)}</tr></tbody></table></div><p className="mt-3 text-xs text-slate-400">Path evidence status: {exactPath ? "verified" : "some transition rows are unverified; totals are not presented as exact"}. Source references: {[...new Set(progression.flatMap((row) => row.sourceIds || []))].join(", ") || "none recorded"}.</p></> : <><p className="mt-2 text-sm leading-6 text-slate-300">No complete transition path exists for {selected.name} from Rank {startRank} Level {startLevel} to Rank {targetRank} Level {targetLevel}. Totals remain unavailable.</p><p className="mt-3 text-xs text-slate-500">{missing?.reason}</p></>}</section></>}
    <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(labels).map(([key, label]) => <Link key={key} to={`/calculators/${key}`} className="border border-white/10 bg-[#101725] p-4 text-sm hover:border-sky-300/30">{label} calculator</Link>)}<Link to="/calculators/resources" className="border border-white/10 bg-[#101725] p-4 text-sm">Resource planner</Link></div>
  </div></main>;
}

export function CalculatorLanding() { return <main className="min-h-screen bg-[#080b12] pb-20 pt-24 sm:pt-36 text-white"><div className="mx-auto max-w-6xl px-4 sm:px-8"><p className="text-xs font-bold uppercase tracking-[.22em] text-sky-300">Evidence based planning</p><h1 className="mt-3 text-4xl font-black sm:text-5xl">Upgrade calculators</h1><p className="mt-4 max-w-2xl text-slate-400">Choose a progression calculator. Exact item transition data is still being collected; unknown costs stay unknown.</p><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[...Object.entries(labels), ["resources", "Resource planner"]].map(([key, label]) => <Link key={key} to={`/calculators/${key}`} className="border border-white/10 bg-[#101725] p-5 hover:border-sky-300/30"><h2 className="font-bold">{label} calculator</h2><p className="mt-2 text-sm text-slate-400">Select a progression target and review source coverage.</p></Link>)}</div></div></main>; }
