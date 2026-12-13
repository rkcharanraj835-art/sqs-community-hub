import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowUpRight,
  BookOpen,
  Check,
  LayoutGrid,
  List,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { useGameCatalog } from "../../data/useGameCatalog";
import {
  dataCoverage,
  mechDetailsByName,
  officialRules,
  officialUpdates,
  progressionRules,
} from "../../data/gameCatalog";
import localMechAssets from "../../data/allMechs";

/* -------------------------------------------------------------------------- */
/*  Constants                                                                 */
/* -------------------------------------------------------------------------- */

const CATEGORIES = [
  { id: "all", label: "All entries" },
  { id: "mechs", label: "Mechs" },
  { id: "weapons", label: "Weapons" },
  { id: "pilots", label: "Pilots" },
  { id: "implants", label: "Implants" },
  { id: "mods", label: "Mods" },
  { id: "maps", label: "Maps" },
  { id: "game-modes", label: "Game Modes" },
  { id: "skins", label: "Skins" },
  { id: "currencies", label: "Currencies" },
  { id: "rarities", label: "Rarities" },
  { id: "gear-hub", label: "Gear Hub" },
  { id: "weapon-categories", label: "Weapon Categories" },
  { id: "news", label: "News & Updates" },
];

const RARITY_ORDER = ["Common", "Uncommon", "Rare", "Epic", "Legendary"];

const RARITY_STYLE = {
  Common: "bg-slate-500/90 text-white",
  Uncommon: "bg-emerald-500/90 text-black",
  Rare: "bg-sky-500/90 text-black",
  Epic: "bg-violet-500/90 text-white",
  Legendary: "bg-amber-400 text-black",
};

const KIND_STYLE = {
  Mech: { text: "text-sky-300", tint: "from-sky-500/25" },
  Weapon: { text: "text-orange-300", tint: "from-orange-500/25" },
  Pilot: { text: "text-emerald-300", tint: "from-emerald-500/25" },
  Implant: { text: "text-violet-300", tint: "from-violet-500/25" },
  Mod: { text: "text-fuchsia-300", tint: "from-fuchsia-500/25" },
  Map: { text: "text-teal-300", tint: "from-teal-500/25" },
  "Game Mode": { text: "text-rose-300", tint: "from-rose-500/25" },
  Skin: { text: "text-amber-300", tint: "from-amber-500/25" },
  Currency: { text: "text-yellow-300", tint: "from-yellow-500/25" },
  Rarity: { text: "text-pink-300", tint: "from-pink-500/25" },
  "Gear Hub": { text: "text-indigo-300", tint: "from-indigo-500/25" },
  "Weapon Category": { text: "text-orange-300", tint: "from-orange-500/25" },
  "Game System": { text: "text-cyan-300", tint: "from-cyan-500/25" },
  News: { text: "text-slate-300", tint: "from-slate-400/20" },
};

const DEFAULT_KIND = { text: "text-slate-300", tint: "from-slate-400/20" };

const PAGE_SIZE = 30;
const MAX_COMPARE = 4;

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";

const selectClass =
  "min-h-11 w-full rounded-lg border border-white/10 bg-[#111827] px-3 text-sm text-white outline-none focus:border-sky-300/60";

const hiddenFields = [
  "id",
  "name",
  "kind",
  "image",
  "imageUrl",
  "sourceUrl",
  "sourceType",
  "verificationStatus",
  "evidenceStatus",
  "sourceIds",
  "fieldEvidence",
  "lastVerified",
  "gameVersion",
  "verifiedFields",
];

const localImages = new Map(
  localMechAssets.map((item) => [item.name.trim().toLowerCase(), item.image])
);

const css = `
@keyframes sqs-sheet-up { from { transform: translateY(28px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes sqs-sheet-in { from { transform: translateX(36px); opacity: 0; } to { transform: none; opacity: 1; } }
dialog.sqs-sheet[open] { animation: sqs-sheet-up .22s ease-out; }
@media (min-width: 768px) { dialog.sqs-side[open] { animation-name: sqs-sheet-in; } }
@media (prefers-reduced-motion: reduce) { dialog.sqs-sheet[open] { animation: none; } }
`;

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

function getStatus(status) {
  return (
    {
      VERIFIED: "Officially verified",
      VERIFIED_OFFICIAL: "Officially verified",
      VERIFIED_COMMUNITY: "Community verified",
      PARTIALLY_VERIFIED: "Partially verified",
      COMMUNITY_REPORTED: "Community reported",
      OUTDATED: "Outdated",
      UNVERIFIED: "Unverified",
      MISSING: "Missing data",
    }[status] || "Evidence needed"
  );
}

