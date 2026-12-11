# SQS owner data workflow

The public game catalog is static and requires no Flask, MySQL, paid API or API key. Existing Firebase and Supabase community integrations are unchanged and subject to provider quotas. The optional backend directory is retained for reference, not deployed or used by the game catalog.

## Update game data
1. Open `SQS_GAME_INTELLIGENCE` in VS Code and choose the category's `data.json` (Mechs also has `details.json`).
2. Find the item by its stable `id`. Edit the relevant `fields` entry's `value`, evidence `status`, `sourceIds` and notes. Update `checkedAt` and `gameVersion` when known. Preserve IDs so existing saved builds continue to work.
3. Add source records in `00_MASTER_INDEX/data/source-registry.json` when needed. Use null for unknown values, never invented zeroes. Do not label a value verified without supporting evidence.
4. With Node >=24.12 installed, run `npm ci`, then `npm run data:validate`, `npm run data:generate`, `npm run data:csv`, `npm test`, `npm run lint`, `npm run build` and `npm run dev` for local browser checks.
5. Review changes, then commit and push only when ready. Vercel can rebuild from GitHub if configured. No separate database migration is needed.

Do not manually edit `src/data/generatedGameRecords.js`: it is overwritten by the generator. Upgrade transitions are maintained in `08_UPGRADE_COSTS/data.json`; consult its schema. Do not publish secrets in data files.

## Verification and limitations
- Node 22 sandbox: 10 existing unit tests passed; catalog generation, CSV export and data validator succeeded (240 records, 40 sources, zero reported errors/warnings).
- Fixed calculator module scope, removed optional API override from catalog provider, marked unsupported Arboretum mode data missing, adjusted mobile layouts in database/calculators/hangar.
- Full dependency installation blocked by unavailable offline packages and Node version mismatch. Production build, lint and actual browser/mobile testing are not verified. Test 320, 360, 390, 768 and 1440px widths before deployment.
- No exact upgrade transitions recorded. Validator does not establish factual accuracy of all game data. Community auth/security policies and free-tier quotas not verified. No deployment or push performed.
