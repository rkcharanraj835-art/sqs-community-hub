
import { useMemo, useState } from "react";
import { ArrowUpRight, Search, ShieldCheck } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useGameCatalog } from "../../data/useGameCatalog";
import localMechs from "../../data/allMechs";

function getGroups(catalog) {
  return {
    mechs: { label: "Mechs", items: catalog.mechs },
    weapons: { label: "Weapons", items: catalog.weapons },
    pilots: { label: "Pilots", items: catalog.pilots },
    implants: { label: "Implants", items: catalog.implants },
    mods: { label: "Mods", items: catalog.mods },
    maps: { label: "Maps", items: catalog.maps },
    "game-modes": { label: "Game Modes", items: catalog.gameModes },
    skins: { label: "Skins & Cosmetics", items: catalog.skins },
    currencies: { label: "Currencies & Resources", items: catalog.currencies },
    rarities: { label: "Rarity", items: catalog.rarities },
    "gear-hub": { label: "Gear Hub Tiers", items: catalog.gearHubTiers },
    "weapon-categories": {
      label: "Weapon Categories",
      items: catalog.weaponCategories,
    },
  };
}

const mechImages = new Map(
  localMechs.map((item) => [item.name.toLowerCase(), item.image])
);

const statusLabel = (status) =>
  ({
    VERIFIED: "Official source",
    VERIFIED_OFFICIAL: "Official source",
    VERIFIED_COMMUNITY: "Community verified",
    PARTIALLY_VERIFIED: "Partially verified",
    COMMUNITY_REPORTED: "Community reported",
    OUTDATED: "Outdated",
    UNVERIFIED: "Unverified",
    MISSING: "Missing data",
  }[status] || "Evidence needed");

const fieldsFor = (item) =>
  Object.entries(item).filter(
    ([key, value]) =>
      ![
        "id",
        "name",
        "kind",
        "sourceUrl",
        "sourceType",
        "verificationStatus",
        "evidenceStatus",
        "sourceIds",
        "fieldEvidence",
        "lastVerified",
        "gameVersion",
        "verifiedFields",
      ].includes(key) &&
      value !== null &&
      value !== undefined &&
      value !== ""
  );

// Match mech names regardless of capitalization or spaces.
function normalizeMechName(name = "") {
  const normalized = name.toLowerCase().replace(/[^a-z0-9]/g, "");

  const aliases = {
    tailsting: "tailstring",
  };

  return aliases[normalized] || normalized;
}

// Display nested objects and arrays in a readable format.
function formatValue(value) {
  if (value === null || value === undefined || value === "") {
    return "Not recorded";
  }

  if (Array.isArray(value)) {
    return value.length
      ? value.map((item) => formatValue(item)).join(", ")
      : "Not recorded";
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .map(([key, val]) => {
        const formattedKey = key.replace(/([A-Z])/g, " $1");
        return `${formattedKey}: ${formatValue(val)}`;
      })
      .join(" · ");
  }

  return String(value);
}

function formatFieldName(key) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replaceAll("_", " ")
    .replace(/^./, (character) => character.toUpperCase());
}

export function DatabaseLanding() {
  const catalog = useGameCatalog();
  const groups = getGroups(catalog);

  const entries = Object.entries(groups);
  const total = entries.reduce(
    (sum, [, group]) => sum + group.items.length,
    0
  );

  return (
    <main className="min-h-screen bg-[#080b12] pb-20 pt-24 sm:pt-36 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[.24em] text-sky-300">
            SQS · Independent game intelligence
          </p>

          <h1 className="mt-4 text-4xl font-black sm:text-6xl">
            Mech Arena database
          </h1>

          <p className="mt-5 text-base leading-7 text-slate-300">
            Browse the records, inspect their sources, and see where
            information is still missing. Numbers without evidence stay blank.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <span className="border border-white/10 px-3 py-2">
              {total} current records
            </span>

            <Link
              to="/calculators"
              className="border border-sky-300/30 px-3 py-2 text-sky-200"
            >
              Upgrade calculators →
            </Link>
          </div>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {entries.map(([key, group]) => (
            <Link
              key={key}
              to={`/${key}`}
              className="group border border-white/10 bg-[#101725] p-5 transition hover:border-sky-300/40"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest text-slate-400">
                  Catalog
                </span>
                <ArrowUpRight size={16} className="text-sky-300" />
              </div>

              <h2 className="mt-6 text-xl font-bold">{group.label}</h2>

              <p className="mt-2 text-sm text-slate-400">
                {group.items.length
                  ? `${group.items.length} records · evidence shown per item`
                  : "No item records verified yet · placeholders will remain until researched"}
              </p>
            </Link>
          ))}
        </div>

        <p className="mt-10 border-l-2 border-violet-400/70 pl-4 text-sm leading-6 text-slate-400">
          Independent fan project. Mech Arena and related marks belong to
          Plarium; this site is not affiliated with or endorsed by Plarium.
        </p>
      </div>
    </main>
  );
}