function getStatusColor(status) {
  if (
    status === "VERIFIED" ||
    status === "VERIFIED_OFFICIAL" ||
    status === "VERIFIED_COMMUNITY"
  ) {
    return "border-sky-300/30 bg-sky-300/10 text-sky-200";
  }

  if (status === "PARTIALLY_VERIFIED") {
    return "border-amber-300/30 bg-amber-300/10 text-amber-200";
  }

  return "border-violet-300/25 bg-violet-300/10 text-violet-200";
}

function getFields(item) {
  return Object.entries(item || {}).filter(
    ([key, value]) =>
      !hiddenFields.includes(key) &&
      value !== null &&
      value !== undefined &&
      value !== ""
  );
}

function normalizeItems(items, kind) {
  return (items || []).map((item) => ({ ...item, kind }));
}

const entryKey = (item) => `${item.kind}:${item.id ?? item.name}`;

function getImage(item) {
  if (item.kind === "Mech") {
    return localImages.get(String(item.name || "").trim().toLowerCase()) || null;
  }

  return typeof item.image === "string" ? item.image : null;
}

function humanize(label) {
  return String(label)
    .replaceAll("_", " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2");
}

function formatValue(value) {
  if (Array.isArray(value)) return value.map(formatValue).join(", ");

  if (value && typeof value === "object") {
    return Object.entries(value)
      .map(([key, inner]) => `${humanize(key)}: ${formatValue(inner)}`)
      .join(" ┬╖ ");
  }

  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return value.toLocaleString();

  return String(value);
}

const searchCache = new WeakMap();

function getSearchText(item) {
  let text = searchCache.get(item);

  if (text === undefined) {
    text = [
      item.name,
      item.kind,
      item.rarity,
      item.role,
      item.category,
      item.description,
      item.summary,
      item.objective,
      item.ability,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    searchCache.set(item, text);
  }

  return text;
}

const byName = (a, b) =>
  String(a.name || "").localeCompare(String(b.name || ""));

const rarityRank = (rarity) => {
  const index = RARITY_ORDER.indexOf(rarity);
  return index === -1 ? RARITY_ORDER.length : index;
};

const timeOf = (item) => Date.parse(item.date) || 0;

function readRecentSearches() {
  try {
    const saved = JSON.parse(
      window.localStorage.getItem("sqs-intel-searches") || "[]"
    );

    return Array.isArray(saved)
      ? saved.filter((item) => typeof item === "string").slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

/* -------------------------------------------------------------------------- */
/*  Small components                                                          */
/* -------------------------------------------------------------------------- */

function RarityChip({ rarity, className = "" }) {
  if (!rarity) return null;

  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
        RARITY_STYLE[rarity] || "bg-slate-600 text-white"
      } ${className}`}
    >
      {rarity}
    </span>
  );
}

function VerificationBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${getStatusColor(
        status
      )}`}
    >
      <ShieldCheck aria-hidden="true" size={12} />
      {getStatus(status)}
    </span>
  );
}

function Thumb({ item, className = "" }) {
  const image = getImage(item);
  const style = KIND_STYLE[item.kind] || DEFAULT_KIND;

  return (
    <div
      className={`flex items-center justify-center overflow-hidden bg-gradient-to-br ${style.tint} to-[#0a0f1a] ${className}`}
    >
      {image ? (
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          draggable="false"
          className="h-full w-full object-contain p-2"
        />
      ) : (
        <span
          aria-hidden="true"
          className={`font-orbitron text-2xl font-black ${style.text} opacity-60`}
        >
          {String(item.name || "?").slice(0, 2).toUpperCase()}
        </span>
      )}
    </div>
  );
}

