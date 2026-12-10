# SQS Community Hub — Project Audit and Delivery Report

**Updated:** 10 December 2026  
**Scope:** Local repository inspection and implementation. No production data was changed; no push or deployment was performed.

## Architecture

- React 19 single-page application, built with Vite 8 and deployed as a static Vercel site.
- React Router 7 handles public and signed-in routes. Public routes now have generated static HTML entry points for crawler metadata; client-side routing remains active after load.
- Tailwind CSS 4, Framer Motion, Lucide, and React Icons provide styling and interaction.
- Firebase Auth/Firestore currently backs admin and several community data tools. Supabase Auth/Postgres/Storage backs the newer member profile, feed, and image flows. This is a dual-backend architecture, not a unified server application.
- There is no server-side authorization layer or checked-in Firebase/Supabase rules or migrations. Effective data access control depends on external project settings.

## Existing pages and features

- Public: Home, About, Events, Rewards, Community, Gallery, Videos, News, and Clan.
- Signed-in: Profile, Feed, and Dashboard, guarded by Supabase session state.
- Admin: Firebase sign-in and dashboard with clan, event, gallery, member, and content management.
- Community content: SQS branding and media, rosters, event and announcement content, rewards information, Mech Arena catalogs, creator links, and community resources.

## Findings and current status

### CRITICAL — external security configuration must be verified

- Admin access checks include a browser-side email allowlist. This is useful for navigation but is **not** a security boundary. Firestore Security Rules must deny unauthorized reads/writes. No rules are present in this repository, so this cannot be verified here.
- Supabase profile, feed, and storage access must be constrained with RLS and Storage policies. Those policies are managed outside this repository. The code cannot prove that users can access only their own private data or that public content is safe to expose.
- OAuth origins, redirect allowlists, Firebase key restrictions, and production environment variables must match the Vercel project configuration.
- `.env` is ignored by Git and remains local. Its values were not displayed or modified. If the keys were ever committed or shared, rotate them in the provider dashboards.

### HIGH — architecture and operational dependencies

- Firebase and Supabase both handle identity or community data. This remains a source of complexity; migrating providers would be a major architecture decision and was not attempted.
- Member profile/feed features require Supabase Auth, `profiles` and `posts` tables, `avatars` and `post-images` buckets, and corresponding RLS/storage policies. The app handles missing client configuration, but cannot create or verify these external resources.
- Admin dashboard operations depend on Firestore collections and rules. No server audit log or server-side admin API exists in this static project.
- Browser-based checks against real provider configuration were not possible from repository inspection. No changes were pushed or deployed.

### MEDIUM — remaining quality/performance work

- Route-level splitting reduced the entry chunk from about **1,275 kB** to **487 kB** minified (145 kB gzip). Firebase remains a separate **567 kB** chunk (170 kB gzip), so Vite still reports a chunk-size warning.
- Some Mech Arena catalog images remain large (several exceed 500 kB). They should be converted to responsive modern formats and loaded only when needed; doing so requires visual review of the existing artwork.
- No automated unit or browser test suite is configured. Build and lint do not validate browser console behavior, keyboard flows, real OAuth, responsive layouts, or backend policies.
- The admin UI does not provide a server-backed audit trail. Add one only with an authorized backend design.

### LOW — follow-up polish

- A small upload utility still prints operational messages to the console. Application errors otherwise use concise context logs and user-facing feedback.
- Verify community data spellings and historical content with maintainers before correcting names or records.

### OPTIONAL ENHANCEMENT

- A tournament registration/bracket system, verified live Discord data, and a public competitive leaderboard are not present. These need a trusted data owner and backend policies before implementation; no sample statistics or fake live data were added.

## Work completed

- **Earlier UI redesign pass:** introduced a restrained charcoal, steel, warm-paper, and chartreuse SQS visual system; replaced the floating pill navigation with a flat responsive command bar; changed display typography to Barlow Condensed; reduced rounded/glass treatments on public content pages; and replaced the Vercel-purple default favicon with an SQS mark. The expanded game-intelligence pass below supersedes the chartreuse accent with the requested blue/violet palette.
- Rebuilt the homepage hero and mech feature panels around existing SQS/Mech Arena artwork. Added an “On the board” panel that reads published Firestore events and shows loading, retryable error, and empty states without inventing schedules or participation figures.
- Corrected the admin route so it reaches its Firebase auth flow rather than requiring a separate Supabase guard. Centralized the admin allowlist and require a verified Firebase email in the client check.
- Added safe handling for missing Supabase configuration and session restoration, clearer profile operations, input/image validation, scoped storage paths, and retryable loading/error states for feed and public data pages.
- Removed fake engagement controls and hardcoded member activity/statistics that were not backed by real data. Added truthful empty states, event links, and registration links only when a valid HTTPS URL is configured.
- Improved admin CRUD feedback, form validation, event management fields, mobile admin navigation, and sign-in/sign-out error reporting.
- Improved mobile navigation semantics and keyboard handling; added focus styles and reduced-motion support. Converted external actions to semantic links where appropriate.
- Added route-level code splitting, page-specific titles/descriptions/canonical/social metadata, `robots.txt`, corrected the sitemap routes, and added a build step that emits static metadata HTML for eight public routes.
- Added Vercel security headers and immutable caching for generated assets. Added `.env.example` and documented provider setup and deployment requirements.
- Updated compatible dependencies, removed unused packages and obsolete duplicate/fake modules, and upgraded Firebase to 13.5.0. No framework or backend migration was performed.

