# Data quality and missing-data report

Generated 2026-12-11T14:04:08.448Z. These counts describe captured repository records only. They are not claims of exhaustive game coverage.

## Coverage

- Captured records: 240
- Entire-record verified: 76 (31.7%)
- Field evidence entries: 1022
- Verified field entries: 217 (21.2%)
- Sources in registry: 40
- Exact upgrade transitions: 0

| Entity | Captured records | Verified records across all types |
|---|---:|---:|
| currency | 11 | 10 |
| gameMode | 6 | 0 |
| gameUpdate | 3 | 3 |
| gearHubTier | 8 | 1 |
| implant | 5 | 0 |
| map | 48 | 45 |
| mech | 47 | 0 |
| mod | 7 | 0 |
| pilot | 36 | 0 |
| rarity | 5 | 5 |
| skin | 1 | 0 |
| weapon | 54 | 3 |
| weaponCategory | 9 | 9 |

## Missing required fields

- **gameMode:** 6 records have one or more missing required fields. description (6), rules (6), playerCount (6), maps (6)
- **implant:** 5 records have one or more missing required fields. levelProgression (5)
- **map:** 48 records have one or more missing required fields. environment (45), objectives (48), tacticalNotes (48), availableModes (1)
- **mech:** 47 records have one or more missing required fields. energyCapacity (47), health (47), speed (47), weaponSlots (47), ability (47)
- **mod:** 7 records have one or more missing required fields. levelEffects (7), healthOrProtectionStatistics (7)
- **pilot:** 36 records have one or more missing required fields. ability (36), implantSlots (36), rankProgression (36), levelProgression (36)
- **skin:** 1 records have one or more missing required fields. acquisition (1)
- **weapon:** 54 records have one or more missing required fields. energyCapacity (54), damagePerShot (54), magazine (54), reloadSeconds (54), optimalRange (54), maxRange (54)

## High priority missing information

- Exact Mech and Weapon rank/level costs, item by item, including each Weapon energy variant: no exact transition rows recorded.
- Pilot-specific rank/level costs and Implant/MOD level requirements and prices: no exact transition rows recorded.
- Actual Gear Hub tier unlock thresholds: unavailable in the inspected official Market article; tier count is documented, thresholds remain null.
- Comprehensive official artwork, item release dates, and complete historical balance ledger: incomplete.
- Full map objective/spawn geometry and historical/current availability for all modes: incomplete.
- Authenticated deployment configuration and live MySQL instance: not configured in this repository.

## Registry entries needing review

- plarium-support: UNVERIFIED — Registry seed only; individual pages must be inspected before citing claims.
- official-discord: UNVERIFIED — Public announcements only; do not bypass membership or private permissions.
- official-youtube: UNVERIFIED — Registry seed only; videos must be inspected before citing claims.
- wiki-gg: UNVERIFIED — Community-maintained; never label as official.
- fandom: UNVERIFIED — Community-maintained; verify numerical values independently.
- reddit: UNVERIFIED — Public subreddit page inspected for upgrade cost links. Community posts point to spreadsheets and discuss stale values; no costs imported from the Reddit thread.
- source-mecharena-wiki-gg-wiki-mechs: UNVERIFIED — Imported from the pre-existing application catalog; inspect source and claims before upgrading confidence.
- source-mecharena-support-plarium-com-hc-en-us-articles-29884742867484-what-is: UNVERIFIED — Imported from the pre-existing application catalog; inspect source and claims before upgrading confidence.
- source-company-plarium-com-en-articles-mech-arena-launches-winter-season-fros: UNVERIFIED — Imported from the pre-existing application catalog; inspect source and claims before upgrading confidence.
- source-mecharena-wiki-gg-wiki-weapons: UNVERIFIED — Imported from the pre-existing application catalog; inspect source and claims before upgrading confidence.
- source-forum-plarium-com-mech-arena-854-news-43691-rebalance-5th-wave-: UNVERIFIED — Imported from the pre-existing application catalog; inspect source and claims before upgrading confidence.
- source-www-youtube-com-watch-v-8kp6a-n-ck0: UNVERIFIED — Imported from the pre-existing application catalog; inspect source and claims before upgrading confidence.
- source-www-mmobs-com-mech-arena-weapons-arc-torrent-: UNVERIFIED — Imported from the pre-existing application catalog; inspect source and claims before upgrading confidence.
- source-mecharena-support-plarium-com-hc-en-us-articles-29727462921244-how-to-: UNVERIFIED — Imported from the pre-existing application catalog; inspect source and claims before upgrading confidence.
- source-forum-plarium-com-mech-arena-854-news-43755-release-notes-3-460-: UNVERIFIED — Imported from the pre-existing application catalog; inspect source and claims before upgrading confidence.
- source-mecharena-wiki-gg-wiki-pilots: UNVERIFIED — Imported from the pre-existing application catalog; inspect source and claims before upgrading confidence.
- source-company-plarium-en-articles-mech-arena-launches-winter-season-frosty-faire-: UNVERIFIED — Existing app record points here; page not re-inspected during current pass.
- source-forum-plarium-com-mech-arena-854-news-43870-release-notes-3-500-: UNVERIFIED — Existing app record points here; page not re-inspected during current pass.
- source-mecharena-gameplay-overview: UNVERIFIED — Previously used by the app for progression/loadout rules. Not an official Plarium domain and not inspected during this research pass.

## Validation results

- Invalid numeric values: 0
- Validation errors: 0
- Warnings: 0
- Community and editorial records remain labeled separately from official facts. Null means unknown or uncaptured, never zero.