function CompareToggle({ item, compared, onCompare, className }) {
  return (
    <button
      type="button"
      onClick={() => onCompare(item)}
      aria-pressed={compared}
      aria-label={`${compared ? "Remove" : "Add"} ${item.name} ${
        compared ? "from" : "to"
      } comparison`}
      className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur transition ${focusRing} ${
        compared
          ? "border-sky-300 bg-sky-300 text-black"
          : "border-white/20 bg-black/50 text-white hover:bg-white/20"
      } ${className}`}
    >
      {compared ? (
        <Check aria-hidden="true" size={16} />
      ) : (
        <Plus aria-hidden="true" size={16} />
      )}
    </button>
  );
}

function subLine(item) {
  return item.role || item.category || item.date || item.summary || "Game record";
}

function EntryCard({ item, selected, compared, onSelect, onCompare }) {
  const style = KIND_STYLE[item.kind] || DEFAULT_KIND;

  return (
    <li
      className={`relative min-w-0 overflow-hidden rounded-xl border bg-[#0f1624] transition hover:-translate-y-0.5 hover:border-sky-300/40 ${
        selected ? "border-sky-300/70" : "border-white/10"
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(item)}
        className={`block w-full text-left ${focusRing}`}
      >
        <div className="relative">
          <Thumb item={item} className="aspect-[4/3] w-full" />
          <RarityChip rarity={item.rarity} className="absolute left-2 top-2" />
        </div>

        <div className="p-3">
          <p className={`text-[10px] font-bold uppercase tracking-widest ${style.text}`}>
            {item.kind}
          </p>
          <h3 className="mt-1 truncate font-bold text-white">{item.name}</h3>
          <p className="mt-0.5 truncate text-xs text-slate-400">{subLine(item)}</p>
        </div>
      </button>

      {item.kind === "Weapon" && (
        <CompareToggle
          item={item}
          compared={compared}
          onCompare={onCompare}
          className="absolute right-2 top-2"
        />
      )}
    </li>
  );
}

function EntryRow({ item, selected, compared, onSelect, onCompare }) {
  const style = KIND_STYLE[item.kind] || DEFAULT_KIND;

  return (
    <li className={`flex items-center gap-2 pr-2 ${selected ? "bg-sky-300/10" : ""}`}>
      <button
        type="button"
        onClick={() => onSelect(item)}
        className={`flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-left hover:bg-white/[0.04] ${focusRing}`}
      >
        <Thumb item={item} className="h-11 w-11 shrink-0 rounded-lg" />

        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-white">
            {item.name}
          </span>
          <span className="block truncate text-xs text-slate-400">
            <span className={style.text}>{item.kind}</span>
            {" ┬╖ "}
            {subLine(item)}
          </span>
        </span>

        <RarityChip rarity={item.rarity} className="hidden shrink-0 sm:inline-block" />
      </button>

      {item.kind === "Weapon" && (
        <CompareToggle item={item} compared={compared} onCompare={onCompare} />
      )}
    </li>
  );
}

/* -------------------------------------------------------------------------- */
/*  Sheet (native dialog: bottom sheet on mobile, drawer / modal on PC)       */
/* -------------------------------------------------------------------------- */

function Sheet({ open, onClose, label, variant = "side", children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [open]);

  const layout =
    variant === "side"
      ? "sqs-side fixed inset-x-0 bottom-0 top-auto max-h-[88dvh] rounded-t-2xl border-t md:inset-y-0 md:left-auto md:right-0 md:h-full md:max-h-none md:w-[30rem] md:rounded-none md:border-l md:border-t-0"
      : "fixed inset-x-0 bottom-0 top-auto max-h-[88dvh] rounded-t-2xl border-t md:inset-0 md:m-auto md:h-fit md:max-h-[85dvh] md:max-w-4xl md:rounded-2xl md:border";

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`sqs-sheet m-0 w-full max-w-none overflow-y-auto overscroll-contain border-white/10 bg-[#0e1522] p-0 text-white backdrop:bg-black/70 ${layout}`}
    >
      {open && children}
    </dialog>
  );
}

