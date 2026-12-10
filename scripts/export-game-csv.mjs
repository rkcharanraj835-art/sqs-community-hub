import { readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(dirname(fileURLToPath(import.meta.url))), "SQS_GAME_INTELLIGENCE");
const escape = (value) => {
  if (value === null || value === undefined) return "";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};
for (const dir of await readdir(root, { withFileTypes: true })) {
  if (!dir.isDirectory() || dir.name === "00_MASTER_INDEX") continue;
  const dirPath = join(root, dir.name);
  const files = (await readdir(dirPath, { withFileTypes: true })).filter((file) => file.isFile() && file.name.endsWith(".json") && !file.name.endsWith(".schema.json"));
  for (const file of files) {
    const sourcePath = join(dirPath, file.name);
    const data = JSON.parse(await readFile(sourcePath, "utf8"));
    if (Array.isArray(data.transitions) || Array.isArray(data.missingProgressions)) {
      const transitionHeaders = ["id", "entityType", "itemId", "itemName", "energyCapacity", "fromRank", "fromLevel", "toRank", "toLevel", ...data.resourceTypes, "otherResources", "status", "sourceIds", "checkedAt", "reason"];
      const toRow = (record) => [record.id, record.entityType, record.itemId, record.itemName, record.energyCapacity, record.from?.rank, record.from?.level, record.to?.rank, record.to?.level, ...data.resourceTypes.map((resource) => record.costs?.[resource] ?? null), record.otherResources, record.status, record.sourceIds || [], record.checkedAt, record.reason];
      if (Array.isArray(data.transitions)) {
        const csv = [transitionHeaders, ...data.transitions.map(toRow)].map((row) => row.map(escape).join(",")).join("\r\n") + "\r\n";
        await writeFile(sourcePath.replace(/\.json$/, ".csv"), csv);
      }
      if (Array.isArray(data.missingProgressions)) {
        const csv = [transitionHeaders, ...data.missingProgressions.map(toRow)].map((row) => row.map(escape).join(",")).join("\r\n") + "\r\n";
        await writeFile(sourcePath.replace(/\.json$/, "-missing-progressions.csv"), csv);
      }
      continue;
    }
    if (!Array.isArray(data.records)) continue;
    const fieldNames = [...new Set(data.records.flatMap((record) => Object.keys(record.fields || {})))].sort();
    const headers = ["id", "name", "entityType", "status", "gameVersion", "checkedAt", ...fieldNames, "sources", "fieldEvidence"];
    const rows = data.records.map((record) => [
      record.id, record.name, record.entityType, record.status, record.gameVersion, record.checkedAt,
      ...fieldNames.map((field) => record.fields?.[field]?.value ?? null),
      record.sources || [], record.fields || {},
    ]);
    const csv = [headers, ...rows].map((row) => row.map(escape).join(",")).join("\r\n") + "\r\n";
    await writeFile(sourcePath.replace(/\.json$/, ".csv"), csv);
  }
}
const registryPath = join(root, "00_MASTER_INDEX/data/source-registry.json");
const registry = JSON.parse(await readFile(registryPath, "utf8"));
const headers = ["id", "title", "url", "type", "publicationDate", "accessedAt", "gameVersion", "status", "verifiedFields", "notes"];
const csv = [headers, ...registry.sources.map((source) => headers.map((key) => source[key] ?? null))].map((row) => row.map(escape).join(",")).join("\r\n") + "\r\n";
await writeFile(join(root, "00_MASTER_INDEX/data/source-registry.csv"), csv);
console.log("Exported CSV views from the JSON research source of truth.");
