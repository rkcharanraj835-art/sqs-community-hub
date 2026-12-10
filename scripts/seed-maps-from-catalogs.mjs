import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
const root = join(process.cwd(), "SQS_GAME_INTELLIGENCE");
const registryPath = join(root, "00_MASTER_INDEX/data/source-registry.json");
const registry = JSON.parse(await readFile(registryPath, "utf8"));
const sources = [
  { id: "infohub-maps-5v5", title: "InfoHubHQ 5v5 map selector", url: "https://mecharena.infohubhq.in/maps/5v5/", type: "community_database", publicationDate: null, accessedAt: "2026-12-10", gameVersion: null, status: "VERIFIED_COMMUNITY", verifiedFields: ["map names listed in 5v5 map selector"], notes: "Publicly indexed community database list inspected. Does not establish current rotation, geometry, or official status." },
  { id: "infohub-maps-cpc", title: "InfoHubHQ Control Point map selector", url: "https://mecharena.infohubhq.in/maps/cpc/", type: "community_database", publicationDate: null, accessedAt: "2026-12-10", gameVersion: null, status: "VERIFIED_COMMUNITY", verifiedFields: ["map names listed in Control Point selector"], notes: "Publicly indexed community database list inspected. Does not establish current rotation, geometry, or official status." },
];
for (const source of sources) if (!registry.sources.some((item) => item.id === source.id)) registry.sources.push(source);
const officialId = "plarium-game";
const modeNames = new Map();
const add = (name, mode) => modeNames.set(name, [...new Set([...(modeNames.get(name) || []), mode])]);
for (const name of "Acropolis|Agora|Artifact X|Backalley|Beatdown Club|Central Station|Colonnade|Constant|Container City|Crane Yard|Crimson Works|Dockyard|EQuilibrium|Fortune Towers|Freight Depot|Frost Rink|Ground Zero|Hanging Gardens|High Bridge|Hope Launchpad|Imperial Temple|Nebula Square|Neon Central|Paradise Plaza|Powder Parkway|Shevchenko Park|Singularity|Skyship 11|Snowdrift Stage|The Stacks|Tunnel of Fate|Two Arches|VMD Lab|ZC Cargo Dock|ZC Control|ZC Shop Floor".split("|")) add(name, "5v5 Deathmatch");
for (const name of "Biogear Lab|Campaings Forge|Elon Station|Gray|Forbidden City|Imperial Temple|Mech Arena|Mesa Verde Annex|Paradise Plaza|Patterson Station|Scarlet Atrium|Site 313|Skyship 11|Smokestacks".split("|")) add(name, "Control Point");
const officialDescriptions = { "Skyship 11": "Official overview describes the soaring Skyship 11 map.", Singularity: "Official overview describes Singularity's shifting corridors.", Arboretum: "Official overview describes Arboretum's Art Deco setting." };
add("Arboretum", null);
const field = (value, status, sourceIds = [], notes = null) => ({ value, status, sourceIds, notes });
const records = [...modeNames].map(([name, modes]) => {
  const slug = name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const sourceIds = [...new Set([...(modes?.includes("5v5 Deathmatch") ? ["infohub-maps-5v5"] : []), ...(modes?.includes("Control Point") ? ["infohub-maps-cpc"] : []), ...(officialDescriptions[name] ? [officialId] : [])])];
  const official = Boolean(officialDescriptions[name]);
  const fields = {
    environment: field(officialDescriptions[name] || null, official ? "VERIFIED_OFFICIAL" : "MISSING", official ? [officialId] : [], official ? null : "No inspected source described map environment."),
    availableModes: field(modes || null, modes ? "VERIFIED_COMMUNITY" : "MISSING", sourceIds.filter((id) => id.startsWith("infohub-")), "Based on the named selector page; map rotation and current availability are not verified."),
    mapSize: field(null, "MISSING"), objectives: field(null, "MISSING"), objectivePositions: field(null, "MISSING"), spawnInfo: field(null, "MISSING"), tacticalNotes: field(null, "MISSING"), artwork: field(null, "MISSING", [], "No repository artwork asset found; UI placeholder is intentional."),
  };
  return { id: `map-${slug}`, name, entityType: "map", fields, sources: sourceIds, gameVersion: null, checkedAt: "2026-12-10", status: official ? "PARTIALLY_VERIFIED" : "VERIFIED_COMMUNITY" };
});
const path = join(root, "06_MAPS/data.json");
await writeFile(path, `${JSON.stringify({ schemaVersion: 1, checkedAt: "2026-12-10", officialRosterClaim: { value: "40+ maps", status: "VERIFIED_OFFICIAL", sourceIds: [officialId], note: "Official overview count claim, not an audited map census." }, records }, null, 2)}\n`);
await writeFile(registryPath, `${JSON.stringify(registry, null, 2)}\n`);
console.log(`Recorded ${records.length} map names with field-level evidence and explicit geometry gaps.`);