function SheetHeader({ eyebrow, eyebrowClass = "text-sky-300", title, onClose }) {
  return (
    <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-white/10 bg-[#0e1522]/95 px-5 py-4 backdrop-blur">
      <div className="min-w-0">
        <p className={`text-[11px] font-bold uppercase tracking-widest ${eyebrowClass}`}>
          {eyebrow}
        </p>
        <h2 className="mt-1 break-words font-orbitron text-2xl font-black leading-tight">
          {title}
        </h2>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-slate-300 hover:bg-white/10 hover:text-white ${focusRing}`}
      >
        <X aria-hidden="true" size={20} />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Details                                                                   */
/* -------------------------------------------------------------------------- */

function FieldList({ fields }) {
  if (fields.length === 0) return null;

  return (
    <dl className="divide-y divide-white/10 border-y border-white/10">
      {fields.map(([label, value]) => (
        <div
          key={label}
          className="flex items-baseline justify-between gap-4 py-3 text-sm"
        >
          <dt className="shrink-0 capitalize text-slate-400">{humanize(label)}</dt>
          <dd className="min-w-0 break-words text-right text-slate-100">
            {formatValue(value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function DetailsPanel({ item, onClose }) {
  const style = KIND_STYLE[item.kind] || DEFAULT_KIND;
  const image = getImage(item);
  const isMech = item.kind === "Mech";
  const mech = isMech ? mechDetailsByName[item.name] : null;
  const stats = mech?.stats;
  const source = isMech ? mech?.sourceUrl || item.sourceUrl : item.sourceUrl;

  const intro =
    stats?.abilitySummary || item.description || item.summary || item.objective;

  const tiles = stats
    ? [
        ["Speed", stats.speedKph ? `${stats.speedKph} km/h` : null],
        [
          "Energy",
          stats.energyCapacity
          ? `${stats.energyCapacity.min}\u2013${stats.energyCapacity.max}`
          : null,
        ],
        ["Health R1 / L1", stats.health?.rank1Level1?.toLocaleString()],
        ["Health R6 / L7", stats.health?.rank6Level7?.toLocaleString()],
        ["Cooldown", stats.cooldownSeconds ? `${stats.cooldownSeconds} s` : null],
        ["Duration", stats.durationSeconds ? `${stats.durationSeconds} s` : null],
      ].filter(([, value]) => value)
    : [];

  const skip = ["description", "summary", "objective"];
  if (isMech) skip.push("ability");

  const fields = [
    ...(isMech && (stats?.ability || item.ability)
      ? [["Ability", stats?.ability || item.ability]]
      : []),
    ...getFields(item)
      .filter(([key]) => !skip.includes(key))
      .map(([key, value]) =>
        key === "energyCost" ? ["Energy", `${value} energy`] : [key, value]
      ),
  ];

  return (
    <>
      <SheetHeader
        eyebrow={`${item.kind} details`}
        eyebrowClass={style.text}
        title={item.name}
        onClose={onClose}
      />

      <div className="space-y-5 p-5 pb-10">
        {image && (
          <Thumb item={item} className="h-52 w-full rounded-xl [&_img]:p-4" />
        )}

        <div className="flex flex-wrap items-center gap-2">
          <RarityChip rarity={item.rarity} />
          <VerificationBadge status={item.verificationStatus} />
        </div>

        {intro && <p className="text-sm leading-6 text-slate-300">{intro}</p>}

        {tiles.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {tiles.map(([label, value]) => (
              <div
                key={label}
                className="rounded-lg border border-white/10 bg-[#0a0f1a] p-3"
              >
                <p className="text-[10px] uppercase tracking-wider text-slate-500">
                  {label}
                </p>
                <p className="mt-1 text-lg font-bold text-white">{value}</p>
              </div>
            ))}
          </div>
        )}

        <FieldList fields={fields} />

        <div className="border-l-2 border-violet-400 pl-3 text-xs leading-6 text-slate-400">
          Source type: {item.sourceType || "Not recorded"}
          <br />
          Last checked: {item.lastVerified || "Not recorded"}
          <br />
          Game version: {item.gameVersion || "Not recorded"}
          {item.verifiedFields?.length > 0 && (
            <>
              <br />
              Confirmed fields: {item.verifiedFields.join(", ")}
            </>
          )}
        </div>

        {source && (
          <a
            href={source}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 text-sm font-semibold text-sky-200 ${focusRing}`}
          >
            Open source <ArrowUpRight aria-hidden="true" size={15} />
          </a>
        )}
      </div>
    </>
  );
}

