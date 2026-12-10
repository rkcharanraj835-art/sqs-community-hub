import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const files = {
  mechData: "01_MECHS/data.json", weaponData: "02_WEAPONS/data.json", pilotData: "03_PILOTS/data.json",
  implantData: "04_IMPLANTS/data.json", modData: "05_MODS/data.json", mapData: "06_MAPS/data.json",
  modeData: "07_GAME_MODES/data.json", skinData: "11_SKINS_AND_COSMETICS/data.json",
  sourceRegistry: "00_MASTER_INDEX/data/source-registry.json", mechanicsData: "00_MASTER_INDEX/data/verified-mechanics.json",
  updateData: "13_GAME_UPDATES/data.json", mechDetailsData: "01_MECHS/details.json",
  currencyData: "10_CURRENCIES/data.json", rarityData: "09_RARITY_AND_TIERS/rarities.json",
  tierData: "09_RARITY_AND_TIERS/gear-hub-tiers.json", weaponCategoryData: "02_WEAPONS/categories.json",
};
const entries = await Promise.all(Object.entries(files).map(async ([name, path]) => [name, JSON.parse(await readFile(join(root, "SQS_GAME_INTELLIGENCE", path), "utf8"))]));
const output = entries.map(([name, data]) => `export const ${name} = ${JSON.stringify(data)};`).join("\n") + "\n";
await writeFile(join(root, "src/data/generatedGameRecords.js"), output);
console.log(`Generated app catalog bridge from ${Object.keys(files).length} canonical research datasets.`);
