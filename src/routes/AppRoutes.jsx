
import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";

// Main pages
const Home = lazy(() => import("../pages/Home/Home"));
const About = lazy(() => import("../pages/About/About"));
const Events = lazy(() => import("../pages/Events/Events"));
const Rewards = lazy(() => import("../pages/Rewards/Rewards"));
const Community = lazy(() => import("../pages/Community/Community"));
const Gallery = lazy(() => import("../pages/Gallery/Gallery"));
const Videos = lazy(() => import("../pages/Videos/Videos"));
const Skin = lazy(() => import("../pages/Skin/Skin"));
const Clan = lazy(() => import("../pages/Clan/Clan"));

// Unified Game Intelligence
const Intel = lazy(() => import("../pages/Intel/Intel"));

// Competitive Intelligence
const CompetitiveIntel = lazy(() =>
  import("../pages/Intel/CompetitiveIntel")
);

// Planner
const Planner = lazy(() => import("../pages/Planner/Planner"));

const HangarBuilder = lazy(() =>
  import("../pages/Planner/HangarBuilder")
);

const CompareHangars = lazy(() =>
  import("../pages/Planner/HangarBuilder").then((module) => ({
    default: module.CompareHangars,
  }))
);

// Calculators
const UpgradeCalculator = lazy(() =>
  import("../pages/Calculators/UpgradeCalculator")
);

const CalculatorLanding = lazy(() =>
  import("../pages/Calculators/UpgradeCalculator").then((module) => ({
    default: module.CalculatorLanding,
  }))
);

const ResourcePlanner = lazy(() =>
  import("../pages/Calculators/ResourcePlanner")
);

// Authentication and user features
const NotFound = lazy(() =>
  import("../pages/NotFound/NotFound")
);

const ProfilePage = lazy(() =>
  import("../features/profile/pages/ProfilePage")
);

const FeedPage = lazy(() =>
  import("../features/feed/pages/FeedPage")
);

const Dashboard = lazy(() =>
  import("../features/dashboard/pages/Dashboard")
);

// Game Intelligence categories
const DATABASE_CATEGORIES = [
  "mechs",
  "weapons",
  "pilots",
  "implants",
  "mods",
  "maps",
  "game-modes",
  "skins",
  "currencies",
  "rarities",
  "gear-hub",
  "weapon-categories",
];

// Loading screen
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

        {/* Main pages */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/events" element={<Events />} />
        <Route path="/rewards" element={<Rewards />} />
        <Route path="/community" element={<Community />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/videos" element={<Videos />} />
        <Route path="/skin" element={<Skin />} />
        <Route path="/clan" element={<Clan />} />

        {/* ================================= */}
        {/* UNIFIED GAME INTELLIGENCE */}
        {/* ================================= */}

        {/* Main Game Intelligence page */}
        <Route
          path="/intel"
          element={<Intel />}
        />

        {/* Old database landing URL */}
        <Route
          path="/database"
          element={<Intel />}
        />

        {/* Game Intelligence category pages */}
        {DATABASE_CATEGORIES.map((category) => (
          <Route
            key={category}
            path={`/${category}`}
            element={
              <Intel initialCategory={category} />
            }
          />
        ))}

        {/* Individual category record URLs */}
        {DATABASE_CATEGORIES.map((category) => (
          <Route
            key={`${category}-detail`}
            path={`/${category}/:slug`}
            element={
              <Intel initialCategory={category} />
            }
          />
        ))}

        {/* ================================= */}
        {/* COMPETITIVE INTELLIGENCE */}
        {/* ================================= */}

        <Route
          path="/meta"
          element={<CompetitiveIntel />}
        />

        <Route
          path="/tier-lists"
          element={<CompetitiveIntel />}
        />

        <Route
          path="/strategies"
          element={<CompetitiveIntel />}
        />

        <Route
          path="/counters"
          element={<CompetitiveIntel />}
        />

        <Route
          path="/guides"
          element={<CompetitiveIntel />}
        />

        {/* ================================= */}
        {/* PLANNER */}
        {/* ================================= */}

        <Route
          path="/planner"
          element={<Planner />}
        />

        <Route
          path="/hangar-builder"
          element={<HangarBuilder />}
        />

        <Route
          path="/builds"
          element={<HangarBuilder />}
        />

        <Route
          path="/compare-builds"
          element={<CompareHangars />}
        />

        {/* ================================= */}
        {/* CALCULATORS */}
        {/* ================================= */}

        <Route
          path="/calculators"
          element={<CalculatorLanding />}
        />

        <Route
          path="/calculators/resources"
          element={<ResourcePlanner />}
        />

        <Route
          path="/calculators/:kind"
          element={<UpgradeCalculator />}
        />

        {/* ================================= */}
        {/* PROTECTED USER PAGES */}
        {/* ================================= */}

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

        {/* ================================= */}
        {/* 404 */}
        {/* ================================= */}

        <Route
          path="*"
          element={<NotFound />}
        />

      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
