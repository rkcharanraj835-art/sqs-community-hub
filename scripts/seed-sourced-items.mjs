import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = join(process.cwd(), "SQS_GAME_INTELLIGENCE");
const read = async (path) => JSON.parse(await readFile(join(root, path), "utf8"));
const write = async (path, value) => writeFile(join(root, path), `${JSON.stringify(value, null, 2)}\n`);
const registry = await read("00_MASTER_INDEX/data/source-registry.json");
const sources = new Map(registry.sources.map((source) => [source.id, source]));
const addSource = (source) => { if (!sources.has(source.id)) { registry.sources.push(source); sources.set(source.id, source); } };
addSource({ id: "support-suppressor-guide", title: "Suppressor Guide by pavanth", url: "https://mecharena-support.plarium.com/hc/en-us/articles/29725029490076-Suppressor-Guide-by-pavanth", type: "official_support_community_guide", publicationDate: "2026-08-20", accessedAt: "2026-12-10", gameVersion: null, status: "VERIFIED_COMMUNITY", verifiedFields: ["Suppressor implant names and rarity availability"], notes: "Community-authored gameplay guide hosted in Plarium support. Its implant list is credited as community guidance, not developer-authored balance data." });
addSource({ id: "support-skins", title: "Skins and Paint Jobs", url: "https://mecharena-support.plarium.com/hc/en-us/articles/26704796857500-Skins-and-Paint-Jobs", type: "official_support", publicationDate: "2026-04-11", accessedAt: "2026-12-10", gameVersion: null, status: "VERIFIED_OFFICIAL", verifiedFields: ["skin grades", "Deathless Tengu skin example", "acquisition methods"], notes: "Official support page. Availability and catalog are not exhaustive or guaranteed current." });

const field = (value, status, sourceIds, notes = null) => ({ value, status, sourceIds, notes });
const record = (id, name, entityType, status, sourceId, fields) => ({ id, name, entityType, fields, sources: [sourceId], gameVersion: null, checkedAt: "2026-12-10", status });
const modsDoc = await read("05_MODS/data.json");
const knownMods = [
  ["Blockade", "Slot A", "Single-layered elliptical front-facing shield"],
  ["Blockade ML", "Slot A", "Multi-layer elliptical front-facing shield"],
  ["Perimeter", "Slot A", "Single-layered ring-shaped shield"],
  ["Perimeter ML", "Slot A", "Multi-layer ring-shaped shield"],
  ["Canopy", "Slot B", "Single-layer overhead shield"],
  ["Hardened Hull", "Slot C", "Adds Mech HP"],
  ["Galvanic Hull", "Slot D", "Adds HP and absorbs bonus damage from side/back hits and double damage"],
];
for (const [name, slot, description] of knownMods) {
  const id = `mod-${name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`;
  if (modsDoc.records.some((item) => item.id === id)) continue;
  const sourcesFor = ["support-mods"];
  const fields = { modType: field(slot, "VERIFIED_OFFICIAL", sourcesFor), description: field(description, "VERIFIED_OFFICIAL", sourcesFor), rarity: field(["Epic", "Legendary"], "VERIFIED_OFFICIAL", sourcesFor), accessRequirement: field("Mech Rank 3", "VERIFIED_OFFICIAL", sourcesFor), levelProgression: field([1, 2, 3, 4, 5], "VERIFIED_OFFICIAL", sourcesFor), levelEffects: field(null, "MISSING", [], "Per-level values are not provided in the source record."), modPartsRequirements: field({ levels1to2: "Basic Mod Parts", levels3to5: "Elite Mod Parts", exactCounts: null }, "PARTIALLY_VERIFIED", sourcesFor), compatibility: field(`Mech ${slot}; exact item slot compatibility`, "VERIFIED_OFFICIAL", sourcesFor), healthOrProtectionStatistics: field(null, "MISSING", [], "Official page defines effect but not a complete numerical level table.") };
  modsDoc.records.push(record(id, name, "mod", "PARTIALLY_VERIFIED", "support-mods", fields));
}
await write("05_MODS/data.json", modsDoc);

const implantDoc = await read("04_IMPLANTS/data.json");
const implantSpecs = [
  ["Suppressor DMG", "damage", ["Rare", "Epic", "Legendary"]],
  ["Suppressor Range", "range", ["Rare", "Epic", "Legendary"]],
  ["Suppressor Radius", "splash radius", ["Rare", "Epic", "Legendary"]],
  ["Suppressor Reload", "reload", ["Rare", "Epic", "Legendary"]],
  ["Suppressor Damage Drain %", "damage drain effect", ["Legendary"]],
];
for (const [name, implantType, rarityList] of implantSpecs) {
  const id = `implant-${name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`;
  if (implantDoc.records.some((item) => item.id === id)) continue;
  const sourceIds = ["support-suppressor-guide"];
  const fields = { associatedEquipment: field("Suppressor", "VERIFIED_COMMUNITY", sourceIds), implantType: field(implantType, "VERIFIED_COMMUNITY", sourceIds), rarity: field(rarityList, "VERIFIED_COMMUNITY", sourceIds), levelProgression: field(null, "MISSING", [], "Exact effect values by level not recorded."), compatibility: field("Suppressor weapon", "VERIFIED_COMMUNITY", sourceIds), upgradeRequirements: field("Implant Parts", "VERIFIED_OFFICIAL", ["support-implants"]), upgradeCosts: field(null, "MISSING", [], "Exact level-by-level costs not captured.") };
  implantDoc.records.push(record(id, name, "implant", "PARTIALLY_VERIFIED", "support-suppressor-guide", fields));
}
await write("04_IMPLANTS/data.json", implantDoc);

const skinsDoc = await read("11_SKINS_AND_COSMETICS/data.json");
if (!skinsDoc.records.some((item) => item.id === "skin-tengu-deathless")) {
  const sourceIds = ["support-skins"];
  skinsDoc.records.push(record("skin-tengu-deathless", "Deathless", "skin", "PARTIALLY_VERIFIED", "support-skins", { mech: field("Tengu", "VERIFIED_OFFICIAL", sourceIds), rarity: field("Legendary", "VERIFIED_OFFICIAL", sourceIds), artwork: field(null, "MISSING", [], "Official article includes imagery but no repository artwork asset is mapped."), acquisition: field(null, "MISSING", [], "Specific acquisition method for this skin is not stated."), availability: field("Skin example shown in April 2026 support article; current availability not documented", "PARTIALLY_VERIFIED", sourceIds) }));
}
await write("11_SKINS_AND_COSMETICS/data.json", skinsDoc);
await write("00_MASTER_INDEX/data/source-registry.json", registry);
console.log(`Recorded ${modsDoc.records.length} Mod, ${implantDoc.records.length} Implant, and ${skinsDoc.records.length} Skin research records.`);
