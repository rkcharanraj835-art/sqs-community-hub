
import {
  mechData,
  weaponData,
  pilotData,
  implantData,
  modData,
  mapData,
  modeData,
  skinData,
  sourceRegistry,
  mechanicsData,
  updateData,
  mechDetailsData,
  currencyData,
  rarityData,
  tierData,
  weaponCategoryData,
} from "./generatedGameRecords.js";

import mechDetailsJson from "../../SQS_GAME_INTELLIGENCE/01_MECHS/details.json";

const sources = new Map(
  sourceRegistry.sources.map((source) => [source.id, source])
);

const statuses = {
  VERIFIED_OFFICIAL: "VERIFIED",
  VERIFIED_COMMUNITY: "VERIFIED_COMMUNITY",
  PARTIALLY_VERIFIED: "PARTIALLY_VERIFIED",
  COMMUNITY_REPORTED: "COMMUNITY_REPORTED",
  OUTDATED: "OUTDATED",
  UNVERIFIED: "UNVERIFIED",
  MISSING: "MISSING",
};

function readDataset({ records = [] }) {
  return records.map((record) => {
    const fields = Object.fromEntries(
      Object.entries(record.fields || {}).map(([key, entry]) => [
        key,
        entry.value,
      ])
    );

    const source = sources.get(record.sources?.[0]);

    const kind =
      ({
        mech: "Mech",
        weapon: "Weapon",
        pilot: "Pilot",
        implant: "Implant",
        mod: "Mod",
        map: "Map",
        gameMode: "Game mode",
        skin: "Skin",
        currency: "Currency",
        gameUpdate: "Official update",
      })[record.entityType] || record.entityType;

    return {
      ...fields,
      id: record.id,
      name: record.name,
      kind,
      sourceUrl: source?.url || null,
      sourceType: source?.type || "Unclassified source",
      verificationStatus: statuses[record.status] || "MISSING",
      evidenceStatus: record.status,
      sourceIds: record.sources || [],
      fieldEvidence: Object.fromEntries(
        Object.entries(record.fields || {}).map(([key, value]) => [
          key,
          {
            status: value.status,
            sourceIds: value.sourceIds || [],
            sourceUrl:
              sources.get(value.sourceIds?.[0])?.url || null,
            notes: value.notes || null,
          },
        ])
      ),
      lastVerified: record.checkedAt,
      gameVersion: record.gameVersion,
      verifiedFields: Object.entries(record.fields || {})
        .filter(([, entry]) => entry.status === "VERIFIED_OFFICIAL")
        .map(([key]) => key),
    };
  });
}

// Main catalog datasets
export const mechs = readDataset(mechData);
export const weapons = readDataset(weaponData);
export const pilots = readDataset(pilotData);
export const implants = readDataset(implantData);
export const mods = readDataset(modData);
export const maps = readDataset(mapData);
export const gameModes = readDataset(modeData);
export const skins = readDataset(skinData);
export const currencies = readDataset(currencyData);
export const rarities = readDataset(rarityData);
export const gearHubTiers = readDataset(tierData);
export const weaponCategories = readDataset(weaponCategoryData);

// Official updates
export const officialUpdates = readDataset(updateData).map((item) => ({
  ...item,
  headline: item.name,
  date: item.publicationDate,
  summary: item.summary,
}));

// Normalize mech names so different capitalization and spacing
// do not prevent the specifications from being found.
function normalizeMechName(name = "") {
  const normalized = String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  // Handle the Tailsting / Tailstring naming difference.
  const aliases = {
    tailsting: "tailstring",
  };

  return aliases[normalized] || normalized;
}

// Build a shared mech specifications lookup.
// Both generatedGameRecords.js and details.json are supported.
const mechDetailsLookup = {};

// First, load the existing generated mech details.
for (const [name, detail] of Object.entries(mechDetailsData || {})) {
  const normalizedName = normalizeMechName(name);

  const mapped = {
    ...detail,
    sourceUrl: detail.sourceUrl || null,
    verificationStatus: statuses[detail.status] || "MISSING",
    stats: detail.fields ?? detail.stats ?? {},
  };

  mechDetailsLookup[name] = mapped;
  mechDetailsLookup[normalizedName] = mapped;
}