function ComparePanel({ items, onClose, onClear }) {
  const rows = useMemo(() => {
    const keys = [];

    items.forEach((item) =>
      getFields(item).forEach(([key]) => {
        if (!keys.includes(key) && !["description", "summary"].includes(key)) {
          keys.push(key);
        }
      })
    );

    const first = ["rarity", "category", "energyCost"];

    return [
      ...first.filter((key) => keys.includes(key)),
      ...keys.filter((key) => !first.includes(key)),
    ];
  }, [items]);

  return (
    <>
      <SheetHeader
        eyebrow="Equipment lab"
        title="Weapon comparison"
        onClose={onClose}
      />

      <div className="p-5 pb-8">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[30rem] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="sticky left-0 bg-[#0e1522] p-3 font-medium text-slate-400">
                  Property
                </th>
                {items.map((item) => (
                  <th key={entryKey(item)} className="p-3 font-bold text-white">
                    {item.name}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((key) => (
                <tr key={key} className="border-b border-white/5">
                  <td className="sticky left-0 bg-[#0e1522] p-3 capitalize text-slate-400">
                    {key === "energyCost" ? "Energy" : humanize(key)}
                  </td>
                  {items.map((item) => (
                    <td key={entryKey(item)} className="p-3 text-slate-100">
                      {item[key] !== undefined && item[key] !== null && item[key] !== ""
                        ? formatValue(item[key])
                        : "\u2014"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={onClear}
          className={`mt-5 text-sm text-slate-400 underline hover:text-white ${focusRing}`}
        >
          Clear selection
        </button>
      </div>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function Intel({ initialCategory = "all" }) {
  const catalog = useGameCatalog();
  const params = useParams();

  const searchRef = useRef(null);
  const sentinelRef = useRef(null);
  const deepLinked = useRef(null);

  const groups = useMemo(
    () => ({
      mechs: normalizeItems(catalog.mechs, "Mech"),
      weapons: normalizeItems(catalog.weapons, "Weapon"),
      pilots: normalizeItems(catalog.pilots, "Pilot"),
      implants: normalizeItems(catalog.implants, "Implant"),
      mods: normalizeItems(catalog.mods, "Mod"),
      maps: normalizeItems(catalog.maps, "Map"),
      "game-modes": normalizeItems(catalog.gameModes, "Game Mode"),
      skins: normalizeItems(catalog.skins, "Skin"),
      currencies: normalizeItems(catalog.currencies, "Currency"),
      rarities: normalizeItems(catalog.rarities, "Rarity"),
      "gear-hub": normalizeItems(catalog.gearHubTiers, "Gear Hub"),
      "weapon-categories": normalizeItems(
        catalog.weaponCategories,
        "Weapon Category"
      ),
    }),
    [catalog]
  );

  const updateItems = useMemo(
    () =>
      officialUpdates.map((item, index) => ({
        ...item,
        id: item.id || `update-${index}`,
        name: item.headline || item.name,
        kind: "News",
        category: "News",
        date: item.date || item.publicationDate,
        verificationStatus: item.verificationStatus || "UNVERIFIED",
      })),
    []
  );

  const allEntries = useMemo(
    () => [
      ...Object.values(groups).flat(),
      ...normalizeItems(catalog.gameSystems || [], "Game System"),
      ...updateItems,
    ],
    [groups, catalog.gameSystems, updateItems]
  );

  const counts = useMemo(() => {
    const result = { all: allEntries.length, news: updateItems.length };

    Object.entries(groups).forEach(([key, list]) => {
      result[key] = list.length;
    });

    return result;
  }, [allEntries, groups, updateItems]);

  const [kind, setKind] = useState(initialCategory);
  const [query, setQuery] = useState("");
  const [rarity, setRarity] = useState("All rarities");
  const [category, setCategory] = useState("All roles / types");
  const [sort, setSort] = useState(initialCategory === "news" ? "date" : "name");
  const [view, setView] = useState("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [selected, setSelected] = useState(null);
  const [compared, setCompared] = useState([]);
  const [showCompare, setShowCompare] = useState(false);
  const [recent, setRecent] = useState(readRecentSearches);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const deferredQuery = useDeferredValue(query);

  function applyKind(value) {
    setKind(value);
    setCategory("All roles / types");
    setRarity("All rarities");
    setSort(value === "news" ? "date" : "name");
  }

  function chooseKind(value) {
    applyKind(value);
    setSelected(null);
  }

  useEffect(() => {
    applyKind(initialCategory);
  }, [initialCategory]);

  // Support old individual database URLs (opens once per link)
  useEffect(() => {
    if (!params.slug || !groups[params.category]) return;

    const linkId = `${params.category}/${params.slug}`;
    if (deepLinked.current === linkId) return;

    const item = groups[params.category].find(
      (entry) =>
        entry.id === params.slug || entry.id?.endsWith(`-${params.slug}`)
    );

    if (item) {
      deepLinked.current = linkId;
      applyKind(params.category);
      setSelected(item);
    }
  }, [params.category, params.slug, groups]);

  // Press "/" to jump to search
  useEffect(() => {
    function onKey(event) {
      const tag = event.target?.tagName;
      const typing =
        tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" ||
        event.target?.isContentEditable;

      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const currentGroup = useMemo(
    () =>
      kind === "all" ? allEntries : kind === "news" ? updateItems : groups[kind] || [],
    [kind, allEntries, updateItems, groups]
  );

  const availableCategories = useMemo(
    () =>
      [
        ...new Set(
          currentGroup.map((item) => item.role || item.category).filter(Boolean)
        ),
      ].sort(),
    [currentGroup]
  );

  const rarities = useMemo(
    () =>
      [...new Set(currentGroup.map((item) => item.rarity).filter(Boolean))].sort(
        (a, b) => rarityRank(a) - rarityRank(b)
      ),
    [currentGroup]
  );

  const results = useMemo(() => {
    const normalized = deferredQuery.trim().toLowerCase();

    return currentGroup
      .filter((item) => {
        if (normalized && !getSearchText(item).includes(normalized)) return false;
        if (rarity !== "All rarities" && item.rarity !== rarity) return false;

        if (
          category !== "All roles / types" &&
          (item.role || item.category) !== category
        ) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sort === "rarity") {
          return rarityRank(a.rarity) - rarityRank(b.rarity) || byName(a, b);
        }

        if (sort === "date") return timeOf(b) - timeOf(a) || byName(a, b);

        return byName(a, b);
      });
  }, [currentGroup, deferredQuery, rarity, category, sort]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [kind, deferredQuery, rarity, category, sort]);

  // Load more automatically while scrolling
  useEffect(() => {
    const node = sentinelRef.current;

    if (
      !node ||
      visibleCount >= results.length ||
      typeof IntersectionObserver === "undefined"
    ) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisibleCount((count) => count + PAGE_SIZE);
      },
      { rootMargin: "800px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visibleCount, results.length]);

  function saveSearch(value) {
    const text = value.trim();
    if (!text) return;

    const next = [
      text,
      ...recent.filter((item) => item.toLowerCase() !== text.toLowerCase()),
    ].slice(0, 5);

    setRecent(next);

    try {
      window.localStorage.setItem("sqs-intel-searches", JSON.stringify(next));
    } catch {
      // Search still works if local storage is unavailable.
    }
  }

  function openItem(item) {
    saveSearch(query);
    setSelected(item);
  }

  function toggleCompare(item) {
    const key = entryKey(item);

    setCompared((current) =>
      current.includes(key)
        ? current.filter((value) => value !== key)
        : current.length < MAX_COMPARE
          ? [...current, key]
          : current
    );
  }

  function clearFilters() {
    setQuery("");
    setRarity("All rarities");
    setCategory("All roles / types");
  }

  const activeFilters =
    (rarity !== "All rarities" ? 1 : 0) +
    (category !== "All roles / types" ? 1 : 0);

  const hasFilters = activeFilters > 0 || query.trim() !== "";

  const compareItems = compared
    .map((key) => groups.weapons.find((item) => entryKey(item) === key))
    .filter(Boolean);

  const visibleResults = results.slice(0, visibleCount);
  const selectedKey = selected ? entryKey(selected) : null;
  const currentLabel = CATEGORIES.find((item) => item.id === kind)?.label || "";

  const Row = view === "list" ? EntryRow : EntryCard;

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080b12] px-4 pb-28 pt-24 text-white sm:px-8 sm:pt-28">
      <style>{css}</style>

      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <header className="mb-8 flex flex-col gap-5 border-b border-white/10 pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[.24em] text-sky-300">
              SQS / Unified game intelligence
            </p>

            <h1 className="mt-3 font-orbitron text-4xl font-black sm:text-5xl">
              Game Intelligence
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              Your complete Mech Arena reference. Search {counts.all} records,
              inspect stats, compare weapons and check the evidence behind each
              entry.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-sm">
            <Link
              to="/planner"
              className={`rounded-lg bg-sky-300 px-4 py-2.5 font-bold text-[#080b12] hover:bg-sky-200 ${focusRing}`}
            >
              Hangar planner
            </Link>
            <Link
              to="/calculators"
              className={`rounded-lg border border-white/15 px-4 py-2.5 hover:bg-white/5 ${focusRing}`}
            >
              Calculators
            </Link>
            <Link
              to="/meta"
              className={`rounded-lg border border-white/15 px-4 py-2.5 hover:bg-white/5 ${focusRing}`}
            >
              Meta
            </Link>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-8">
          {/* Categories: chips on mobile, sticky sidebar on PC */}
          <nav
            aria-label="Game intelligence categories"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-8 sm:px-8 lg:sticky lg:top-24 lg:mx-0 lg:flex-col lg:gap-1 lg:self-start lg:overflow-visible lg:px-0 lg:pb-0"
          >
            {CATEGORIES.filter(
              (item) => item.id === "all" || item.id === kind || counts[item.id] > 0
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => chooseKind(item.id)}
                aria-pressed={kind === item.id}
                className={`flex min-h-10 shrink-0 items-center justify-between gap-3 rounded-full border px-4 text-xs font-semibold transition lg:rounded-lg lg:px-3 lg:text-sm ${focusRing} ${
                  kind === item.id
                    ? "border-sky-300/50 bg-sky-300/10 text-sky-100"
                    : "border-white/10 text-slate-400 hover:border-white/30 hover:text-white lg:border-transparent"
                }`}
              >
                <span className="whitespace-nowrap">{item.label}</span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] tabular-nums text-slate-300">
                  {counts[item.id] ?? 0}
                </span>
              </button>
            ))}
          </nav>

          {/* Catalog */}
          <section className="min-w-0" aria-label="Game catalog">
            {/* Search + filters */}
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <label htmlFor="intel-search" className="sr-only">
                  Search game records
                </label>

                <Search
                  aria-hidden="true"
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-sky-300"
                />

                <input
                  id="intel-search"
                  ref={searchRef}
                  type="search"
                  inputMode="search"
                  autoComplete="off"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") saveSearch(query);
                  }}
                  placeholder={`Search ${currentLabel.toLowerCase() || "everything"}\u2026  ( / )`}
                  className="min-h-12 w-full rounded-lg border border-white/10 bg-[#111827] pl-11 pr-11 text-base text-white outline-none placeholder:text-slate-500 focus:border-sky-300/60 sm:text-sm"
                />

                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuery("");
                      searchRef.current?.focus();
                    }}
                    className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:text-white"
                  >
                    <X aria-hidden="true" size={16} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowFilters((value) => !value)}
                aria-expanded={showFilters}
                aria-controls="intel-filters"
                className={`relative flex min-h-12 items-center gap-2 rounded-lg border px-4 text-sm font-semibold md:hidden ${focusRing} ${
                  showFilters || activeFilters
                    ? "border-sky-300/50 bg-sky-300/10 text-sky-100"
                    : "border-white/10 text-slate-300"
                }`}
              >
                <SlidersHorizontal aria-hidden="true" size={16} />
                Filters
                {activeFilters > 0 && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-300 text-[11px] font-bold text-black">
                    {activeFilters}
                  </span>
                )}
              </button>
            </div>

            <div
              id="intel-filters"
              className={`${showFilters ? "grid" : "hidden"} mt-2 grid-cols-2 gap-2 md:grid md:grid-cols-3`}
            >
              <label>
                <span className="sr-only">Filter by rarity</span>
                <select
                  value={rarity}
                  onChange={(event) => setRarity(event.target.value)}
                  className={selectClass}
                >
                  <option>All rarities</option>
                  {rarities.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>

              <label>
                <span className="sr-only">Filter by role or category</span>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className={selectClass}
                >
                  <option>All roles / types</option>
                  {availableCategories.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>

              <label className="col-span-2 md:col-span-1">
                <span className="sr-only">Sort results</span>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  className={selectClass}
                >
                  <option value="name">Sort: Name</option>
                  <option value="rarity">Sort: Rarity</option>
                  <option value="date">Sort: Newest</option>
                </select>
              </label>
            </div>

            {recent.length > 0 && !query && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span>Recent:</span>
                {recent.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setQuery(item)}
                    className={`rounded-full border border-white/10 px-3 py-1.5 hover:border-sky-300/40 hover:text-white ${focusRing}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}

            {/* Result bar */}
            <div className="mb-3 mt-5 flex items-center justify-between gap-3 text-xs text-slate-400">
              <p aria-live="polite">
                <span className="font-semibold text-white">{results.length}</span>{" "}
                {results.length === 1 ? "record" : "records"}
                {hasFilters && (
                  <>
                    {" \u00B7 "}
                    <button
                      type="button"
                      onClick={clearFilters}
                      className={`text-sky-300 underline ${focusRing}`}
                    >
                      Clear filters
                    </button>
                  </>
                )}
              </p>

              <div className="flex overflow-hidden rounded-lg border border-white/10">
                {[
                  ["grid", LayoutGrid, "Grid view"],
                  ["list", List, "List view"],
                ].map(([value, Icon, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setView(value)}
                    aria-pressed={view === value}
                    aria-label={label}
                    className={`flex h-9 w-10 items-center justify-center transition ${focusRing} ${
                      view === value
                        ? "bg-sky-300/15 text-sky-200"
                        : "text-slate-500 hover:text-white"
                    }`}
                  >
                    <Icon aria-hidden="true" size={16} />
                  </button>
                ))}
              </div>
            </div>

            {/* Results */}
            {results.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/15 bg-[#0f1624]/60 px-6 py-16 text-center">
                <p className="font-semibold text-white">No matching records</p>
                <p className="mt-1 text-sm text-slate-400">
                  Try another search or clear the filters.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className={`mt-5 min-h-11 rounded-lg border border-white/15 px-5 text-sm font-semibold hover:border-sky-300/40 ${focusRing}`}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <ul
                className={
                  view === "list"
                    ? "divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-[#0f1624]"
                    : "grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4"
                }
              >
                {visibleResults.map((item) => (
                  <Row
                    key={entryKey(item)}
                    item={item}
                    selected={selectedKey === entryKey(item)}
                    compared={compared.includes(entryKey(item))}
                    onSelect={openItem}
                    onCompare={toggleCompare}
                  />
                ))}
              </ul>
            )}

            {results.length > visibleCount && (
              <>
                <div ref={sentinelRef} aria-hidden="true" className="h-px" />

                <button
                  type="button"
                  onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  className={`mt-5 min-h-12 w-full rounded-xl border border-sky-300/30 text-sm font-semibold text-sky-200 hover:bg-sky-300/10 ${focusRing}`}
                >
                  Showing {visibleCount} of {results.length} ┬╖ Show more
                </button>
              </>
            )}

            {/* Rules */}
            <section className="mt-12 grid gap-3 border-t border-white/10 pt-8 sm:grid-cols-2">
              <article className="rounded-xl border border-white/10 bg-[#0c1220] p-5">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-300">
                  <BookOpen aria-hidden="true" size={14} /> Official rules
                </p>
                <h2 className="mt-2 text-lg font-bold">Equipment rules</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Up to {officialRules.maxWeaponSlots} weapons can be equipped.
                  Total weapon energy must fit the Mech's capacity.
                </p>
              </article>

              <article className="rounded-xl border border-white/10 bg-[#0c1220] p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-sky-300">
                  Progression
                </p>
                <h2 className="mt-2 text-lg font-bold">Rank & level system</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {progressionRules.ranks} ranks with{" "}
                  {progressionRules.levelsPerRank} levels per rank. Upgrade
                  costs are in the calculators where datasets exist.
                </p>
                {progressionRules.gearHubSourceUrl && (
                  <a
                    href={progressionRules.gearHubSourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-3 inline-flex text-sm text-sky-200 underline ${focusRing}`}
                  >
                    Gear Hub source
                  </a>
                )}
              </article>
            </section>
          </section>
        </div>

        {/* Coverage */}
        <details className="group mt-10 rounded-xl border border-violet-300/15 bg-violet-300/[0.035] p-5">
          <summary
            className={`cursor-pointer list-none text-sm font-bold text-violet-100 ${focusRing}`}
          >
            Data coverage & limitations
            <span className="ml-2 text-xs font-normal text-slate-400 group-open:hidden">
              (tap to expand)
            </span>
          </summary>

          <div className="mt-5 grid gap-4 text-sm leading-6 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(dataCoverage).map(([key, value]) => (
              <div key={key}>
                <h3 className="font-bold capitalize text-white">{key}</h3>
                <p className="mt-1 text-slate-400">
                  {value.caveat || `${value.listed || 0} records listed.`}
                </p>
              </div>
            ))}
          </div>
        </details>

        <p className="mt-6 text-xs leading-5 text-slate-500">
          Mech Arena and its trademarks belong to Plarium. SQS Community Hub is
          an independent fan project and is not affiliated with, endorsed by,
          or sponsored by Plarium.
        </p>
      </div>

      {/* Weapon compare bar */}
      {compared.length > 0 && (
        <div
          className="fixed inset-x-3 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border border-sky-300/30 bg-[#0e1522]/95 p-3 shadow-2xl backdrop-blur"
          style={{ bottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
        >
          <p className="text-sm">
            <span className="font-bold text-sky-200">{compared.length}</span> /{" "}
            {MAX_COMPARE} weapons
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCompared([])}
              className={`min-h-10 rounded-lg px-3 text-sm text-slate-400 hover:text-white ${focusRing}`}
            >
              Clear
            </button>

            <button
              type="button"
              onClick={() => setShowCompare(true)}
              disabled={compareItems.length < 2}
              className={`min-h-10 rounded-lg bg-sky-300 px-4 text-sm font-bold text-[#080b12] hover:bg-sky-200 disabled:opacity-40 ${focusRing}`}
            >
              Compare
            </button>
          </div>
        </div>
      )}

      {/* Sheets */}
      <Sheet
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        label="Selected record details"
      >
        {selected && (
          <DetailsPanel item={selected} onClose={() => setSelected(null)} />
        )}
      </Sheet>

      <Sheet
        open={showCompare && compareItems.length > 1}
        onClose={() => setShowCompare(false)}
        label="Weapon comparison"
        variant="center"
      >
        <ComparePanel
          items={compareItems}
          onClose={() => setShowCompare(false)}
          onClear={() => {
            setCompared([]);
            setShowCompare(false);
          }}
        />
      </Sheet>
    </main>
  );
}
