# SQS Community Hub — Development Progress

## Current development direction
- Keep the existing React 19 + Vite + React Router + Tailwind application.
- Prioritize mobile usability.
- Keep Mech Arena intelligence owner-maintained in repository JSON/CSV files.
- Do not require a paid API, paid database, Flask service, or MySQL service for the game catalog.
- Preserve existing Firebase/Supabase community integrations unless separately reviewed.

## Work completed in this pass
- Split the catalog context, provider, and hook into separate modules to avoid mixing component and hook exports.
- Updated catalog consumers to import the dedicated `useGameCatalog` hook.
- Fixed Hangar Builder's memoization dependencies so catalog changes are reflected in computed weapon-energy totals.
- Removed an unused parameter from the Hangar Builder select helper.
- Made share-link copying handle unavailable clipboard APIs without throwing an unhandled error.

## Verification
- `npm test`: 10/10 tests passed using the available Node 22 runtime.
- `npm run data:validate`: 240 records; 0 validation errors; 0 warnings.
- Full lint/build verification is pending because this environment runs Node 22 and the project declares Node >=24.12.0. Dependency installation did not complete in this environment.
- The developer should run lint and production build locally with Node >=24.12.0 before accepting these changes.

## Remaining priorities
1. Verify clean install, lint, tests, and production build on supported Node.
2. Perform a page-by-page mobile audit (320px, 360px, 390px, 430px, tablet, desktop).
3. Fix responsive issues based on observed pages, not speculative global overrides.
4. Improve owner data editing guide and schema validation for each game-data category.
5. Research and populate missing stats/costs only with traceable evidence; preserve unknown values.
6. Verify auth rules, database policies, and Vercel deployment configuration.

## Safety
- No production deployment or Git push performed.
- No credentials or environment files included in this handover.
