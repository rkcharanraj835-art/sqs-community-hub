import Layout from "./components/layout/Layout";
import AppRoutes from "./routes/AppRoutes";
import ScrollToTop from "./components/common/ScrollToTop";
import SeoManager from "./components/common/SeoManager";
import { Toaster } from "react-hot-toast";
import { GameCatalogProvider } from "./data/GameCatalogProvider";

function App() {
  return (
    <GameCatalogProvider><>
    
      <ScrollToTop />
      <SeoManager />
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: "#111827", color: "#f8fafc", border: "1px solid #334155" },
        }}
      />

      <Layout>
        <AppRoutes />
      </Layout>
    </></GameCatalogProvider>
  );
}

export default App;
