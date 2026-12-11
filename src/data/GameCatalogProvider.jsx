import { CatalogContext, catalog } from "./gameCatalogContext";

export function GameCatalogProvider({ children }) {
  return (
    <CatalogContext.Provider value={catalog}>
      {children}
    </CatalogContext.Provider>
  );
}