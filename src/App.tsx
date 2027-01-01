import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  ArrowUpRight,
  Star,
  GitCompareArrows,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Radio,
  ShieldCheck,
  LayoutGrid,
  List,
  Activity,
  X,
  Check,
  Users,
  SlidersHorizontal,
  Trophy,
  BookOpen,
  WifiOff,
  Globe2,
  Maximize2,
  Zap,
} from "lucide-react";
import {
  MODES,
  DEFAULT_FILTERS,
  ranked,
  readFilters,
  filterSearch,
  relativeTime,
  type Filters,
  type Mode,
  type Player,
} from "./model";
import { ModeIcon } from "./ModeIcon";
import type { Effects } from "./Scene";
import {
  Avatar,
  TierBadge,
  ProfileDialog,
  CompareDialog,
  SettingsDialog,
  GuideDialog,
  CommandDialog,
  DISCORD,
} from "./Dialogs";
import {
  RankingTools,
  CommunityInsights,
  ScrollTools,
} from "./CompetitiveTools";
import { BrandLogo } from "./BrandLogo";
import { useFeed } from "./useFeed";
import { ModeTabs } from "./ModeTabs";
import { RecentPlayers } from "./RecentPlayers";
import { SavedViews } from "./SavedViews";
import { CommunityBanner } from "./CommunityBanner";
import { RankingRows } from "./RankingRows";
import { RankingShortcuts } from "./RankingShortcuts";
import { HelpTooltip } from "./HelpTooltip";
import { useRankMovement } from "./useRankMovement";
import { useGoldenSheen } from "./useGoldenSheen";
import { RankedCount } from "./RankedCount";
import { SkyTrails } from "./SkyTrails";
import { CommunityHub, type HubView } from "./CommunityHub";
import { LiveSignal } from "./LiveSignal";
import { GoldenArena } from "./GoldenArena";
import { playSound } from "./sounds";
function stored<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
function saveLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Preferences are optional in restricted storage contexts. */
  }
}
export default function App() {
  useEffect(() => {
    const clicked = (e: MouseEvent) => {
      if (
        (e.target as HTMLElement).closest("[data-hit-character],.sound-switch")
      )
        return;
      if ((e.target as HTMLElement).closest("button,a")) playSound("tap");
    };
    document.addEventListener("click", clicked);
    return () => document.removeEventListener("click", clicked);
  }, []);
  const { data, error, loading, refreshedAt, refresh } = useFeed();
  const [filters, setFilters] = useState<Filters>(() =>
    readFilters(location.search),
  );
  const [saved, setSaved] = useState<string[]>(() => {
    const v = stored<unknown>("gt.watchlist", []);
    return Array.isArray(v)
      ? v.filter(
          (x): x is string =>
            typeof x === "string" && /^[a-f0-9]{32}$/i.test(x),
        )
      : [];
  });
  const [recent, setRecent] = useState<string[]>(() => {
    const value = stored<unknown>("gt.recent", []);
    return Array.isArray(value)
      ? value
          .filter(
            (v): v is string =>
              typeof v === "string" && /^[a-f0-9]{32}$/i.test(v),
          )
          .slice(0, 5)
      : [];
  });
  const [focus, setFocus] = useState(
    () => stored<boolean>("gt.focus", false) === true,
  );
  useEffect(() => saveLocal("gt.recent", recent), [recent]);
  useEffect(() => saveLocal("gt.focus", focus), [focus]);
  const [effects, setEffectsState] = useState<Effects>(() => {
    const v = stored<string>("gt.effects", "");
    return ["full", "calm", "off"].includes(v)
      ? (v as Effects)
      : matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "calm"
        : "full";
  });
  useGoldenSheen(effects);
  const previousEffects = useRef<Effects>(effects === "off" ? "full" : effects);
  useEffect(() => {
    if (effects !== "off") previousEffects.current = effects;
  }, [effects]);
  const [scene, setSceneState] = useState<"rift" | "midnight" | "ember">(() => {
    const v = stored<string>("gt.scene", "rift");
    return ["rift", "midnight", "ember"].includes(v)
      ? (v as "rift" | "midnight" | "ember")
      : "rift";
  });
  const [profile, setProfile] = useState<string | null>(() =>
    new URLSearchParams(location.search).get("player"),
  );
  const [compare, setCompare] = useState<string[]>([]),
    [compareOpen, setCompareOpen] = useState(false),
    [guideOpen, setGuideOpen] = useState(false),
    [settingsOpen, setSettingsOpen] = useState(false),
    [commandOpen, setCommandOpen] = useState(false),
    [toast, setToast] = useState(""),
    [page, setPage] = useState(1),
    [toolsOpen, setToolsOpen] = useState(false),
    [layout, setLayout] = useState<"list" | "board">("list");
  const search = useRef<HTMLInputElement>(null),
    toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hub, setHub] = useState<HubView | null>(null);
  const players = data?.players || [],
    events = data?.events || [];
  const movements = useRankMovement(data?.players, filters.mode);
  const results = useMemo(
    () => ranked(players, filters, saved),
    [players, filters, saved],
  );
  const pages = Math.max(1, Math.ceil(results.length / 20)),
    currentPage = Math.min(page, pages),
    visible = results.slice((currentPage - 1) * 20, currentPage * 20);
  const mode = MODES.find((m) => m.id === filters.mode)!;
  const activePlayer = players.find(
    (p) =>
      p.uuid === profile || p.name.toLowerCase() === profile?.toLowerCase(),
  );
  const viewedUuid = activePlayer?.uuid;
  useEffect(() => {
    if (viewedUuid)
      setRecent((current) =>
        current[0] === viewedUuid
          ? current
          : [viewedUuid, ...current.filter((id) => id !== viewedUuid)].slice(
              0,
              5,
            ),
      );
  }, [viewedUuid]);
  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3600);
  }, []);
  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );
  useEffect(() => {
    const onPop = () => {
      setFilters(readFilters(location.search));
      setProfile(new URLSearchParams(location.search).get("player"));
    };
    addEventListener("popstate", onPop);
    return () => removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing =
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
        target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((v) => !v);
      } else if (
        e.key === "/" &&
        !typing &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        search.current?.focus();
        document.getElementById("rankings")?.scrollIntoView({
          behavior:
            effects === "full" &&
            !matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "smooth"
              : "instant",
          block: "start",
        });
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [effects]);
  useEffect(() => {
    document.documentElement.dataset.effects = effects;
    saveLocal("gt.effects", effects);
  }, [effects]);
  useEffect(() => {
    document.documentElement.dataset.scene = scene;
    saveLocal("gt.scene", scene);
  }, [scene]);
  useEffect(() => saveLocal("gt.watchlist", saved), [saved]);
  const update = (patch: Partial<Filters>) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    setPage(1);
    history.replaceState(
      null,
      "",
      location.pathname + filterSearch(next, profile || undefined),
    );
  };
  const changeMode = (m: Mode) => {
    update({ mode: m });
    if (m === "overall") setLayout("list");
  };
  const openPlayer = (p: Player) => {
    setProfile(p.uuid);
    history.pushState(
      null,
      "",
      location.pathname + filterSearch(filters, p.uuid),
    );
  };
  const closePlayer = () => {
    setProfile(null);
    history.replaceState(null, "", location.pathname + filterSearch(filters));
  };
  const toggleSaved = (p: Player) => {
    const exists = saved.includes(p.uuid);
    setSaved((current) =>
      exists ? current.filter((id) => id !== p.uuid) : [...current, p.uuid],
    );
    notify(
      exists ? `${p.name} removed from your watchlist` : `Watching ${p.name}`,
    );
  };
  const addCompare = (p: Player) => {
    if (compare.includes(p.uuid)) {
      setCompare((current) => current.filter((id) => id !== p.uuid));
      return;
    }
    if (compare.length >= 2) {
      notify("Compare two players at a time. Remove one to choose another.");
      return;
    }
    setCompare((current) => [...current, p.uuid]);
    notify(`${p.name} added to comparison`);
  };
  const share = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      notify("Profile link copied");
    } catch {
      notify("Copy the profile link from your address bar.");
    }
  };
  const scrollRanks = () =>
    document.getElementById("rankings")?.scrollIntoView({
      behavior:
        effects === "full" &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "smooth"
          : "instant",
    });
  const reset = () => update(DEFAULT_FILTERS);
  const comparedPlayers = compare
    .map((id) => players.find((p) => p.uuid === id))
    .filter((p): p is Player => !!p);
  const syncing = error
    ? "Connection interrupted"
    : loading
      ? "Connecting to rankings"
      : data?.sync.status === "syncing"
        ? "Updating tiers…"
        : "Discord synced";
  return (
    <>
      <a className="skip-link" href="#rankings">
        Skip to rankings
      </a>
      <ScrollTools />
      <HelpTooltip />
      <SkyTrails effects={effects} />
      <RankingShortcuts
        watching={filters.watchlist}
        onRankings={() => {
          update({ watchlist: false });
          scrollRanks();
        }}
        onWatchlist={() => {
          update({ watchlist: !filters.watchlist });
          scrollRanks();
        }}
        onGuide={() => setGuideOpen(true)}
      />
      <header className="site-nav">
        <a className="brand" href="#top" aria-label="GlobalTiers home">
          <span className="brand-mark">
            <BrandLogo priority />
          </span>
          <span>
            Global<span className="brand-weight">Tiers</span>
          </span>
        </a>
        <nav aria-label="Main navigation">
          <a
            href="#rankings"
            className={!filters.watchlist ? "active" : ""}
            onClick={() => update({ watchlist: false })}
          >
            <Trophy size={15} /> Rankings
          </a>
          <button onClick={() => setGuideOpen(true)}>
            <BookOpen size={15} />
            How it works
          </button>
          <button onClick={() => setHub("testers")} className="nav-testers">
            <ShieldCheck size={15} />
            Testers
            <LiveSignal
              live={!error && !!data?.queues.some((q) => q.testers > 0)}
            />
          </button>
          <button onClick={() => setHub("community")} className="nav-community">
            <Users size={15} />
            Community
          </button>
          <button
            onClick={() => {
              setCompareOpen(true);
            }}
          >
            <GitCompareArrows size={15} />
            Compare
          </button>
          <button
            className={filters.watchlist ? "active" : ""}
            onClick={() => {
              update({ watchlist: !filters.watchlist });
              scrollRanks();
            }}
          >
            <Star size={15} />
            Watchlist{saved.length > 0 && <small>{saved.length}</small>}
          </button>
        </nav>
        <div className="nav-actions">
          <RankedCount count={data ? data.players.length : null} />
          <button
            className="command-trigger"
            onClick={() => setCommandOpen(true)}
            aria-label="Quick search Ctrl K — open search and command menu"
          >
            <Search size={16} />
            <span>Quick search</span> <kbd>Ctrl K</kbd>
          </button>
          <button
            className="icon-button atmosphere-button"
            aria-label="Visual settings"
            onClick={() => setSettingsOpen(true)}
          >
            <SlidersHorizontal size={18} />
          </button>
          <a
            className="button nav-discord"
            aria-label="Join Discord — GlobalTiers community"
            href={DISCORD}
            target="_blank"
            rel="noreferrer"
          >
            <DiscordIcon />
            <span>Join Discord</span>
            <ArrowUpRight size={14} />
          </a>
        </div>
      </header>
      <main id="top">
        {(focus || filters.watchlist) && (
          <h1 className="sr-only">GlobalTiers rankings</h1>
        )}
        {!focus && !filters.watchlist && (
          <GoldenArena
            onEnableAnimations={() => setEffectsState("full")}
            players={players}
            mode={filters.mode}
            effects={effects}
            loading={loading && !data}
            onPlayer={openPlayer}
            onSearch={(query) => {
              update({ query });
              scrollRanks();
              search.current?.focus();
            }}
          />
        )}
        <div
          className={`content-shell ${focus ? "rank-focus" : ""}`}
          id="rankings"
        >
          <div className="section-heading">
            <div>
              <h2>
                {filters.watchlist
                  ? "Your watchlist"
                  : filters.mode === "overall"
                    ? "Global leaderboard"
                    : mode.name + " rankings"}
              </h2>
              <p>
                {filters.watchlist
                  ? "Keep your next rival in sight."
                  : filters.mode === "overall"
                    ? "Minecraft PvP rankings. Every placement earned."
                    : "Verified placements. Find your competition."}
              </p>
              <div className="world-summary">
                <span>
                  <Users size={13} />
                  <b>{data ? players.length : "--"}</b>{" "}
                  {players.length === 1 ? "player" : "players"}
                </span>
                <span>
                  <Globe2 size={13} /> EU · NA · AS
                </span>
                <span>
                  <ShieldCheck size={13} /> Verified tiers
                </span>
              </div>
            </div>
            <div className="heading-tools">
              <button
                className="performance-switch"
                aria-pressed={effects === "off"}
                onClick={() => {
                  const next =
                    effects === "off" ? previousEffects.current : "off";
                  setEffectsState(next);
                  notify(
                    next === "off"
                      ? "Performance mode on. Decorative motion paused."
                      : "Visual effects restored.",
                  );
                }}
              >
                <Zap size={14} />
                <span>Performance</span>
                <i aria-hidden="true" />
              </button>
              <button
                className="focus-toggle"
                aria-label={focus ? "Exit focus rankings" : "Focus rankings"}
                aria-pressed={focus}
                onClick={() => setFocus((v) => !v)}
              >
                <Maximize2 size={15} />
                <span>{focus ? "Exit focus" : "Focus"}</span>
              </button>
              <span
                className={`sync-status ${error ? "offline" : loading ? "connecting" : ""}`}
                title={
                  refreshedAt
                    ? "Last connected " +
                      new Date(refreshedAt).toLocaleTimeString()
                    : syncing
                }
              >
                <LiveSignal
                  live={!error && !loading && data?.sync.status === "ready"}
                />
                {syncing}
              </span>
              <button
                className={`icon-button ${loading ? "refreshing" : ""}`}
                onClick={() => void refresh()}
                aria-label="Refresh rankings"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>
          <ModeTabs mode={filters.mode} onMode={changeMode} />
          <CommunityBanner onGuide={() => setGuideOpen(true)} />
          <div className="leaderboard-layout">
            <section className="ranking-panel" aria-label="Player rankings">
              <div className="ranking-toolbar">
                <label className="player-search">
                  <Search size={17} />
                  <input
                    ref={search}
                    type="search"
                    value={filters.query}
                    onChange={(e) => update({ query: e.target.value })}
                    placeholder="Find a player or #rank…"
                    aria-label="Search Minecraft players"
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && results.length) {
                        event.preventDefault();
                        openPlayer(results[0]);
                      } else if (event.key === "Escape" && filters.query) {
                        event.preventDefault();
                        update({ query: "" });
                      }
                    }}
                    maxLength={32}
                  />
                  <kbd>/</kbd>
                </label>
                <div
                  className="region-controls"
                  role="group"
                  aria-label="Filter by region"
                >
                  {(["all", "EU", "NA", "AS"] as const).map((r) => (
                    <button
                      key={r}
                      aria-pressed={filters.region === r}
                      onClick={() => update({ region: r })}
                    >
                      {r === "all" ? (
                        <>
                          <Globe2 size={13} />
                          All regions
                        </>
                      ) : (
                        r
                      )}
                    </button>
                  ))}
                </div>
                <div className="table-view-controls">
                  <button
                    className={filters.watchlist ? "chosen" : ""}
                    aria-label="Show watchlist only"
                    aria-pressed={filters.watchlist}
                    onClick={() => update({ watchlist: !filters.watchlist })}
                  >
                    <Star size={16} />
                  </button>
                  {filters.mode !== "overall" && (
                    <>
                      <span />
                      <button
                        aria-label="List view"
                        aria-pressed={layout === "list"}
                        onClick={() => setLayout("list")}
                      >
                        <List size={17} />
                      </button>
                      <button
                        aria-label="Tier board view"
                        aria-pressed={layout === "board"}
                        onClick={() => setLayout("board")}
                      >
                        <LayoutGrid size={16} />
                      </button>
                    </>
                  )}
                </div>
                <button
                  className="advanced-toggle"
                  aria-label="Filters & tools"
                  aria-expanded={toolsOpen}
                  data-active={
                    filters.tier !== "all" || filters.sort !== "rank"
                  }
                  aria-controls="ranking-advanced-tools"
                  onClick={() => setToolsOpen((value) => !value)}
                >
                  <SlidersHorizontal size={14} />
                  Filters &amp; tools
                </button>
              </div>
              <div
                className="advanced-panel"
                id="ranking-advanced-tools"
                hidden={!toolsOpen}
              >
                <RankingTools
                  filters={filters}
                  update={update}
                  results={results}
                  notify={notify}
                />
                <SavedViews filters={filters} update={update} />
              </div>
              {(filters.tier !== "all" ||
                filters.sort !== "rank" ||
                filters.query ||
                filters.region !== "all" ||
                filters.watchlist) && (
                <div className="active-filters">
                  <span>
                    {results.length}{" "}
                    {results.length === 1 ? "player" : "players"} found
                  </span>
                  {filters.region !== "all" && (
                    <span className="filter-chip">
                      {filters.region}
                      <button
                        aria-label="Remove region filter"
                        onClick={() => update({ region: "all" })}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {filters.watchlist && (
                    <span className="filter-chip">
                      <Star size={11} />
                      Watching
                    </span>
                  )}
                  {filters.tier !== "all" && (
                    <span className="filter-chip">Tier {filters.tier}</span>
                  )}
                  {filters.sort !== "rank" && (
                    <span className="filter-chip">
                      {filters.sort === "name"
                        ? "Name A-Z"
                        : "Latest placement"}
                    </span>
                  )}
                  <button onClick={reset}>Clear filters</button>
                </div>
              )}
              {error && data && (
                <div className="stale-banner">
                  <WifiOff size={15} />
                  <span>Showing the last received rankings. Reconnecting…</span>
                </div>
              )}
              {layout === "board" && filters.mode !== "overall" ? (
                <div className="tier-board">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <div
                      key={level}
                      className={"tier-column tier-column-" + level}
                    >
                      <h3>
                        <span />
                        Tier {level}
                        <small>
                          {
                            results.filter((p) =>
                              p.tiers[
                                filters.mode as Exclude<Mode, "overall">
                              ]?.tier.endsWith(String(level)),
                            ).length
                          }
                        </small>
                      </h3>
                      {["HT", "LT"].map((part) => (
                        <div className="tier-lane" key={part}>
                          <span>{part + level}</span>
                          {results
                            .filter(
                              (p) =>
                                p.tiers[
                                  filters.mode as Exclude<Mode, "overall">
                                ]?.tier ===
                                part + level,
                            )
                            .map((p) => (
                              <button
                                className="tier-player"
                                key={p.uuid}
                                onClick={() => openPlayer(p)}
                              >
                                <Avatar player={p} size={28} />
                                <b>{p.name}</b>
                              </button>
                            ))}
                          {!results.some(
                            (p) =>
                              p.tiers[filters.mode as Exclude<Mode, "overall">]
                                ?.tier ===
                              part + level,
                          ) && <i>No players</i>}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <div className="table-header">
                    <span>Rank</span>
                    <span>Player</span>
                    <span>
                      {filters.mode === "overall" ? (
                        <span className="tier-column-headings">
                          {MODES.slice(1).map((item) => (
                            <span key={item.id}>{item.name}</span>
                          ))}
                        </span>
                      ) : (
                        "Placement"
                      )}
                    </span>
                    <span className="sr-only">Player actions</span>
                  </div>
                  {loading && !data ? (
                    <div
                      className="loading-rows"
                      aria-label="Loading rankings"
                      role="status"
                    >
                      {[0, 1, 2, 3].map((i) => (
                        <div key={i}>
                          <i />
                          <span />
                          <b />
                        </div>
                      ))}
                      <p>Connecting to the arena…</p>
                    </div>
                  ) : visible.length ? (
                    <RankingRows
                      players={visible}
                      mode={filters.mode}
                      saved={saved}
                      compare={compare}
                      effects={effects}
                      movements={movements}
                      onPlayer={openPlayer}
                      onMode={changeMode}
                      onSave={toggleSaved}
                      onCompare={addCompare}
                    />
                  ) : (
                    <div className="empty-rankings">
                      <div className="empty-art" aria-hidden="true">
                        <ModeIcon mode="overall" />
                      </div>
                      <h3>
                        {error && !data
                          ? "The connection needs a rematch."
                          : filters.query
                            ? "No challenger by that name."
                            : filters.watchlist
                              ? "Your next rivalry starts here."
                              : players.length
                                ? "No players in this arena yet."
                                : "The first rank is still up for grabs."}
                      </h3>
                      <p>
                        {error && !data
                          ? "Rankings are temporarily unavailable. Your filters are safe—try reconnecting."
                          : filters.query
                            ? "Try another Minecraft name or clear your filters."
                            : filters.watchlist
                              ? "Tap the star beside a player to keep track of their climb."
                              : players.length
                                ? "Change the region or gamemode to see more placements."
                                : "Complete a verified test on Discord. Your awarded tier appears here automatically."}
                      </p>
                      <div className="empty-actions">
                        {error && !data ? (
                          <button
                            className="button primary"
                            onClick={() => void refresh()}
                          >
                            <RefreshCw size={15} />
                            Reconnect
                          </button>
                        ) : filters.query ||
                          filters.watchlist ||
                          players.length ? (
                          <button className="button secondary" onClick={reset}>
                            See all rankings
                          </button>
                        ) : (
                          <>
                            <a
                              className="button primary"
                              href={DISCORD}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <DiscordIcon />
                              Be the first challenger
                              <ArrowUpRight size={14} />
                            </a>
                            <button
                              className="text-button"
                              onClick={() => setGuideOpen(true)}
                            >
                              How to get ranked
                            </button>
                          </>
                        )}
                      </div>
                      <div className="empty-bottom">
                        <span />
                        <ShieldCheck size={13} />
                        <span>Real players. Verified tiers. No shortcuts.</span>
                        <span />
                      </div>
                    </div>
                  )}
                </>
              )}
              <div className="table-footer">
                <span>
                  {results.length
                    ? `${(currentPage - 1) * 20 + 1}–${Math.min(currentPage * 20, results.length)}`
                    : "0"}{" "}
                  of {results.length}{" "}
                  {results.length === 1 ? "player" : "players"}
                </span>
                <span className="feed-label">
                  <Radio size={12} />
                  Updates automatically
                </span>
                <div>
                  <button
                    aria-label="Previous ranking page"
                    disabled={currentPage <= 1}
                    onClick={() => setPage(currentPage - 1)}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span>{currentPage}</span>
                  <button
                    aria-label="Next ranking page"
                    disabled={currentPage >= pages}
                    onClick={() => setPage(currentPage + 1)}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </section>
            <aside className="activity-rail" id="activity">
              <div className="activity-panel">
                <div className="rail-heading">
                  <h3>
                    <Activity size={17} />
                    Recent activity
                  </h3>
                  <span
                    className="activity-live"
                    title={
                      error ? "Offline" : loading ? "Connecting" : "Connected"
                    }
                    data-offline={error || loading}
                  />
                </div>
                <p className="rail-description">
                  The latest moves in the arena.
                </p>
                {events.length ? (
                  <div className="event-list">
                    {events.slice(0, 6).map((e) => (
                      <button
                        key={e.id}
                        onClick={() => {
                          const p = players.find((p) => p.uuid === e.uuid);
                          if (p) openPlayer(p);
                          else
                            notify(
                              "No active tier is currently published for " +
                                e.name,
                            );
                        }}
                      >
                        <ModeIcon mode={e.mode} />
                        <span>
                          <b>{e.name}</b>
                          <small>
                            {MODES.find((m) => m.id === e.mode)?.name} ·{" "}
                            {relativeTime(e.at)}
                          </small>
                        </span>
                        {e.tier ? (
                          <TierBadge tier={e.tier} />
                        ) : (
                          <span className="unranked">Removed</span>
                        )}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="activity-empty">
                    <div className="timeline-line">
                      <i />
                      <i />
                      <i />
                    </div>
                    <div>
                      <b>A new story is loading.</b>
                      <p>The first verified tier will land right here.</p>
                      <span>Ready for the first result</span>
                    </div>
                  </div>
                )}
                <div className="rail-rule" />
                <button
                  className="rail-link"
                  onClick={() => setGuideOpen(true)}
                >
                  How tiers are earned <ArrowUpRight size={15} />
                </button>
              </div>
              <div className="network-panel">
                <div className="rail-heading">
                  <h3>
                    <Globe2 size={16} /> One global field
                  </h3>
                </div>
                <div className="network-regions">
                  <button
                    onClick={() => update({ region: "NA" })}
                    aria-pressed={filters.region === "NA"}
                  >
                    North America <ArrowUpRight size={13} />
                  </button>
                  <button
                    onClick={() => update({ region: "EU" })}
                    aria-pressed={filters.region === "EU"}
                  >
                    Europe <ArrowUpRight size={13} />
                  </button>
                  <button
                    onClick={() => update({ region: "AS" })}
                    aria-pressed={filters.region === "AS"}
                  >
                    Asia <ArrowUpRight size={13} />
                  </button>
                </div>
              </div>
              <RecentPlayers
                players={recent
                  .map((id) => players.find((p) => p.uuid === id))
                  .filter((p): p is Player => !!p)}
                onOpen={openPlayer}
                onClear={() => setRecent([])}
              />
            </aside>
          </div>
          <div className="below-board">
            <span>
              <ShieldCheck size={15} />
              Tiers are verified by the GlobalTiers testing team.
            </span>
            <button onClick={() => setGuideOpen(true)}>
              Understand the ranking system <ArrowUpRight size={14} />
            </button>
          </div>
          <CommunityInsights
            data={data}
            error={!!error}
            onMode={(mode) => {
              changeMode(mode);
              scrollRanks();
            }}
          />
        </div>
      </main>
      <footer className="site-footer">
        <div>
          <a href="#top" className="brand">
            <BrandLogo />
            <span>GlobalTiers</span>
          </a>
          <p>Built for the fight. Ranked by the community.</p>
        </div>
        <div className="footer-links">
          <button onClick={() => setGuideOpen(true)}>Testing & rules</button>
          <button onClick={() => setSettingsOpen(true)}>Visual settings</button>
          <a
            href="https://github.com/drax12341/globaltiers-website"
            target="_blank"
            rel="noreferrer"
          >
            GitHub <ArrowUpRight size={12} />
          </a>
        </div>
        <p className="minecraft-note">
          Not an official Minecraft service. Not approved by or associated with
          Mojang or Microsoft.
        </p>
        <span className="footer-year">
          © {new Date().getFullYear()} GlobalTiers
        </span>
      </footer>
      {compare.length > 0 && !compareOpen && (
        <div className="comparison-tray">
          <GitCompareArrows size={19} />
          <span>
            {comparedPlayers.map((p) => p.name).join(" vs ") ||
              "Player comparison"}
          </span>
          <button
            className="button primary"
            onClick={() => setCompareOpen(true)}
          >
            Compare ({compare.length}/2)
          </button>
          <button
            className="icon-button"
            aria-label="Clear comparison"
            onClick={() => setCompare([])}
          >
            <X size={16} />
          </button>
        </div>
      )}
      <div
        className={`toast ${toast ? "visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        {toast && (
          <>
            <Check size={17} />
            {toast}
          </>
        )}
      </div>
      <ProfileDialog
        overallRank={
          activePlayer
            ? ranked(players, DEFAULT_FILTERS).find(
                (p) => p.uuid === activePlayer.uuid,
              )?.rank
            : undefined
        }
        open={profile !== null}
        player={activePlayer}
        onClose={closePlayer}
        saved={!!activePlayer && saved.includes(activePlayer.uuid)}
        onSave={() => activePlayer && toggleSaved(activePlayer)}
        onCompare={() => activePlayer && addCompare(activePlayer)}
        onShare={() => void share()}
        events={events}
        effects={effects}
        loading={loading && !data}
        unavailable={error && !data}
      />
      <CompareDialog
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        players={comparedPlayers}
        onRemove={(id) => setCompare((list) => list.filter((p) => p !== id))}
        onSearch={() => {
          setCompareOpen(false);
          setCommandOpen(true);
        }}
      />
      <CommunityHub
        effects={effects}
        view={hub}
        onView={setHub}
        onClose={() => setHub(null)}
        data={data}
        offline={error}
        onPlayer={openPlayer}
        onGuide={() => {
          setHub(null);
          setGuideOpen(true);
        }}
      />
      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        effects={effects}
        setEffects={setEffectsState}
        scene={scene}
        setScene={setSceneState}
      />
      <GuideDialog open={guideOpen} onClose={() => setGuideOpen(false)} />
      <CommandDialog
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        players={players}
        onMode={(m) => {
          changeMode(m);
          scrollRanks();
        }}
        onPlayer={openPlayer}
        onGuide={() => setGuideOpen(true)}
        onWatchlist={() => {
          update({ watchlist: true });
          scrollRanks();
        }}
        onSettings={() => setSettingsOpen(true)}
      />
    </>
  );
}
function DiscordIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.7 5.2a18.7 18.7 0 0 0-4.6-1.4l-.6 1.3a17.8 17.8 0 0 0-5 0l-.6-1.3a18 18 0 0 0-4.6 1.4C1.4 9.4.6 13.5 1 17.6a18.3 18.3 0 0 0 5.6 2.8l1.1-1.8-1.7-.8.4-.3a13.4 13.4 0 0 0 11.2 0l.4.3-1.7.8 1.1 1.8a18 18 0 0 0 5.6-2.8c.5-4.7-.8-8.8-3.3-12.4ZM8.5 14.8c-1.1 0-1.9-1-1.9-2.2s.8-2.2 1.9-2.2 1.9 1 1.9 2.2-.8 2.2-1.9 2.2Zm7 0c-1.1 0-1.9-1-1.9-2.2s.8-2.2 1.9-2.2 1.9 1 1.9 2.2-.8 2.2-1.9 2.2Z" />
    </svg>
  );
}
