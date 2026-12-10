import { useMemo, useState } from "react";
import { ArrowDownToLine, Clipboard, Save, Trash2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { officialRules } from "../../data/gameCatalog";
import { useGameCatalog } from "../../data/GameCatalogContext";
import localMechAssets from "../../data/mechs";
import { validateLoadout } from "../../lib/loadoutValidation";

const imageByName = new Map(localMechAssets.map((item) => [item.name.trim().toLowerCase(), item.image]));
const saveKey = "sqs-loadout-plans-v1";

function readSavedBuilds() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(saveKey) || "[]");
    return Array.isArray(saved) ? saved.filter((build) =>
      build && typeof build.id === "string" && typeof build.name === "string"
      && typeof build.mechId === "string" && Array.isArray(build.slots)
      && build.slots.length === officialRules.maxWeaponSlots
      && build.slots.every((slot) => slot && typeof slot.weaponId === "string"),
    ).slice(0, 20) : [];
  } catch {
    return [];
  }
}

function Planner() {
  const { mechs, weapons } = useGameCatalog();
  const [searchParams] = useSearchParams();
  const sharedMech = searchParams.get("mech");
  const initialMech = mechs.find((item) => item.id === sharedMech) || mechs.find((item) => item.name === "Surge");
  const [mechId, setMechId] = useState(initialMech.id);
  const [energyCapacity, setEnergyCapacity] = useState(searchParams.get("cap") || String(initialMech.energyCapacity?.max || ""));
  const [slots, setSlots] = useState([
    { weaponId: searchParams.get("w1") || "", energy: searchParams.get("e1") || "" },
    { weaponId: searchParams.get("w2") || "", energy: searchParams.get("e2") || "" },
  ]);
  const [weaponRank, setWeaponRank] = useState(searchParams.get("rank") || "1");
  const [buildName, setBuildName] = useState("");
  const [savedBuilds, setSavedBuilds] = useState(readSavedBuilds);
  const [compareIds, setCompareIds] = useState([]);
  const [notice, setNotice] = useState("");

  const mech = mechs.find((item) => item.id === mechId) || mechs[0];
  const knownCapacity = typeof mech.energyCapacity === "object" ? mech.energyCapacity : null;
  const equipped = slots.map((slot, index) => ({
    ...slot,
    slotNumber: index + 1,
    weapon: weapons.find((item) => item.id === slot.weaponId),
    numericEnergy: Number(slot.energy) || 0,
  })).filter((slot) => slot.weapon);
  const capacity = Number(energyCapacity) || 0;
  const validation = validateLoadout({ capacity, slots: equipped.map((slot) => ({ weaponId: slot.weapon.id, energy: slot.numericEnergy })), weaponRank });
  const { complete, valid, totalEnergy, remainingEnergy } = validation;
  const sameHighEnergyWeapon = validation.reason === "duplicate-locked";

  const comparisonBuilds = useMemo(() => compareIds.map((id) => savedBuilds.find((item) => item.id === id)).filter(Boolean), [compareIds, savedBuilds]);

  function updateSlot(index, key, value) {
    setSlots((current) => current.map((slot, slotIndex) => slotIndex === index ? { ...slot, [key]: value } : slot));
  }

  function chooseMech(value) {
    const nextMech = mechs.find((item) => item.id === value);
    setMechId(value);
    setEnergyCapacity(String(nextMech?.energyCapacity?.max || ""));
  }

  function makeBuild() {
    return {
      id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: buildName.trim() || `${mech.name} loadout`,
      mechId: mech.id,
      mechName: mech.name,
      capacity: Number(energyCapacity) || null,
      slots: slots.map((slot) => ({
        weaponId: slot.weaponId,
        weaponName: weapons.find((item) => item.id === slot.weaponId)?.name || "",
        energy: Number(slot.energy) || null,
      })),
      totalEnergy,
      valid,
      savedAt: new Date().toISOString(),
    };
  }

  function saveBuild() {
    if (!valid) return;
    const next = [makeBuild(), ...savedBuilds].slice(0, 20);
    setSavedBuilds(next);
    setBuildName("");
    setNotice("Loadout saved on this device.");
    try {
      window.localStorage.setItem(saveKey, JSON.stringify(next));
    } catch {
      setNotice("Browser storage is unavailable; this loadout could not be saved.");
    }
  }

  function loadBuild(build) {
    setMechId(build.mechId);
    setEnergyCapacity(String(build.capacity || ""));
    setSlots(build.slots.map((slot) => ({ weaponId: slot.weaponId, energy: String(slot.energy || "") })));
    setNotice(`Loaded ${build.name}.`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteBuild(id) {
    const next = savedBuilds.filter((build) => build.id !== id);
    setSavedBuilds(next);
    setCompareIds((current) => current.filter((item) => item !== id));
    try { window.localStorage.setItem(saveKey, JSON.stringify(next)); } catch { setNotice("Could not update browser storage."); }
  }

  async function copyShareLink() {
    const params = new URLSearchParams({ mech: mech.id, cap: String(energyCapacity || "") });
    slots.forEach((slot, index) => {
      if (slot.weaponId) params.set(`w${index + 1}`, slot.weaponId);
      if (slot.energy) params.set(`e${index + 1}`, slot.energy);
    });
    params.set("rank", weaponRank);
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/planner?${params.toString()}`);
      setNotice("Share link copied. It contains only the loadout configuration.");
    } catch {
      setNotice("Clipboard access failed. Copy the page URL after saving or use the browser address bar.");
    }
  }

  function toggleCompare(id) {
    setCompareIds((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : current.length < 2 ? [...current, id] : current);
  }

  const mechImage = imageByName.get(mech.name.toLowerCase());

  return (
    <main className="min-h-screen bg-[#080b12] px-5 pb-20 pt-32 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-9 border-b border-white/10 pb-7">
          <p className="sqs-eyebrow">SQS / Hangar lab</p>
          <h1 className="sqs-display mt-3 text-6xl leading-[0.9] text-white sm:text-8xl">Loadout planner</h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-[#9ba9c0]">Build a two-slot Mech loadout, validate energy use, save it locally, or share a link. Energy values missing from our records are entered from your in-game inventory.</p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
          <section className="border border-white/10 bg-[#111827] p-5 sm:p-7" aria-labelledby="build-heading">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div><p className="sqs-eyebrow">Build / 01</p><h2 id="build-heading" className="sqs-display mt-2 text-4xl text-white">Select your gear</h2></div>
              {mechImage && <img src={mechImage} alt="" className="h-20 w-20 object-contain" />}
            </div>

            <label className="block text-sm font-medium text-[#c5d0e2]">Mech
              <select value={mechId} onChange={(event) => chooseMech(event.target.value)} className="mt-2 min-h-12 w-full border border-white/10 bg-[#0b1020] px-3 text-white focus:border-sky-300/60 focus:outline-none">
                {mechs.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.rarity}</option>)}
              </select>
            </label>

            <label className="mt-4 block text-sm font-medium text-[#c5d0e2]">Mech energy capacity at current rank
              <input type="number" min="1" step="1" value={energyCapacity} onChange={(event) => setEnergyCapacity(event.target.value)} placeholder="Enter value from your in-game Mech stats" className="mt-2 min-h-12 w-full border border-white/10 bg-[#0b1020] px-3 text-white placeholder:text-xs placeholder:text-[#75839a] focus:border-sky-300/60 focus:outline-none" />
              <span className="mt-1 block text-xs text-[#8291aa]">{knownCapacity ? `Community-reported range ${knownCapacity.min}–${knownCapacity.max}; enter the value for the selected rank.` : "No capacity figure is sourced for this Mech yet; enter the value shown in-game."}</span>
            </label>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {slots.map((slot, index) => (
                <fieldset key={index} className="min-w-0 border border-white/10 bg-[#0b1020] p-4">
                  <legend className="px-2 text-sm font-semibold text-white">Weapon slot {index + 1}</legend>
                  <label className="mt-1 block text-xs text-[#9ba9c0]">Weapon
                    <select value={slot.weaponId} onChange={(event) => {
                      const item = weapons.find((weapon) => weapon.id === event.target.value);
                      updateSlot(index, "weaponId", event.target.value);
                      updateSlot(index, "energy", item?.energyCost ? String(item.energyCost) : "");
                    }} className="mt-2 min-h-11 w-full border border-white/10 bg-[#111827] px-2 text-sm text-white focus:border-sky-300/60 focus:outline-none">
                      <option value="">Choose a weapon</option>
                      {weapons.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.rarity}</option>)}
                    </select>
                  </label>
                  <label className="mt-3 block text-xs text-[#9ba9c0]">Variant energy cost (check in-game)
                    <input type="number" min="1" step="1" value={slot.energy} onChange={(event) => updateSlot(index, "energy", event.target.value)} placeholder="Energy" disabled={!slot.weaponId} className="mt-2 min-h-11 w-full border border-white/10 bg-[#111827] px-3 text-sm text-white placeholder:text-[#75839a] focus:border-sky-300/60 focus:outline-none disabled:opacity-50" />
                  </label>
                </fieldset>
              ))}
            </div>

            <label className="mt-5 block max-w-xs text-sm text-[#c5d0e2]">Weapon rank for duplicate rule
              <select value={weaponRank} onChange={(event) => setWeaponRank(event.target.value)} className="mt-2 min-h-11 w-full border border-white/10 bg-[#0b1020] px-3 text-white focus:border-sky-300/60 focus:outline-none">{[1, 2, 3, 4, 5, 6].map((rank) => <option key={rank} value={rank}>Rank {rank}</option>)}</select>
            </label>

            <div className={`mt-6 border p-4 ${!complete ? "border-white/10 bg-white/[0.025]" : valid ? "border-emerald-300/30 bg-emerald-300/5" : "border-red-300/30 bg-red-300/5"}`} role="status" aria-live="polite">
              <p className="font-semibold text-white">{!complete ? "Add capacity and weapon energy to validate" : valid ? "Energy check passed" : sameHighEnergyWeapon ? "Second copy not unlocked at this rank" : "Loadout exceeds available energy"}</p>
              {complete && <p className="mt-2 text-sm text-[#c5d0e2]">{totalEnergy} / {capacity} energy used · {remainingEnergy >= 0 ? `${remainingEnergy} remaining` : `${Math.abs(remainingEnergy)} over capacity`}</p>}
              {sameHighEnergyWeapon && <p className="mt-2 text-xs leading-5 text-[#9ba9c0]">The current planner rule requires Rank 6 for a second copy of the same 10+ energy weapon. This restriction is unverified and needs a current in-game or official source check.</p>}
              {complete && valid && equipped.length === 2 && equipped[0].weapon.id === equipped[1].weapon.id && equipped[0].numericEnergy === 9 && <p className="mt-2 text-xs text-amber-200">The official copy rule does not specify 9-energy weapons; confirm the duplicate is available in your inventory.</p>}
            </div>

            {notice && <p className="mt-4 text-sm text-sky-200" role="status">{notice}</p>}
            <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
              <label className="sr-only" htmlFor="build-name">Loadout name</label>
              <input id="build-name" value={buildName} onChange={(event) => setBuildName(event.target.value)} maxLength={50} placeholder="Name this loadout (optional)" className="min-h-11 border border-white/10 bg-[#0b1020] px-3 text-sm text-white placeholder:text-[#75839a] focus:border-sky-300/60 focus:outline-none" />
              <button type="button" disabled={!valid} onClick={saveBuild} className="inline-flex min-h-11 items-center justify-center gap-2 bg-sky-300 px-4 text-sm font-bold text-[#080b12] hover:bg-sky-200 disabled:cursor-not-allowed disabled:opacity-40"><Save aria-hidden="true" size={16} />Save build</button>
              <button type="button" onClick={copyShareLink} className="inline-flex min-h-11 items-center justify-center gap-2 border border-white/15 px-4 text-sm font-semibold text-white hover:border-violet-300/50 hover:text-violet-200"><Clipboard aria-hidden="true" size={16} />Share link</button>
            </div>
          </section>

          <aside className="space-y-5">
            <section className="border border-white/10 bg-[#111827] p-5 sm:p-6">
              <p className="sqs-eyebrow">Rules check</p>
              <h2 className="sqs-display mt-2 text-3xl text-white">What this validates</h2>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-[#c5d0e2]">
                <li>Up to {officialRules.maxWeaponSlots} weapon slots.</li>
                <li>Total weapon energy cannot exceed Mech capacity.</li>
                <li>A second copy of a 10+ energy weapon requires rank 6.</li>
                <li>Weapon energy values are player-entered when not sourced.</li>
              </ul>
              <a href={officialRules.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-200 hover:text-white">Official rule source <ArrowDownToLine aria-hidden="true" size={15} /></a>
            </section>
            <section className="border border-violet-300/15 bg-violet-300/[0.04] p-5 sm:p-6">
              <p className="text-sm font-semibold text-violet-100">Progression costs are not enabled yet</p>
              <p className="mt-2 text-sm leading-6 text-[#aebbd0]">The official rules confirm Credits and Blueprints for levels, A-Coins for ranks, but do not publish a complete item-by-item cost table here. The calculator will wait for sourced tables rather than estimate totals.</p>
            </section>
          </aside>
        </div>

        <section className="mt-12 border-t border-white/10 pt-7" aria-labelledby="saved-builds-heading">
          <div className="mb-5 flex items-end justify-between gap-4"><div><p className="sqs-eyebrow">Hangar / Local</p><h2 id="saved-builds-heading" className="sqs-display mt-2 text-4xl text-white">Saved builds</h2></div><p className="text-xs text-[#8291aa]">Stored in this browser only</p></div>
          {savedBuilds.length === 0 ? <p className="border border-white/10 bg-[#111827] p-5 text-sm text-[#9ba9c0]">No saved builds yet. Create a valid loadout and save it to this device.</p> : (
            <div className="grid gap-px border border-white/10 bg-white/10 md:grid-cols-2 xl:grid-cols-3">
              {savedBuilds.map((build) => (
                <article key={build.id} className="bg-[#111827] p-5">
                  <div className="flex items-start justify-between gap-3"><div><h3 className="font-semibold text-white">{build.name}</h3><p className="mt-1 text-xs text-[#9ba9c0]">{build.mechName} · {build.totalEnergy}/{build.capacity} energy</p></div><button type="button" onClick={() => deleteBuild(build.id)} aria-label={`Delete ${build.name}`} className="text-[#8291aa] hover:text-red-200"><Trash2 aria-hidden="true" size={17} /></button></div>
                  <p className="mt-3 text-xs leading-5 text-[#9ba9c0]">{build.slots.filter((slot) => slot.weaponName).map((slot) => `${slot.weaponName} (${slot.energy})`).join(" + ")}</p>
                  <div className="mt-4 flex items-center justify-between gap-3"><button type="button" onClick={() => loadBuild(build)} className="text-sm font-semibold text-sky-200 hover:text-white">Load</button><label className="flex items-center gap-2 text-xs text-[#9ba9c0]"><input type="checkbox" checked={compareIds.includes(build.id)} disabled={!compareIds.includes(build.id) && compareIds.length >= 2} onChange={() => toggleCompare(build.id)} className="accent-violet-400" />Compare</label></div>
                </article>
              ))}
            </div>
          )}
          {comparisonBuilds.length > 1 && <div className="mt-6 overflow-x-auto border border-white/10"><table className="w-full min-w-[480px] text-left text-sm"><caption className="sr-only">Comparison of saved loadout plans</caption><thead><tr><th className="p-3 text-xs uppercase text-[#9ba9c0]">Loadout</th>{comparisonBuilds.map((build) => <th key={build.id} className="p-3 text-white">{build.name}</th>)}</tr></thead><tbody>{[["Mech", (b) => b.mechName], ["Energy used", (b) => `${b.totalEnergy}/${b.capacity}`], ["Weapons", (b) => b.slots.filter((slot) => slot.weaponName).map((slot) => slot.weaponName).join(" + ")]].map(([label, get]) => <tr key={label} className="border-t border-white/10"><th className="p-3 font-medium text-[#9ba9c0]">{label}</th>{comparisonBuilds.map((build) => <td key={build.id} className="p-3 text-[#dbe5fa]">{get(build)}</td>)}</tr>)}</tbody></table></div>}
        </section>
      </div>
    </main>
  );
}

export default Planner;
