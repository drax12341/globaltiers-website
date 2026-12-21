import { useState, useEffect, useRef } from "react";
import {
  Download,
  Link,
  SlidersHorizontal,
  Calculator,
  ArrowUpRight,
  Users,
  Layers,
  Radio,
  RotateCcw,
} from "lucide-react";
import {
  MODES,
  TIERS,
  POINTS,
  combatTitle,
  type Filters,
  type Player,
  type Feed,
  type Tier,
  type Mode,
} from "./model";
import { ModeIcon } from "./ModeIcon";
import { Modal, DISCORD } from "./Dialogs";
import { rankingCsv } from "./exports";
export function RankingTools({
  filters,
  update,
  results,
  notify,
}: {
  filters: Filters;
  update: (patch: Partial<Filters>) => void;
  results: (Player & { rank: number; points: number })[];
  notify: (message: string) => void;
}) {
  const [compact, setCompact] = useState(() => {
    try {
      return localStorage.getItem("gt.density") === "compact";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    document.documentElement.dataset.density = compact
      ? "compact"
      : "comfortable";
    try {
      localStorage.setItem("gt.density", compact ? "compact" : "comfortable");
    } catch {
      /* Optional display preference. */
    }
  }, [compact]);
  const download = () => {
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + rankingCsv(results)], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `globaltiers-${filters.mode}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`Downloaded ${results.length} players`);
  };
  return (
    <div className="ranking-tools">
      <SlidersHorizontal size={15} aria-hidden="true" />
      <label>
        Tier
        <select
          aria-label="Filter by tier"
          value={filters.tier}
          onChange={(e) => update({ tier: e.target.value as Filters["tier"] })}
        >
          <option value="all">All tiers</option>
          {TIERS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label>
        Sort
        <select
          aria-label="Sort rankings"
          value={filters.sort}
          onChange={(e) => update({ sort: e.target.value as Filters["sort"] })}
        >
          <option value="rank">Rank</option>
          <option value="name">Name A-Z</option>
          <option value="recent">Latest placement</option>
        </select>
      </label>
      <button
        className="density-control"
        aria-pressed={compact}
        onClick={() => {
          setCompact(!compact);
        }}
      >
        Compact
      </button>
      <div className="tools-actions">
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.href);
              notify("Leaderboard link copied");
            } catch {
              notify("Copy the leaderboard link from your address bar.");
            }
          }}
          aria-label="Share view — copy leaderboard link"
        >
          <Link size={15} />
          <span>Share view</span>
        </button>
        <button
          onClick={download}
          disabled={!results.length}
          aria-label="Export — download rankings CSV"
        >
          <Download size={15} />
          <span>Export</span>
        </button>
      </div>
    </div>
  );
}
export function CommunityInsights({
  data,
  error,
  onMode,
}: {
  data: Feed | null | undefined;
  error: boolean;
  onMode: (mode: Mode) => void;
}) {
  const [planner, setPlanner] = useState(false);
  const [region, setRegion] = useState<"all" | "EU" | "NA" | "AS">("all");
  const [draft, setDraft] = useState<
    Partial<Record<Exclude<Mode, "overall">, Tier>>
  >({});
  const modes = MODES.filter((m) => m.id !== "overall");
  const placements = data?.players.reduce(
    (n, p) => n + Object.keys(p.tiers).length,
    0,
  );
  const score = Object.values(draft).reduce((sum, t) => sum + POINTS[t!], 0);
  const queues = (data?.queues || []).filter(
    (q) => region === "all" || q.region === region,
  );
  const waiting = queues.reduce((sum, q) => sum + q.waiting, 0);
  const testers = queues.reduce((sum, q) => sum + q.testers, 0);
  return (
    <section className="insights-section" aria-labelledby="insights-title">
      <div className="insights-heading">
        <div>
          <h2 id="insights-title">Gamemodes &amp; testing</h2>
          <p>Published placements and current testing availability.</p>
        </div>
        <button className="button secondary" onClick={() => setPlanner(true)}>
          <Calculator size={16} />
          Points planner
          <ArrowUpRight size={14} />
        </button>
      </div>
      <div className="insights-layout">
        <div className="mode-insights">
          <div className="insight-totals">
            <span>
              <Users size={15} />
              <b>{data ? data.players.length : "-"}</b> ranked{" "}
              {data?.players.length === 1 ? "player" : "players"}
            </span>
            <span>
              <Layers size={15} />
              <b>{placements ?? "-"}</b>{" "}
              {placements === 1 ? "placement" : "placements"}
            </span>
            <small>
              {error
                ? "Last received data"
                : data
                  ? "Live from Discord"
                  : "Connecting..."}
            </small>
          </div>
          <div className="mode-populations">
            {modes.map((m) => {
              const count = data?.players.filter(
                (p) => p.tiers[m.id as Exclude<Mode, "overall">],
              ).length;
              const percent = data?.players.length
                ? Math.round(((count || 0) / data.players.length) * 100)
                : 0;
              return (
                <button
                  key={m.id}
                  onClick={() => onMode(m.id)}
                  aria-label={`${m.name} ${count ?? "-"} ${count === 1 ? "player" : "players"} — Explore ${m.name} rankings`}
                  style={{ "--mode-color": m.color } as React.CSSProperties}
                >
                  <ModeIcon mode={m.id} />
                  <span>
                    <b>{m.name}</b>{" "}
                    <small>
                      {count ?? "-"} {count === 1 ? "player" : "players"}
                    </small>
                  </span>
                  <i className="population-track">
                    <i style={{ width: percent + "%" }} />
                  </i>
                  <ArrowUpRight size={14} />
                </button>
              );
            })}
          </div>
        </div>
        <div className="queue-insight">
          <div className="queue-heading">
            <h3>
              <Radio size={16} />
              Testing desk
            </h3>
            <label className="sr-label">
              Queue region
              <select
                aria-label="Queue region"
                value={region}
                onChange={(e) => setRegion(e.target.value as typeof region)}
              >
                <option value="all">All regions</option>
                <option>EU</option>
                <option>NA</option>
                <option>AS</option>
              </select>
            </label>
          </div>
          <div className="queue-numbers">
            <span>
              <b>{data ? testers : "-"}</b>tester slots
            </span>
            <span>
              <b>{data ? waiting : "-"}</b>players waiting
            </span>
          </div>
          <p>
            {error
              ? "The feed is interrupted. These are the last received queue counts."
              : !data
                ? "Connecting to the testing desk..."
                : testers
                  ? "Testing staff are available. Join Discord to enter a queue."
                  : "No tester slots right now. Check Discord for the next testing session."}
          </p>
          <a href={DISCORD} target="_blank" rel="noreferrer">
            Open testing on Discord
            <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
      <Modal
        open={planner}
        onClose={() => setPlanner(false)}
        title="Points planner"
        className="planner-modal"
      >
        <p className="subtle">Your next milestone</p>
        <h2>Points planner</h2>
        <p className="dialog-lead">
          Try a tier in each gamemode to see its overall points.
        </p>
        <div className="planner-score" aria-live="polite">
          <span>
            <strong>{score}</strong>
            <small>/ 480 points</small>
          </span>
          <b>{combatTitle(score)}</b>
          <progress
            aria-label="Planned overall points"
            value={score}
            max={480}
          />
        </div>
        <div className="planner-modes">
          {modes.map((m) => (
            <label key={m.id}>
              <ModeIcon mode={m.id} />
              <span>{m.name}</span>
              <select
                aria-label={`${m.name} planned tier`}
                value={draft[m.id as Exclude<Mode, "overall">] || ""}
                onChange={(e) => {
                  const next = { ...draft };
                  if (e.target.value)
                    next[m.id as Exclude<Mode, "overall">] = e.target
                      .value as Tier;
                  else delete next[m.id as Exclude<Mode, "overall">];
                  setDraft(next);
                }}
              >
                <option value="">Unranked</option>
                {TIERS.map((t) => (
                  <option key={t} value={t}>
                    {t} - {POINTS[t]} pts
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="planner-footer">
          <button className="button secondary" onClick={() => setDraft({})}>
            <RotateCcw size={14} />
            Reset plan
          </button>
          <p>
            Planning only. Published tiers come from verified Discord tests.
          </p>
        </div>
      </Modal>
    </section>
  );
}

export function ScrollTools() {
  const progress = useRef<HTMLDivElement>(null),
    back = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    let frame = 0;
    const draw = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.current?.style.setProperty(
        "--reading-progress",
        String(max > 0 ? Math.min(1, scrollY / max) : 0),
      );
      if (back.current) back.current.dataset.visible = String(scrollY > 500);
    };
    const update = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);
  return (
    <>
      <div className="reading-progress" ref={progress} aria-hidden="true" />
      <a
        className="back-to-top"
        ref={back}
        href="#top"
        aria-label="Back to top"
      >
        <ArrowUpRight size={19} />
      </a>
    </>
  );
}
