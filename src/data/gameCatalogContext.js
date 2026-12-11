import { createContext } from "react";
import * as staticCatalog from "./gameCatalog";
import staticUpgradeCosts from "../../SQS_GAME_INTELLIGENCE/08_UPGRADE_COSTS/data.json";

// Owner-maintained repository data is authoritative; no remote API is required.
export const catalog = { ...staticCatalog, upgradeCosts: staticUpgradeCosts };
export const CatalogContext = createContext(catalog);