export default function GameDatabasePage({ category: categoryProp }) {
  const catalog = useGameCatalog();
  const groups = getGroups(catalog);

  const params = useParams();
  const category = categoryProp || params.category;
  const group = groups[category];
  const slug = params.slug;

  const [query, setQuery] = useState("");
  const [rarity, setRarity] = useState("All rarities");
  const [sort, setSort] = useState("name");
  const [compare, setCompare] = useState([]);

  const selected = slug
    ? group?.items.find(
        (item) => item.id === slug || item.id.endsWith(`-${slug}`)
      )
    : null;

  // Get detailed mech specifications from the central catalog.
  const mechDetails =
    category === "mechs" && selected
      ? catalog.mechDetailsByName?.[normalizeMechName(selected.name)] || null
      : null;

  const mechStats = mechDetails?.stats || null;

  const rarities = [
    ...new Set(group?.items.map((item) => item.rarity).filter(Boolean) || []),
  ].sort();

  const items = useMemo(
    () =>
      (group?.items || [])
        .filter(
          (item) =>
            item.name?.toLowerCase().includes(query.toLowerCase()) &&
            (rarity === "All rarities" || item.rarity === rarity)
        )
        .sort((a, b) =>
          sort === "rarity"
            ? (a.rarity || "").localeCompare(b.rarity || "") ||
              a.name.localeCompare(b.name)
            : a.name.localeCompare(b.name)
        ),
    [group, query, rarity, sort]
  );

  if (!group)
    return (
      <main className="min-h-screen bg-[#080b12] px-4 pt-24 pb-12 text-white sm:px-8">
        <h1>Catalog not found</h1>
        <Link to="/database">Back to database</Link>
      </main>
    );

  if (slug && !selected)
    return (
      <main className="min-h-screen bg-[#080b12] px-4 pt-24 pb-12 text-white sm:px-8">
        <h1>Record not found</h1>
        <Link to={`/${category}`}>Back to {group.label}</Link>
      </main>
    );

  const comparedItems = group.items.filter((item) =>
    compare.includes(item.id)
  );

  const image = selected
    ? mechImages.get(selected.name?.toLowerCase())
    : null;

  const fields = selected ? fieldsFor(selected) : [];

  return (
    <main className="min-h-screen bg-[#080b12] pb-20 pt-24 sm:pt-36 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <Link
          to="/database"
          className="text-sm text-sky-200 hover:underline"
        >
          ← All game data
        </Link>

        {selected ? (
          <>
            <div className="mt-7 grid gap-7 lg:grid-cols-[minmax(0,1fr)_360px]">
              <section>
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-xs font-bold uppercase tracking-[.22em] text-sky-300">
                    {group.label}
                  </p>

                  <span className="border border-white/15 px-2.5 py-1 text-xs text-violet-200">
                    {statusLabel(selected.verificationStatus)}
                  </span>
                </div>

                <h1 className="mt-3 text-4xl font-black sm:text-6xl">
                  {selected.name}
                </h1>

                <p className="mt-4 max-w-2xl text-slate-300">
                  {selected.description ||
                    selected.summary ||
                    "This entry contains only fields currently present in the research record. Missing fields are intentionally not inferred."}
                </p>

                {/* EXISTING RECORD DETAILS */}
                <div className="mt-8 border border-white/10 bg-[#101725] p-5">
                  <h2 className="font-bold">Record details</h2>

                  {fields.length ? (
                    <dl className="mt-4 divide-y divide-white/10">
                      {fields.map(([key, value]) => {
                        const evidence = selected.fieldEvidence?.[key];

                        return (
                          <div
                            key={key}
                            className="flex justify-between gap-5 py-3 text-sm"
                          >
                            <dt className="capitalize text-slate-400">
                              {formatFieldName(key)}

                              {evidence && (
                                <span className="mt-1 block text-[10px] text-violet-200">
                                  {statusLabel(evidence.status)}

                                  {evidence.sourceUrl && (
                                    <>
                                      {" · "}
                                      <a
                                        href={evidence.sourceUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="underline"
                                      >
                                        source
                                      </a>
                                    </>
                                  )}
                                </span>
                              )}
                            </dt>

                            <dd className="max-w-[65%] text-right text-slate-100">
                              {formatValue(value)}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  ) : (
                    <p className="mt-3 text-sm text-slate-400">
                      No item statistics have been verified for this record.
                    </p>
                  )}
                </div>

                {/* NEW MECH SPECIFICATIONS SECTION */}
                {category === "mechs" && (
                  <div className="mt-6 border border-sky-300/20 bg-[#101725] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[.2em] text-sky-300">
                          SQS Game Intelligence
                        </p>

                        <h2 className="mt-2 text-xl font-bold">
                          Mech Specifications
                        </h2>
                      </div>

                      <span className="border border-white/10 px-3 py-1 text-xs text-slate-400">
                        {mechStats
                          ? `${Object.keys(mechStats).length} specifications`
                          : "Research pending"}
                      </span>
                    </div>

                    {mechStats && Object.keys(mechStats).length > 0 ? (
                      <dl className="mt-5 divide-y divide-white/10">
                        {Object.entries(mechStats).map(([key, value]) => (
                          <div
                            key={key}
                            className="flex flex-col justify-between gap-2 py-4 text-sm sm:flex-row sm:gap-5"
                          >
                            <dt className="font-medium capitalize text-slate-400">
                              {formatFieldName(key)}
                            </dt>

                            <dd className="max-w-full break-words text-slate-100 sm:max-w-[65%] sm:text-right">
                              {formatValue(value)}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <p className="mt-4 text-sm leading-6 text-slate-400">
                        Detailed specifications for this mech have not been
                        added to the research database yet.
                      </p>
                    )}

                    {mechDetails?.sourceUrl && (
                      <a
                        href={mechDetails.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-5 inline-flex items-center gap-2 text-sm text-sky-200 underline"
                      >
                        View specification source
                        <ArrowUpRight size={14} />
                      </a>
                    )}
                  </div>
                )}
              </section>

              <aside className="space-y-4">
                <div className="flex aspect-[4/3] items-center justify-center overflow-hidden border border-white/10 bg-[#101725]">
                  {image ? (
                    <img
                      src={image}
                      alt={`${selected.name} artwork`}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-slate-500">
                      <div className="mx-auto mb-3 grid h-14 w-14 place-items-center border border-dashed border-slate-600 text-2xl">
                        ＋
                      </div>
                      <p className="text-sm">Artwork placeholder</p>
                    </div>
                  )}
                </div>

                <div className="border border-white/10 bg-[#101725] p-5">
                  <h2 className="flex items-center gap-2 font-bold">
                    <ShieldCheck size={16} className="text-sky-300" />
                    Evidence
                  </h2>

                  <p className="mt-3 text-sm text-slate-300">
                    Status: {statusLabel(selected.verificationStatus)}
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    Checked: {selected.lastVerified || "Not recorded"} ·
                    Version: {selected.gameVersion || "Not recorded"}
                  </p>

                  {selected.sourceUrl && (
                    <a
                      href={selected.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-sm text-sky-200 underline"
                    >
                      {selected.sourceType || "Open source"}
                      <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>

                <Link
                  to="/calculators"
                  className="block border border-sky-300/30 p-4 text-center text-sm font-semibold text-sky-200 hover:bg-sky-300/10"
                >
                  Check upgrade calculator availability
                </Link>
              </aside>
            </div>
          </>
        ) : (
          <>
            <div className="mt-7 flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.22em] text-sky-300">
                  SQS Game Intelligence
                </p>

                <h1 className="mt-2 text-4xl font-black sm:text-5xl">
                  {group.label}
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                  Search, filter, and compare available records. Evidence
                  status belongs to each record; blank data is not zero.
                </p>
              </div>

              <div className="text-sm text-slate-400">
                {group.items.length} records
              </div>
            </div>

            <div className="mt-7 grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_180px]">
              <label className="flex items-center gap-3 border border-white/10 bg-[#101725] px-4">
                <Search size={17} className="text-slate-400" />

                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={`Search ${group.label.toLowerCase()}…`}
                  className="min-h-12 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-500"
                />
              </label>

              <select
                value={rarity}
                onChange={(event) => setRarity(event.target.value)}
                className="min-h-12 border border-white/10 bg-[#101725] px-3 text-sm text-slate-200"
              >
                <option>All rarities</option>

                {rarities.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>

              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="min-h-12 border border-white/10 bg-[#101725] px-3 text-sm text-slate-200"
              >
                <option value="name">Sort: Name</option>
                <option value="rarity">Sort: Rarity</option>
              </select>
            </div>

            {comparedItems.length > 1 && (
              <div className="mt-5 overflow-x-auto border border-sky-300/20 bg-[#0d1422] p-4">
                <h2 className="mb-3 font-bold">
                  Comparison · {comparedItems.length}
                </h2>

                <div className="flex gap-5">
                  {comparedItems.map((item) => (
                    <div key={item.id} className="min-w-36">
                      <strong>{item.name}</strong>

                      <p className="mt-1 text-xs text-slate-400">
                        {item.rarity || "Rarity not sourced"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {items.length ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => {
                  const itemImage = mechImages.get(
                    item.name?.toLowerCase()
                  );

                  return (
                    <article
                      key={item.id}
                      className="overflow-hidden border border-white/10 bg-[#101725] transition hover:border-sky-300/35"
                    >
                      <Link
                        to={`/${category}/${item.id.replace(/^[^-]+-/, "")}`}
                        className="block"
                      >
                        <div className="flex h-36 items-center justify-center bg-[#0b111c]">
                          {itemImage ? (
                            <img
                              src={itemImage}
                              alt=""
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <span className="text-xs text-slate-600">
                              Artwork placeholder
                            </span>
                          )}
                        </div>

                        <div className="p-4">
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="font-bold">{item.name}</h2>

                            <span className="text-[10px] text-slate-400">
                              {item.rarity || "—"}
                            </span>
                          </div>

                          <p className="mt-2 line-clamp-2 min-h-10 text-xs text-slate-400">
                            {item.role ||
                              item.category ||
                              item.summary ||
                              "Details not sourced yet."}
                          </p>

                          <span className="mt-3 inline-block border border-white/10 px-2 py-1 text-[10px] text-violet-200">
                            {statusLabel(item.verificationStatus)}
                          </span>
                        </div>
                      </Link>

                      <label className="flex cursor-pointer items-center gap-2 border-t border-white/10 px-4 py-3 text-xs text-slate-400">
                        <input
                          type="checkbox"
                          checked={compare.includes(item.id)}
                          onChange={(event) =>
                            setCompare((value) =>
                              event.target.checked
                                ? [...value.slice(-2), item.id]
                                : value.filter((id) => id !== item.id)
                            )
                          }
                        />
                        Add to compare
                      </label>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-8 border border-dashed border-white/15 p-10 text-center text-slate-400">
                {group.items.length
                  ? "No records match those filters."
                  : `No verified ${group.label.toLowerCase()} records yet. The database will show a placeholder until sourced data is reviewed.`}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
