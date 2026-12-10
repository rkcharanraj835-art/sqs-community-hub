import { useState } from "react";
import { Link } from "react-router-dom";
import { auth } from "../../firebase/firebase";

const apiBase = import.meta.env.VITE_GAME_INTELLIGENCE_API || "";
const importable = ["01_MECHS/data.json", "02_WEAPONS/data.json", "02_WEAPONS/categories.json", "03_PILOTS/data.json", "04_IMPLANTS/data.json", "05_MODS/data.json", "06_MAPS/data.json", "07_GAME_MODES/data.json", "08_UPGRADE_COSTS/data.json", "09_RARITY_AND_TIERS/rarities.json", "09_RARITY_AND_TIERS/gear-hub-tiers.json", "10_CURRENCIES/data.json", "11_SKINS_AND_COSMETICS/data.json", "13_GAME_UPDATES/data.json", "00_MASTER_INDEX/data/source-registry.json"];

function parseCsv(text) {
  const rows = []; let row = []; let cell = ""; let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted && ch === '"' && text[i + 1] === '"') { cell += '"'; i += 1; }
    else if (ch === '"') quoted = !quoted;
    else if (ch === "," && !quoted) { row.push(cell); cell = ""; }
    else if ((ch === "\n" || ch === "\r") && !quoted) { if (ch === "\r" && text[i + 1] === "\n") i += 1; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [headers, ...data] = rows.filter((item) => item.some(Boolean));
  return data.map((values) => Object.fromEntries(headers.map((key, index) => [key, values[index] ?? ""])));
}

