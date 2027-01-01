export const MODES = [
  { id: "overall", name: "Overall", short: "All", color: "#b8a1ff" },
  { id: "crystal", name: "Crystal", short: "Crystal", color: "#db9aee" },
  { id: "sword", name: "Sword", short: "Sword", color: "#9bdedf" },
  { id: "axe", name: "Axe", short: "Axe", color: "#78b5f0" },
  { id: "mace", name: "Mace", short: "Mace", color: "#a9a4f8" },
  { id: "netpot", name: "NethPot", short: "NethPot", color: "#ed9cac" },
  { id: "diapot", name: "DiaPot", short: "DiaPot", color: "#91d5f3" },
  { id: "uhc", name: "UHC", short: "UHC", color: "#e4c47c" },
  { id: "smp", name: "SMP", short: "SMP", color: "#9adb9f" },
] as const;
export type Mode = (typeof MODES)[number]["id"];
export type Tier =
  "HT1" | "LT1" | "HT2" | "LT2" | "HT3" | "LT3" | "HT4" | "LT4" | "HT5" | "LT5";
export const POINTS: Record<Tier, number> = {
  HT1: 60,
  LT1: 40,
  HT2: 28,
  LT2: 16,
  HT3: 10,
  LT3: 6,
  HT4: 4,
  LT4: 3,
  HT5: 2,
  LT5: 1,
};
export const TIERS = Object.keys(POINTS) as Tier[];
export type Region = "NA" | "EU" | "AS";
export type Gamemode = Exclude<Mode, "overall">;
export type Placement = {
  tier: Tier;
  peak: Tier;
  updatedAt: number;
  lastTest?: {
    at: number;
    tier: Tier;
    tester?: { uuid: string; name: string };
  };
};
export type LiveTester = {
  uuid: string;
  name: string;
  region: Region;
  modes: Gamemode[];
  status: "available" | "occupied" | "away";
  assignedModes?: Gamemode[];
  queueModes?: Gamemode[];
  completedTests: number;
};
export type Player = {
  uuid: string;
  name: string;
  region: Region;
  tiers: Partial<Record<Exclude<Mode, "overall">, Placement>>;
};
export type RankEvent = {
  id: string;
  uuid: string;
  name: string;
  region: string;
  mode: Exclude<Mode, "overall">;
  tier: Tier | null;
  at: number;
};
export type Feed = {
  testerDirectory?: { checkedAt: number; status: "ready" | "stale" };
  testers?: LiveTester[];
  players: Player[];
  events: RankEvent[];
  updatedAt: number;
  sync: {
    intervalSeconds: number;
    roleCheckSeconds: number;
    status: "ready" | "syncing";
    checkedAt: number;
  };
  queues: { mode: string; region: string; testers: number; waiting: number }[];
};
export type Filters = {
  mode: Mode;
  region: "all" | Region;
  query: string;
  watchlist: boolean;
  tier: Tier | "all";
  sort: "rank" | "name" | "recent";
};
export const DEFAULT_FILTERS: Filters = {
  mode: "overall",
  region: "all",
  query: "",
  watchlist: false,
  tier: "all",
  sort: "rank",
};
export function points(player: Player, mode: Mode = "overall"): number {
  return mode === "overall"
    ? Object.values(player.tiers).reduce((sum, p) => sum + POINTS[p!.tier], 0)
    : POINTS[player.tiers[mode]?.tier as Tier] || 0;
}
export function ranked(
  players: Player[],
  filters: Filters,
  saved: string[] = [],
): (Player & { rank: number; points: number })[] {
  const sorted = players
    .filter((p) => filters.mode === "overall" || p.tiers[filters.mode])
    .map((p) => ({ ...p, points: points(p, filters.mode) }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        a.name.toLowerCase().localeCompare(b.name.toLowerCase()) ||
        a.uuid.localeCompare(b.uuid),
    );
  const filtered = sorted
    .map((p, i) => ({ ...p, rank: i + 1 }))
    .filter(
      (p) =>
        (filters.region === "all" || p.region === filters.region) &&
        (!filters.query.trim() ||
          (/^#\d+$/.test(filters.query.trim())
            ? p.rank === Number(filters.query.trim().slice(1))
            : p.name
                .toLowerCase()
                .includes(filters.query.trim().toLowerCase()))) &&
        (!filters.watchlist || saved.includes(p.uuid)) &&
        (filters.tier === "all" ||
          (filters.mode === "overall"
            ? Object.values(p.tiers).some((t) => t?.tier === filters.tier)
            : p.tiers[filters.mode]?.tier === filters.tier)),
    );
  const latest = (p: Player) =>
    filters.mode === "overall"
      ? Math.max(0, ...Object.values(p.tiers).map((t) => t?.updatedAt || 0))
      : p.tiers[filters.mode]?.updatedAt || 0;
  if (filters.sort === "name")
    filtered.sort((a, b) => a.name.localeCompare(b.name) || a.rank - b.rank);
  if (filters.sort === "recent")
    filtered.sort((a, b) => latest(b) - latest(a) || a.rank - b.rank);
  return filtered;
}
export function readFilters(search: string): Filters {
  const q = new URLSearchParams(search),
    mode = q.get("mode"),
    region = q.get("region");
  return {
    mode: MODES.some((m) => m.id === mode) ? (mode as Mode) : "overall",
    region:
      region === "NA" || region === "EU" || region === "AS" ? region : "all",
    query: (q.get("q") || "").slice(0, 32),
    watchlist: q.get("saved") === "1",
    tier: TIERS.includes(q.get("tier") as Tier)
      ? (q.get("tier") as Tier)
      : "all",
    sort:
      q.get("sort") === "name" || q.get("sort") === "recent"
        ? (q.get("sort") as "name" | "recent")
        : "rank",
  };
}
export function filterSearch(filters: Filters, player?: string): string {
  const p = new URLSearchParams();
  if (filters.mode !== "overall") p.set("mode", filters.mode);
  if (filters.region !== "all") p.set("region", filters.region);
  if (filters.query) p.set("q", filters.query);
  if (filters.watchlist) p.set("saved", "1");
  if (filters.tier !== "all") p.set("tier", filters.tier);
  if (filters.sort !== "rank") p.set("sort", filters.sort);
  if (player) p.set("player", player);
  return p.size ? "?" + p.toString() : "";
}
export function combatTitle(score: number): string {
  return score >= 250
    ? "Grandmaster"
    : score >= 150
      ? "Combat master"
      : score >= 80
        ? "Combat ace"
        : score >= 30
          ? "Specialist"
          : score > 0
            ? "Challenger"
            : "Unranked";
}
export function relativeTime(timestamp: number, now = Date.now()): string {
  const s = Math.max(0, Math.floor((now - timestamp) / 1000));
  return s < 60
    ? "Just now"
    : s < 3600
      ? `${Math.floor(s / 60)}m ago`
      : s < 86400
        ? `${Math.floor(s / 3600)}h ago`
        : `${Math.floor(s / 86400)}d ago`;
}
export function validateFeed(value: unknown): value is Feed {
  if (!isRecord(value)) return false;
  const v = value;
  return (
    Array.isArray(v.players) &&
    v.players.every(
      (p) =>
        isRecord(p) &&
        isMinecraftIdentity(p) &&
        isRegion(p.region) &&
        isRecord(p.tiers) &&
        Object.entries(p.tiers).every(
          ([mode, t]) =>
            isGamemode(mode) &&
            isRecord(t) &&
            isTier(t.tier) &&
            isTier(t.peak) &&
            isTimestamp(t.updatedAt) &&
            (t.lastTest === undefined ||
              (isRecord(t.lastTest) &&
                isTimestamp(t.lastTest.at) &&
                isTier(t.lastTest.tier) &&
                (t.lastTest.tester === undefined ||
                  (isRecord(t.lastTest.tester) &&
                    isMinecraftIdentity(t.lastTest.tester))))),
        ),
    ) &&
    (v.testers === undefined ||
      (Array.isArray(v.testers) &&
        v.testers.every(
          (t) =>
            isRecord(t) &&
            isMinecraftIdentity(t) &&
            isRegion(t.region) &&
            Array.isArray(t.modes) &&
            t.modes.length > 0 &&
            t.modes.every(isGamemode) &&
            (t.status === "available" ||
              t.status === "occupied" ||
              t.status === "away") &&
            (t.assignedModes === undefined ||
              (Array.isArray(t.assignedModes) &&
                t.assignedModes.every(isGamemode))) &&
            (t.queueModes === undefined ||
              (Array.isArray(t.queueModes) &&
                t.queueModes.every(isGamemode))) &&
            isCount(t.completedTests),
        ))) &&
    (v.testerDirectory === undefined ||
      (isRecord(v.testerDirectory) &&
        isTimestamp(v.testerDirectory.checkedAt) &&
        (v.testerDirectory.status === "ready" ||
          v.testerDirectory.status === "stale"))) &&
    Array.isArray(v.events) &&
    v.events.every(
      (e) =>
        isRecord(e) &&
        typeof e.id === "string" &&
        e.id.length > 0 &&
        isMinecraftIdentity(e) &&
        isRegion(e.region) &&
        isGamemode(e.mode) &&
        (e.tier === null || isTier(e.tier)) &&
        isTimestamp(e.at),
    ) &&
    isTimestamp(v.updatedAt) &&
    isRecord(v.sync) &&
    isTimestamp(v.sync.checkedAt) &&
    (v.sync.status === "ready" || v.sync.status === "syncing") &&
    isPositiveNumber(v.sync.intervalSeconds) &&
    isPositiveNumber(v.sync.roleCheckSeconds) &&
    Array.isArray(v.queues) &&
    v.queues.every(
      (q) =>
        isRecord(q) &&
        isGamemode(q.mode) &&
        isRegion(q.region) &&
        isCount(q.testers) &&
        isCount(q.waiting),
    )
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isMinecraftIdentity(value: Record<string, unknown>): boolean {
  return (
    typeof value.uuid === "string" &&
    /^[a-f0-9]{32}$/i.test(value.uuid) &&
    typeof value.name === "string" &&
    /^[A-Za-z0-9_]{3,16}$/.test(value.name)
  );
}
function isRegion(value: unknown): boolean {
  return value === "NA" || value === "EU" || value === "AS";
}
function isGamemode(value: unknown): boolean {
  return MODES.some((mode) => mode.id !== "overall" && mode.id === value);
}
function isTier(value: unknown): value is Tier {
  return typeof value === "string" && TIERS.includes(value as Tier);
}
function isTimestamp(value: unknown): boolean {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}
function isPositiveNumber(value: unknown): boolean {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}
function isCount(value: unknown): boolean {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}
