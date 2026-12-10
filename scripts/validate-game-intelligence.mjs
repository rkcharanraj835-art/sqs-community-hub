import { readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const base = join(root, "SQS_GAME_INTELLIGENCE");
const registry = JSON.parse(await readFile(join(base, "00_MASTER_INDEX/data/source-registry.json"), "utf8"));
const ids = new Set();
const errors = [];
const warnings = [];
const totals = { records: 0, byStatus: {} };
const missingByEntity = {};
const fieldsByStatus = {};
const recordsByEntity = {};
const byEntityStatus = {};
const named = new Set();
const invalidNumericValues = [];
const requiredFields = {
  mech: ["rarity", "energyCapacity", "health", "speed", "weaponSlots", "ability"],
  weapon: ["rarity", "category", "energyCapacity", "damagePerShot", "magazine", "reloadSeconds", "optimalRange", "maxRange"],
  pilot: ["rarity", "ability", "implantSlots", "rankProgression", "levelProgression"],
  implant: ["rarity", "associatedEquipment", "implantType", "levelProgression", "compatibility"],
  mod: ["rarity", "modType", "levelProgression", "levelEffects", "modPartsRequirements", "healthOrProtectionStatistics", "compatibility"],
  map: ["environment", "availableModes", "objectives", "tacticalNotes"],
  gameMode: ["description", "rules", "playerCount", "maps", "availability"],
  skin: ["mech", "rarity", "acquisition", "availability"],
};
const allowed = new Set(["VERIFIED_OFFICIAL", "VERIFIED_COMMUNITY", "PARTIALLY_VERIFIED", "COMMUNITY_REPORTED", "OUTDATED", "UNVERIFIED", "MISSING"]);
for (const s of registry.sources || []) {
  if (!s.id || !s.title || !s.url || !s.type || !s.status) errors.push(`Invalid source entry: ${s.id || "(no id)"}`);
  if (!s.accessedAt || !s.verifiedFields || !Object.hasOwn(s, "gameVersion") || !s.notes) errors.push(`Incomplete evidence metadata: ${s.id || "(no id)"}`);
  if (ids.has(s.id)) errors.push(`Duplicate source id: ${s.id}`);
  ids.add(s.id);
  if (!allowed.has(s.status)) errors.push(`Invalid source status: ${s.id}=${s.status}`);
}
const dirs = await readdir(base, { withFileTypes: true });
for (const dir of dirs.filter((d) => d.isDirectory())) {
  for (const file of await readdir(join(base, dir.name), { withFileTypes: true }).catch(() => [])) {
    if (!file.isFile() || !file.name.endsWith(".json") || file.name === "source-registry.json" || file.name === "entity-schema.json") continue;
    const path = join(base, dir.name, file.name);
    let doc;
    try { doc = JSON.parse(await readFile(path, "utf8")); } catch (e) { errors.push(`${dir.name}/${file.name}: invalid JSON (${e.message})`); continue; }
    const rows = Array.isArray(doc) ? doc : doc.records || [];
    const seen = new Set();
    for (const row of rows) {
      totals.records++;
      totals.byStatus[row.status || "MISSING_STATUS"] = (totals.byStatus[row.status || "MISSING_STATUS"] || 0) + 1;
      recordsByEntity[row.entityType] = (recordsByEntity[row.entityType] || 0) + 1;
      const entityStatus = byEntityStatus[row.entityType] || (byEntityStatus[row.entityType] = {});
      entityStatus[row.status || "MISSING_STATUS"] = (entityStatus[row.status || "MISSING_STATUS"] || 0) + 1;
      if (!row.id || !row.name) errors.push(`${dir.name}/${file.name}: record has missing id/name`);
      const nameKey = `${row.entityType}:${String(row.name || "").trim().toLowerCase()}`;
      if (named.has(nameKey)) warnings.push(`${row.entityType}: duplicate or repeated name "${row.name}"`);
      named.add(nameKey);
      if (seen.has(row.id)) errors.push(`${dir.name}/${file.name}: duplicate id ${row.id}`);
      seen.add(row.id);
      if (!allowed.has(row.status)) errors.push(`${row.id}: invalid status ${row.status}`);
      for (const sourceId of row.sources || []) if (!ids.has(sourceId)) errors.push(`${row.id}: unknown source ${sourceId}`);
      for (const [field, value] of Object.entries(row.fields || {})) {
        if (!value || !allowed.has(value.status)) errors.push(`${row.id}.${field}: invalid/missing field status`);
        fieldsByStatus[value?.status || "MISSING_STATUS"] = (fieldsByStatus[value?.status || "MISSING_STATUS"] || 0) + 1;
        for (const sourceId of value.sourceIds || []) if (!ids.has(sourceId)) errors.push(`${row.id}.${field}: unknown source ${sourceId}`);
        if (/(energy|damage|health|speed|range|duration|cooldown|reload|magazine|fireRate|capacity|level|rank|cost|price|count|slots|time|distance|damagePer|radius|projectileSpeed)/i.test(field) && typeof value?.value === "number" && (!Number.isFinite(value.value) || value.value < 0)) invalidNumericValues.push(`${row.id}.${field}=${value.value}`);
        if (value?.status?.startsWith("VERIFIED_") && value.value !== null && !(value.sourceIds || []).length) errors.push(`${row.id}.${field}: verified field has no direct source`);
      }
      if (!row.sources?.length) warnings.push(`${row.id}: no source reference`);
      const missing = (requiredFields[row.entityType] || []).filter((field) => !Object.hasOwn(row.fields || {}, field) || row.fields[field]?.value === null);
      if (missing.length) {
        const byType = missingByEntity[row.entityType] || (missingByEntity[row.entityType] = { records: 0, missingFields: {} });
        byType.records++;
        for (const field of missing) byType.missingFields[field] = (byType.missingFields[field] || 0) + 1;
      }
    }
  }
}
const verified = (totals.byStatus.VERIFIED_OFFICIAL || 0) + (totals.byStatus.VERIFIED_COMMUNITY || 0);
const fieldsCount = Object.values(fieldsByStatus).reduce((sum, count) => sum + count, 0);
const fieldVerified = (fieldsByStatus.VERIFIED_OFFICIAL || 0) + (fieldsByStatus.VERIFIED_COMMUNITY || 0);
const costs = JSON.parse(await readFile(join(base, "08_UPGRADE_COSTS/data.json"), "utf8"));
const report = { generatedAt: new Date().toISOString(), totalRecords: totals.records, recordsByEntity, verificationByEntity: byEntityStatus, byStatus: totals.byStatus, recordVerificationPercent: totals.records ? Number((verified / totals.records * 100).toFixed(1)) : 0, totalFieldEvidence: fieldsCount, fieldsByStatus, fieldVerificationPercent: fieldsCount ? Number((fieldVerified / fieldsCount * 100).toFixed(1)) : 0, sourceCount: ids.size, exactUpgradeTransitions: costs.transitions.length, missingUpgradeProgressions: costs.missingProgressions.length, missingByEntity, invalidNumericValues, errors, warnings };
await writeFile(join(base, "00_MASTER_INDEX/reports/data-quality.json"), `${JSON.stringify(report, null, 2)}\n`);
const entityLines = Object.entries(recordsByEntity).sort(([a], [b]) => a.localeCompare(b)).map(([type, count]) => `| ${type} | ${count} | ${(byEntityStatus[type]?.VERIFIED_OFFICIAL || 0) + (byEntityStatus[type]?.VERIFIED_COMMUNITY || 0)} |`).join("\n");
const missingLines = Object.entries(missingByEntity).sort(([a], [b]) => a.localeCompare(b)).map(([type, summary]) => `- **${type}:** ${summary.records} records have one or more missing required fields. ${Object.entries(summary.missingFields).map(([field, count]) => `${field} (${count})`).join(", ")}`).join("\n");
const sourceGaps = (registry.sources || []).filter((source) => ["MISSING", "UNVERIFIED", "OUTDATED"].includes(source.status));
const markdown = `# Data quality and missing-data report\n\nGenerated ${report.generatedAt}. These counts describe captured repository records only. They are not claims of exhaustive game coverage.\n\n## Coverage\n\n- Captured records: ${totals.records}\n- Entire-record verified: ${verified} (${report.recordVerificationPercent}%)\n- Field evidence entries: ${fieldsCount}\n- Verified field entries: ${fieldVerified} (${report.fieldVerificationPercent}%)\n- Sources in registry: ${ids.size}\n- Exact upgrade transitions: ${costs.transitions.length}\n\n| Entity | Captured records | Verified records across all types |\n|---|---:|---:|\n${entityLines}\n\n## Missing required fields\n\n${missingLines || "No required-field gaps found."}\n\n## High priority missing information\n\n- Exact Mech and Weapon rank/level costs, item by item, including each Weapon energy variant: no exact transition rows recorded.\n- Pilot-specific rank/level costs and Implant/MOD level requirements and prices: no exact transition rows recorded.\n- Actual Gear Hub tier unlock thresholds: unavailable in the inspected official Market article; tier count is documented, thresholds remain null.\n- Comprehensive official artwork, item release dates, and complete historical balance ledger: incomplete.\n- Full map objective/spawn geometry and historical/current availability for all modes: incomplete.\n- Authenticated deployment configuration and live MySQL instance: not configured in this repository.\n\n## Registry entries needing review\n\n${sourceGaps.length ? sourceGaps.map((source) => `- ${source.id}: ${source.status} — ${source.notes || "No review note"}`).join("\n") : "None flagged by registry status."}\n\n## Validation results\n\n- Invalid numeric values: ${invalidNumericValues.length}\n- Validation errors: ${errors.length}\n- Warnings: ${warnings.length}\n- Community and editorial records remain labeled separately from official facts. Null means unknown or uncaptured, never zero.\n`;
await writeFile(join(base, "00_MASTER_INDEX/reports/missing-data.md"), markdown);
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exitCode = 1;
