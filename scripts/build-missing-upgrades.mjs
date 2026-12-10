import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
const root = join(process.cwd(), "SQS_GAME_INTELLIGENCE");
const read = async (file) => JSON.parse(await readFile(join(root, file), "utf8"));
const types = [["mech", "01_MECHS/data.json", "Mech-specific transition costs have not been verified."], ["weapon", "02_WEAPONS/data.json", "Exact costs must be researched per weapon energy variant; applicable variant and cost values are not captured."], ["pilot", "03_PILOTS/data.json", "Pilot-specific progression costs have not been verified."], ["implant", "04_IMPLANTS/data.json", "Implant-specific level costs have not been verified."], ["mod", "05_MODS/data.json", "Mod Parts counts per upgrade level have not been verified."]];
const missingProgressions = [];
for (const [entityType, file, reason] of types) {
  const data = await read(file);
  for (const item of data.records || []) missingProgressions.push({ id: `missing-${entityType}-${item.id}`, entityType, itemId: item.id, itemName: item.name, energyCapacity: null, from: null, to: null, costs: { credits: null, blueprints: null, aCoins: null, pilotMarks: null, implantParts: null, basicModParts: null, eliteModParts: null }, otherResources: null, status: "MISSING", sourceIds: [], checkedAt: "2026-12-10", reason });
}
await writeFile(join(root, "08_UPGRADE_COSTS/data.json"), `${JSON.stringify({ schemaVersion: 2, resourceTypes: ["credits", "blueprints", "aCoins", "pilotMarks", "implantParts", "basicModParts", "eliteModParts"], transitionSchema: "./schema.json", transitions: [], missingProgressions }, null, 2)}\n`);
console.log(`No-cost placeholders recorded for ${missingProgressions.length} item progression paths. Values remain null.`);
