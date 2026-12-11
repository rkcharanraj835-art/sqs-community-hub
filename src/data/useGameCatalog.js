import { useContext } from "react";
import { CatalogContext } from "./gameCatalogContext";

export function useGameCatalog() {
  return useContext(CatalogContext);
}
