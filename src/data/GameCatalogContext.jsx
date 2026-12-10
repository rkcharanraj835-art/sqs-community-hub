import { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as staticCatalog from "./gameCatalog";
import staticUpgradeCosts from "../../SQS_GAME_INTELLIGENCE/08_UPGRADE_COSTS/data.json";

const CatalogContext = createContext(staticCatalog);
const apiBase = (import.meta.env.VITE_GAME_INTELLIGENCE_API || "").replace(/\/$/, "");
const typeMap = { mech: "mechs", weapon: "weapons", pilot: "pilots", implant: "implants", mod: "mods", map: "maps", gameMode: "gameModes", skin: "skins", currency: "currencies", rarity: "rarities", gearHubTier: "gearHubTiers", weaponCategory: "weaponCategories", gameUpdate: "officialUpdates" };
const displayStatus = { VERIFIED_OFFICIAL: "VERIFIED", VERIFIED_COMMUNITY: "VERIFIED_COMMUNITY", PARTIALLY_VERIFIED: "PARTIALLY_VERIFIED", COMMUNITY_REPORTED: "COMMUNITY_REPORTED", OUTDATED: "OUTDATED", UNVERIFIED: "UNVERIFIED", MISSING: "MISSING" };

function flatten(record, sourceMap) {
  const fields = record.payload?.fields || {};
  const values = Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.value]));
  const sourceIds = record.payload?.sources || [];
  const source = sourceMap.get(sourceIds[0]);
  const fieldEvidence = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, { status: value.status, sourceIds: value.sourceIds || [], sourceUrl: sourceMap.get(value.sourceIds?.[0])?.url || null, notes: value.notes || null }]));
  return { ...values, id: record.id, name: record.name, kind: record.entity_type, sourceUrl: source?.url || null, sourceType: source?.type || "Unclassified source", verificationStatus: displayStatus[record.status] || "MISSING", evidenceStatus: record.status, sourceIds, fieldEvidence, lastVerified: record.checked_at || record.payload?.checkedAt, gameVersion: record.game_version, verifiedFields: Object.entries(fields).filter(([, field]) => field.status === "VERIFIED_OFFICIAL").map(([key]) => key), headline: values.headline || record.name, date: values.publicationDate, summary: values.summary };
}

export function GameCatalogProvider({ children }) {
  const [live, setLive] = useState(null);
  useEffect(() => {
    if (!apiBase) return undefined;
    let alive = true;
    Promise.all([fetch(`${apiBase}/api/game-data`).then((response) => { if (!response.ok) throw new Error("Game data API unavailable"); return response.json(); }), fetch(`${apiBase}/api/sources`).then((response) => { if (!response.ok) throw new Error("Source registry unavailable"); return response.json(); }), fetch(`${apiBase}/api/upgrade-costs`).then((response) => { if (!response.ok) throw new Error("Upgrade cost API unavailable"); return response.json(); })])
      .then(([data, sourceData, costData]) => {
        if (!alive) return;
        const sources = new Map((sourceData.sources || []).map((source) => [source.id, source]));
        const catalog = { ...staticCatalog };
        for (const key of Object.keys(typeMap)) catalog[typeMap[key]] = [];
        for (const row of data.records || []) catalog[typeMap[row.entity_type]]?.push(flatten(row, sources));
        catalog.upgradeCosts = { ...staticUpgradeCosts, transitions: costData.transitions || [] };
        for (const item of catalog.officialUpdates || []) { item.headline = item.name; item.date = item.publicationDate; item.summary = item.summary; }
        setLive(catalog);
      })
      .catch(() => { if (alive) setLive(null); });
    return () => { alive = false; };
  }, []);
  const value = useMemo(() => live || { ...staticCatalog, upgradeCosts: staticUpgradeCosts }, [live]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useGameCatalog() { return useContext(CatalogContext); }