// Next, merge the detailed specifications JSON.
// Existing source and verification information is preserved
// whenever the JSON does not provide replacement information.
for (const [name, detail] of Object.entries(mechDetailsJson || {})) {
  const normalizedName = normalizeMechName(name);
  const existing = mechDetailsLookup[normalizedName] || {};

  const mapped = {
    ...existing,
    ...detail,
    sourceUrl: detail.sourceUrl ?? existing.sourceUrl ?? null,
    verificationStatus:
      statuses[detail.status] ??
      existing.verificationStatus ??
      "UNVERIFIED",
    stats:
      detail.fields ??
      detail.stats ??
      existing.stats ??
      {},
  };

  mechDetailsLookup[name] = mapped;
  mechDetailsLookup[normalizedName] = mapped;
}

// Add the exact names used by the mech catalog.
// This is important because Intel.jsx looks up details using
// mechDetailsByName[gear.name].
for (const mech of mechs) {
  const normalizedName = normalizeMechName(mech.name);
  const mapped = mechDetailsLookup[normalizedName];

  if (mapped) {
    mechDetailsLookup[mech.name] = mapped;
  }
}

export const mechDetailsByName = mechDetailsLookup;

// Official game rules
export const officialRules = {
  maxWeaponSlots: 2,
  maxPilotSlots: 1,
  maxSquadMechs: 5,
  weaponEnergyMustFit: true,

  highEnergyDuplicateRule: {
    threshold: 10,
    secondCopyAtRank: 6,
    verificationStatus: "UNVERIFIED",
  },

  sourceType:
    "Official support confirms slot and energy-fit rules; duplicate limit has not been re-verified",

  sourceUrl:
    "https://mecharena-support.plarium.com/hc/en-us/articles/12538459799196-General-info-about-Mechs",

  lastVerified: "2026-12-10",
};

// Progression rules
export const progressionRules = {
  ranks: 6,
  levelsPerRank: 7,
  status: "COMMUNITY_REPORTED",

  sourceUrl: "https://mecharena.wiki.gg/wiki/Mechs",

  levelResources: ["Credits", "Blueprints"],
  rankResource: "A-Coins",
  gearHubTiers: 8,

  currencySourceUrl:
    "https://mecharena-support.plarium.com/hc/en-us/articles/12572953859100-Game-Currencies",

  gearHubSourceUrl:
    "https://mecharena-support.plarium.com/hc/en-us/articles/12575140491420-What-is-the-Market",

  lastVerified: "2026-12-10",

  costTableStatus: "MISSING",

  costTableNote:
    "No complete item-level transition cost table has been recorded yet.",
};

// Game systems
export const gameSystems = mechanicsData.facts.map((fact) => ({
  id: fact.id,
  name: fact.id,
  kind: "Game system",
  summary: fact.claim,
  verificationStatus: statuses[fact.status],
  evidenceStatus: fact.status,
  sourceUrl: sources.get(fact.sourceIds[0])?.url || null,
  sourceType: "Official Plarium support",
  lastVerified: mechanicsData.checkedAt,
  gameVersion: fact.gameVersion,
}));

// Data coverage
export const dataCoverage = Object.fromEntries(
  Object.entries({
    mechs,
    weapons,
    pilots,
    implants,
    mods,
    maps,
    gameModes,
    skins,
    currencies,
    rarities,
    gearHubTiers,
    weaponCategories,
  }).map(([key, items]) => [
    key,
    {
      listed: items.length,

      official: items.filter(
        (item) => item.evidenceStatus === "VERIFIED_OFFICIAL"
      ).length,

      caveat: items.length
        ? "See per-record and per-field evidence status; this catalog is not claimed exhaustive."
        : "No item-level entries have been sourced yet.",
    },
  ])
);