export default function GameDataAdmin() {
  const [selected, setSelected] = useState(importable[0]);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [auditRows, setAuditRows] = useState([]);
  async function token() {
    if (!auth.currentUser) throw new Error("Sign in with an authorized admin account first.");
    return auth.currentUser.getIdToken();
  }
  async function importFile() {
    if (!file) return;
    setBusy(true); setMessage("");
    try {
      const [folder, name] = selected.split("/");
      const sourceSelected = name === "source-registry.json";
      const costsSelected = folder === "08_UPGRADE_COSTS";
      let sourceImport = sourceSelected; let body;
      if (file.name.toLowerCase().endsWith(".csv")) {
        const rows = parseCsv(await file.text());
        sourceImport ||= rows.length > 0 && "title" in rows[0] && "url" in rows[0] && !("entityType" in rows[0]);
        body = sourceImport
          ? { sources: rows.map((row) => ({ ...row, verifiedFields: JSON.parse(row.verifiedFields || "[]") })) }
          : costsSelected ? { transitions: rows.map((row) => ({ id: row.id, entityType: row.entityType, itemId: row.itemId, energyCapacity: row.energyCapacity ? Number(row.energyCapacity) : null, from: { rank: row.fromRank ? Number(row.fromRank) : null, level: row.fromLevel ? Number(row.fromLevel) : null }, to: { rank: row.toRank ? Number(row.toRank) : null, level: row.toLevel ? Number(row.toLevel) : null }, costs: Object.fromEntries(["credits", "blueprints", "aCoins", "pilotMarks", "implantParts", "basicModParts", "eliteModParts"].map((key) => [key, row[key] === "" ? null : Number(row[key])])), otherResources: row.otherResources ? JSON.parse(row.otherResources) : null, status: row.status, sourceIds: JSON.parse(row.sourceIds || "[]"), checkedAt: row.checkedAt || null })) }
            : { records: rows.map((row) => ({ id: row.id, name: row.name, entityType: row.entityType, status: row.status, gameVersion: row.gameVersion || null, checkedAt: row.checkedAt || null, sources: JSON.parse(row.sources || "[]"), fields: JSON.parse(row.fieldEvidence || "{}") })) };
      } else {
        const doc = JSON.parse(await file.text());
        body = sourceImport ? { sources: doc.sources } : costsSelected ? { transitions: doc.transitions } : { records: doc.records };
      }
      const authToken = await token();
      const path = sourceImport ? "sources/import" : costsSelected ? "upgrade-costs/import" : "game-data/import";
      const response = await fetch(`${apiBase}/api/admin/${path}`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || `Import failed (${response.status})`);
      setMessage(`Imported ${result.imported} ${sourceImport ? "sources" : costsSelected ? "upgrade transitions" : "records"} from ${folder}/${name}.`);
    } catch (error) { setMessage(error.message || "Import failed."); }
    finally { setBusy(false); }
  }
  async function loadAudit() {
    try {
      const authToken = await token();
      const response = await fetch(`${apiBase}/api/admin/audit`, { headers: { Authorization: `Bearer ${authToken}` } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load audit log.");
      setAuditRows(result.entries || []); setMessage(`Loaded ${result.entries?.length || 0} audit entries.`);
    } catch (error) { setMessage(error.message || "Audit log request failed."); }
  }
  return <main className="min-h-screen bg-[#080b12] px-5 pb-20 pt-36 text-white sm:px-8"><div className="mx-auto max-w-5xl"><Link to="/admin/dashboard" className="text-sm text-sky-200">← Admin dashboard</Link><p className="mt-8 text-xs font-bold uppercase tracking-[.22em] text-sky-300">Restricted tools / data operations</p><h1 className="mt-3 text-4xl font-black">Game intelligence administration</h1><p className="mt-4 max-w-3xl text-slate-400">Imports require Firebase authentication and a matching active admin row in the MySQL API. Import sources before entities that refer to them. Entity imports are transactional and audited.</p>
    <section className="mt-8 border border-white/10 bg-[#111827] p-5 sm:p-7"><h2 className="text-xl font-bold">Import validated JSON or exported CSV</h2><p className="mt-2 text-sm text-slate-400">CSV imports expect the SQS export format so field evidence and source IDs can be retained.</p><label className="mt-5 block text-sm text-slate-300">Dataset<select value={selected} onChange={(e) => setSelected(e.target.value)} className="mt-2 min-h-12 w-full border border-white/10 bg-[#0b1020] px-3 text-white">{importable.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label className="mt-4 block text-sm text-slate-300">JSON or CSV file<input type="file" accept="application/json,.json,text/csv,.csv" onChange={(e) => setFile(e.target.files?.[0] || null)} className="mt-2 block min-h-12 w-full border border-white/10 bg-[#0b1020] p-3 text-sm" /></label><div className="mt-4 flex flex-wrap gap-3"><button type="button" disabled={!file || busy} onClick={importFile} className="min-h-11 bg-sky-300 px-5 font-bold text-slate-950 disabled:opacity-40">{busy ? "Importing…" : "Import selected dataset"}</button><button type="button" onClick={loadAudit} className="min-h-11 border border-white/15 px-5 text-sm">Load audit log</button></div>{message && <p className="mt-4 text-sm text-sky-100" role="status">{message}</p>}{auditRows.length > 0 && <div className="mt-5 max-h-80 overflow-auto border border-white/10"><table className="w-full text-left text-xs"><thead className="sticky top-0 bg-[#0b1020]"><tr>{["When", "Action", "Record", "Admin"].map((label) => <th key={label} className="p-2">{label}</th>)}</tr></thead><tbody>{auditRows.map((entry) => <tr key={entry.id} className="border-t border-white/10"><td className="p-2">{entry.created_at}</td><td className="p-2">{entry.action}</td><td className="p-2">{entry.entity_id || "Source registry"}</td><td className="p-2">{entry.email}</td></tr>)}</tbody></table></div>}</section>
    <section className="mt-6 border border-amber-300/20 bg-amber-300/[.04] p-5"><h2 className="font-bold text-amber-100">Server setup required</h2><p className="mt-2 text-sm leading-6 text-slate-300">Configure the Flask/MySQL API using <code>backend/README.md</code>, create the first admin row manually, and set <code>VITE_GAME_INTELLIGENCE_API</code>. The browser cannot grant itself a role. The existing Vercel site operates without this optional API until configured.</p></section></div></main>;
}
