# SQS Game Intelligence

Independent, evidence-led Mech Arena reference for Square Squad. This directory is the research source of truth; website records should be generated or imported from validated datasets, not retyped into UI components.

## Evidence rules

- Preserve the original source and access date for every claim.
- Use `VERIFIED_OFFICIAL`, `VERIFIED_COMMUNITY`, `PARTIALLY_VERIFIED`, `COMMUNITY_REPORTED`, `OUTDATED`, `UNVERIFIED`, or `MISSING` exactly.
- A record may have verified fields and unverified fields. Never infer that the whole record is verified from one confirmed field.
- Unknown numeric values are `null`, never zero. Keep individual upgrade transitions.
- Keep historical snapshots by game version; do not overwrite older facts.
- Plarium is the authority for official mechanics. Community sources remain clearly attributed as community sources.

## Dataset layout

`data/` contains JSON entity datasets and a source registry. `reports/` contains coverage and missing-data reports. CSV/workbook exports are generated from validated JSON so they cannot become competing sources of truth. Import scripts and database schema belong in the application repository and must reject invalid or duplicate records.

## Record envelope

Each entity uses `id`, `name`, `entityType`, `fields`, `sources`, `gameVersion`, `checkedAt`, and `status`. Each field is represented as `{ value, status, sourceIds, notes }`. Use `null` for unknown values. Upgrade transitions are separate records with explicit from/to rank and level and resource costs.
