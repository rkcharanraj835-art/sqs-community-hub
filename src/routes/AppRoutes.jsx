import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";

const Home = lazy(() => import("../pages/Home/Home"));
const About = lazy(() => import("../pages/About/About"));
const Events = lazy(() => import("../pages/Events/Events"));
const Rewards = lazy(() => import("../pages/Rewards/Rewards"));
const Community = lazy(() => import("../pages/Community/Community"));
const Gallery = lazy(() => import("../pages/Gallery/Gallery"));
const Videos = lazy(() => import("../pages/Videos/Videos"));
const News = lazy(() => import("../pages/News/News"));
const Clan = lazy(() => import("../pages/Clan/Clan"));
const Intel = lazy(() => import("../pages/Intel/Intel"));
const CompetitiveIntel = lazy(() => import("../pages/Intel/CompetitiveIntel"));
const Planner = lazy(() => import("../pages/Planner/Planner"));
const GameDatabasePage = lazy(() => import("../pages/Database/GameDatabasePage"));
const DatabaseLanding = lazy(() => import("../pages/Database/GameDatabasePage").then((module) => ({ default: module.DatabaseLanding })));
const UpgradeCalculator = lazy(() => import("../pages/Calculators/UpgradeCalculator"));
const CalculatorLanding = lazy(() => import("../pages/Calculators/UpgradeCalculator").then((module) => ({ default: module.CalculatorLanding })));
const ResourcePlanner = lazy(() => import("../pages/Calculators/ResourcePlanner"));
const HangarBuilder = lazy(() => import("../pages/Planner/HangarBuilder"));
const CompareHangars = lazy(() => import("../pages/Planner/HangarBuilder").then((module) => ({ default: module.CompareHangars })));
const NotFound = lazy(() => import("../pages/NotFound/NotFound"));
const Admin = lazy(() => import("../pages/Admin/Admin"));
const AdminLogin = lazy(() => import("../pages/Admin/AdminLogin"));
const GameDataAdmin = lazy(() => import("../pages/Admin/GameDataAdmin"));
const ProfilePage = lazy(() => import("../features/profile/pages/ProfilePage"));
const FeedPage = lazy(() => import("../features/feed/pages/FeedPage"));
const Dashboard = lazy(() => import("../features/dashboard/pages/Dashboard"));

function RouteLoading() {
  return (
    <div
      className="flex min-h-[50vh] items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <span
        className="h-10 w-10 animate-spin rounded-full border-4 border-sky-400 border-t-transparent"
        aria-hidden="true"
      />
      <span className="sr-only">Loading page</span>
    </div>
  );
}

function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoading />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/events" element={<Events />} />
        <Route path="/rewards" element={<Rewards />} />
        <Route path="/community" element={<Community />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/videos" element={<Videos />} />
        <Route path="/news" element={<News />} />
        <Route path="/clan" element={<Clan />} />
        <Route path="/intel" element={<Intel />} />
        <Route path="/planner" element={<Planner />} />
        <Route path="/hangar-builder" element={<HangarBuilder />} />
        <Route path="/builds" element={<HangarBuilder />} />
        <Route path="/compare-builds" element={<CompareHangars />} />
        <Route path="/database" element={<DatabaseLanding />} />
        <Route path="/calculators" element={<CalculatorLanding />} />
        <Route path="/calculators/resources" element={<ResourcePlanner />} />
        <Route path="/calculators/:kind" element={<UpgradeCalculator />} />
        <Route path="/meta" element={<CompetitiveIntel />} />
        <Route path="/tier-lists" element={<CompetitiveIntel />} />
        <Route path="/strategies" element={<CompetitiveIntel />} />
        <Route path="/counters" element={<CompetitiveIntel />} />
        <Route path="/guides" element={<CompetitiveIntel />} />
        {["mechs", "weapons", "pilots", "implants", "mods", "maps", "game-modes", "skins", "currencies", "rarities", "gear-hub", "weapon-categories"].map((category) => (
          <Route key={category} path={`/${category}`} element={<GameDatabasePage category={category} />} />
        ))}
        {["mechs", "weapons", "pilots", "implants", "mods", "maps", "game-modes", "skins", "currencies", "rarities", "gear-hub", "weapon-categories"].map((category) => (
          <Route key={`${category}-detail`} path={`/${category}/:slug`} element={<GameDatabasePage category={category} />} />
        ))}
        <Route path="/admin" element={<AdminLogin />} />
        {/* Admin verifies its Firebase session and allowlist internally. */}
        <Route path="/admin/dashboard" element={<Admin />} />
        <Route path="/admin/game-data" element={<GameDataAdmin />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/feed"
          element={
            <ProtectedRoute>
              <FeedPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