## Verification performed

- `npm run lint`: passes with no reported warnings.
- Production build under Node **24.12.0**: passes; generated static SEO entry pages for eight routes. Vite reports the remaining 567 kB Firebase chunk warning.
- `npm audit --omit=dev`: **0 vulnerabilities** in the production dependency graph at audit time.
- `vercel.json`: parses as valid JSON; generated `/about/index.html` and `/events/index.html` exist in the production output.
- `git diff --check`: no whitespace errors. `.env` is ignored and not tracked.
- Git branch remains `main`. The working tree contained extensive pre-existing user changes before implementation; these were preserved where possible. Review the full working-tree diff before committing.
- No browser interaction, visual regression, accessibility automation, live API, or production configuration test was completed. Do not infer those results from build/lint success.

## Recommended next steps

1. In Firebase, verify Firestore rules deny unauthorized admin writes and protect member data; in Supabase, verify RLS and storage policies scope user data and uploads correctly.
2. Confirm Google OAuth redirect URLs for both local and production origins, Firebase API key restrictions, and Vercel environment variables without exposing secrets.
3. Review the full local diff and run the app in a browser at mobile and desktop sizes. Test sign-in, sign-out, profile editing, uploads, feed behavior, event registration links, and each admin CRUD action against a safe staging backend.
4. Add automated browser/accessibility regression coverage once staging credentials and authoritative test data are available.
5. Consider separately splitting the Firebase chunk and optimizing catalog images after measuring actual user-facing impact.
6. Run the production build and security/configuration checks in Vercel before deployment. This work remains local; deployment is intentionally not performed.

## Game intelligence expansion (10 December 2026)

- Reworked the shared visual direction to graphite/navy with restrained sky-blue and violet accents, following the updated design request.
- Added `/intel`, a searchable and filterable catalog for Mechs, Weapons, a community-maintained Pilot roster (with Nicklas rarity confirmed by Plarium), documented game modes, selected game systems, and curated official update notes. Weapon comparison supports up to four records. Each record links to a source and shows its verification status and review date.
- Added `/planner` for two-slot weapon loadouts. It checks total energy against a player-entered Mech capacity, applies the documented rank-6 second-copy rule for identical 10+ energy weapons, and limits the result to two slots. Players can save up to 20 valid plans in local browser storage, compare two saved plans, load/delete plans, and share a configuration URL.
- Added `tests/loadoutValidation.test.js`; `npm test` now exercises the energy rules, duplicate restriction, slot limit, source fields, and absent unknown stats.
- Added a fan-site disclaimer in the footer and intelligence page. Added the intelligence routes to the sitemap, Vercel static rewrites, and generated page metadata.
- Preserved uncertainty in the data: most listed gear names/grades/roles are community-reported; only selected records and rules have official sources. Mech/weapon combat stats are sparse, the Pilot list is not complete, and no item-level Implant/map catalog or upgrade-cost calculator is presented as complete. Weapon variant energy values are entered by the player when not sourced.
- The new catalog currently lives in a separate structured module, not a managed game database. The static Vercel site has no reviewed game-data write API. The existing Firebase admin session and Supabase member auth are separate systems; neither has been extended to authorize game-catalog edits. Cloud-synced builds, comments/reactions, moderation, and a game-data admin remain unimplemented pending a server-side authorization design.

### New feature verification

- `npm run lint`: passed.
- `npm test` under Node 24.12.0: passed, 10 tests.
- Production build under Node 24.12.0: passed. Vite generated static SEO pages for all 10 public non-home routes. The existing 567 kB Firebase chunk warning and large legacy artwork assets remain.
- Generated Intel and Planner static HTML pages returned the expected route-specific titles when served directly from the production output. The Vercel rewrite configuration points `/intel` and `/planner` to those generated files.
- Browser-level visual, responsive, keyboard, and live-backend verification: not performed in this environment.
