import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
const root = join(process.cwd(), "SQS_GAME_INTELLIGENCE");
const registryPath = join(root, "00_MASTER_INDEX/data/source-registry.json");
const registry = JSON.parse(await readFile(registryPath, "utf8"));
registry.sources = registry.sources.filter((source) => source.id !== "source-mecharena-game-mech-arena-gameplay-overview-");
await writeFile(registryPath, `${JSON.stringify(registry, null, 2)}\n`);
const path = join(root, "07_GAME_MODES/data.json");
const modes = JSON.parse(await readFile(path, "utf8"));
for (const record of modes.records) {
  record.sources = (record.sources || []).map((id) => id === "source-mecharena-game-mech-arena-gameplay-overview-" ? "source-mecharena-gameplay-overview" : id);
  for (const field of Object.values(record.fields || {})) field.sourceIds = (field.sourceIds || []).map((id) => id === "source-mecharena-game-mech-arena-gameplay-overview-" ? "source-mecharena-gameplay-overview" : id);
}
await writeFile(path, `${JSON.stringify(modes, null, 2)}\n`);
