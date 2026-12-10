# SQS Community Hub

Square Squad's Mech Arena community site, built with React, Vite, React Router, Firebase, and Supabase.

## Requirements

- Node.js 24.12 or newer (the project uses Firebase JS SDK 13).
- npm.

## Local development

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and fill in the Supabase project URL and public anon key.
3. Run `npm run dev` and open the local URL printed by Vite.

Vite variables beginning with `VITE_` are included in browser code. Only put the Supabase anon/public key there; never use a Supabase service-role key or other server secret.

Member sign-in, feed, profile, and image uploads need Supabase Auth, a `profiles` table, a `posts` table, and `avatars` / `post-images` storage buckets. Configure Google OAuth in Supabase and allow both the local development origin and the deployed site origin in the Supabase redirect URL allowlist. Image validation in the UI is for user feedback; enforce file size, MIME type, and per-user storage paths with Supabase Storage policies.

Public clan, roster, and event pages and the admin tools read/write Firestore. The Firebase web config is a public client config, not a secret. Restrict its API key where applicable and enforce all access in Firestore Security Rules. The admin email check in the browser is not a security boundary. The Firestore and Supabase rules/policies are managed outside this repository and must be reviewed before enabling production writes.

## Useful commands

- `npm run dev` — local development server.
- `npm run lint` — Oxlint.
- `npm test` — the loadout-rule and game-catalog unit tests.
- `npm run build` — production build in `dist/`.
- `npm run preview` — serve the production build locally.

The included automated tests cover the loadout validator and provenance basics. There is not yet a browser-level regression suite. Build and lint checks do not verify OAuth, Firestore/Supabase policies, or all browser interactions.

## Game intelligence

`src/data/gameCatalog.js` is the curated, structured source for the current game index. Every published record carries a source URL, source type, verification status, and last-checked date. The index currently combines community-reported Mech/Weapon lists with selected official records and rules. It is not a complete official database. Unknown stats and item-specific upgrade costs are intentionally omitted. Saved loadout plans and search history stay in the visitor's browser; no player data is sent to a new service.

The `/intel` route provides catalog search, filters, weapon comparison, documented modes, selected official updates, and data-coverage notes. `/planner` checks the documented weapon slot/energy rules and stores valid builds locally. Exact progression costs, a complete Pilot/Implant/map catalog, shared cloud builds, and game-data administration require additional verified records and a reviewed backend authorization design. The existing Firebase admin login is not treated as authorization for Supabase data.

Mech Arena and its trademarks belong to Plarium. This is an independent fan project, not an official Plarium site.

## Deployment

The app is configured for Vercel static hosting and client-side route rewrites. Set the same Supabase public variables in the Vercel project, verify its Node version satisfies `package.json`, and add the production origin to Supabase Auth redirect settings. Review the Vercel headers and the Firebase/Supabase policies against the connected projects before deployment. Changes are not pushed or deployed automatically.
