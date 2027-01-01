import { useMemo, useRef, useState } from "react";
import { Search, ShieldCheck, ArrowUpRight } from "lucide-react";
import { CharacterLayer } from "./CharacterLayer";
import { ModeIcon } from "./ModeIcon";
import { LiveSignal } from "./LiveSignal";
import {
  MODES,
  DEFAULT_FILTERS,
  ranked,
  type Feed,
  type Mode,
  type Region,
} from "./model";
import { DISCORD } from "./Dialogs";
import type { Effects } from "./Scene";
import { emoteFor } from "./characterMotion";
export function TesterDirectory({
  data,
  offline,
  effects,
}: {
  data: Feed | null;
  offline: boolean;
  effects: Effects;
}) {
  const [mode, setMode] = useState<Mode>("overall"),
    [region, setRegion] = useState<Region | "all">("all"),
    [query, setQuery] = useState(""),
    [status, setStatus] = useState("all"),
    [page, setPage] = useState(1);
  const root = useRef<HTMLDivElement>(null),
    testers = data?.testers ?? [],
    ranks = useMemo(
      () =>
        new Map(
          ranked(data?.players ?? [], DEFAULT_FILTERS).map((p) => [
            p.uuid,
            p.rank,
          ]),
        ),
      [data?.players],
    );
  const stale = offline || data?.testerDirectory?.status === "stale";
  const filtered = testers.filter(
    (t) =>
      (mode === "overall" || t.modes.includes(mode)) &&
      (region === "all" || t.region === region) &&
      (status === "all" || t.status === status) &&
      t.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(filtered.length / 12)),
  );
  const current = filtered.slice((currentPage - 1) * 12, currentPage * 12),
    entries = useMemo(
      () =>
        current.map((t) => ({
          id: t.uuid + "-" + t.region,
          uuid: t.uuid,
          emote: emoteFor(t.uuid),
        })),
      [current],
    );
  const change = (fn: () => void) => {
    fn();
    setPage(1);
  };
  return (
    <div className="tester-directory">
      <div className="hub-heading">
        <div>
          <h2>The testing team</h2>
          <p>
            <LiveSignal
              live={!stale && testers.some((t) => t.status === "available")}
            />
            {testers.filter((t) => t.status === "available").length}{" "}
            {stale ? "last known available" : "available"} · {testers.length}{" "}
            listed testers
          </p>
        </div>
        <label className="hub-search">
          <Search size={16} />
          <input
            type="search"
            aria-label="Search testers"
            placeholder="Find a tester…"
            value={query}
            onChange={(e) => change(() => setQuery(e.target.value))}
          />
        </label>
      </div>
      <div className="tester-filters">
        <div role="group" aria-label="Tester gamemode">
          {MODES.map((m) => (
            <button
              key={m.id}
              aria-pressed={mode === m.id}
              onClick={() => change(() => setMode(m.id))}
            >
              <ModeIcon mode={m.id} />
              {m.id === "overall" ? "All" : m.name}
              <small>
                {
                  testers.filter(
                    (t) => m.id === "overall" || t.modes.includes(m.id),
                  ).length
                }
              </small>
            </button>
          ))}
        </div>
        <select
          aria-label="Tester region"
          value={region}
          onChange={(e) =>
            change(() => setRegion(e.target.value as Region | "all"))
          }
        >
          <option value="all">All regions</option>
          <option>EU</option>
          <option>NA</option>
          <option>AS</option>
        </select>
      </div>
      <div
        className="tester-status-filters"
        role="group"
        aria-label="Tester availability"
      >
        {[
          { id: "all", name: "Everyone" },
          { id: "available", name: "Available" },
          { id: "occupied", name: "Occupied" },
          { id: "away", name: "Away" },
        ].map((s) => (
          <button
            key={s.id}
            aria-pressed={status === s.id}
            onClick={() => change(() => setStatus(s.id))}
          >
            {s.name}
            <small>
              {s.id === "all"
                ? testers.length
                : testers.filter((t) => t.status === s.id).length}
            </small>
          </button>
        ))}
      </div>
      <div className="tester-gallery" ref={root}>
        {current.map((t) => (
          <article
            className={`tester-dossier tester-${t.status}`}
            key={t.uuid + t.region}
          >
            <div className="tester-scene">
              <span className={`tester-state ${stale ? "state-offline" : ""}`}>
                <LiveSignal live={!stale && t.status === "available"} />
                {stale
                  ? "Last known status"
                  : t.status === "available"
                    ? "Available"
                    : t.status === "occupied"
                      ? "Occupied"
                      : "Away"}
              </span>
              <div
                className="character-slot"
                data-character-slot={t.uuid + "-" + t.region}
              >
                <img
                  src={`https://mc-heads.net/player/${t.uuid}/200`}
                  width={110}
                  height={220}
                  alt={`${t.name} Minecraft skin`}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.visibility = "hidden";
                  }}
                />
              </div>
              <span className="tester-scene-region">{t.region}</span>
            </div>
            <div className="tester-dossier-info">
              <div>
                <strong>{t.name}</strong>
                <small>
                  {ranks.has(t.uuid)
                    ? `#${ranks.get(t.uuid)} overall`
                    : "Testing team"}
                </small>
              </div>
              <span>
                <b>{t.completedTests}</b>
                <small>tests</small>
              </span>
            </div>
            <div className="tester-dossier-modes">
              {t.modes.map((m) => (
                <span key={m} title={MODES.find((v) => v.id === m)!.name}>
                  <ModeIcon mode={m} />
                </span>
              ))}
            </div>
          </article>
        ))}
        <CharacterLayer
          host={root}
          entries={entries}
          effects={effects}
          variant="tester"
        />
      </div>
      {!filtered.length && (
        <div className="hub-empty">
          <ShieldCheck size={30} />
          <h3>
            {query
              ? "No matching testers"
              : testers.length
                ? "No testers in this view"
                : "No testers listed right now"}
          </h3>
          <p>
            {query || testers.length
              ? "Try a different mode, region or availability."
              : "Join a waitlist in Discord and get notified when testing opens."}
          </p>
          <a
            className="button primary"
            href={DISCORD}
            target="_blank"
            rel="noreferrer"
          >
            Request a test <ArrowUpRight size={15} />
          </a>
        </div>
      )}
      {filtered.length > 12 && (
        <div className="tester-pages">
          <button
            className="button secondary"
            disabled={currentPage <= 1}
            onClick={() => setPage(currentPage - 1)}
          >
            Previous
          </button>
          <span>
            Page {currentPage} / {Math.ceil(filtered.length / 12)}
          </span>
          <button
            className="button secondary"
            disabled={currentPage >= Math.ceil(filtered.length / 12)}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      )}
      <p className="hub-footnote">
        Available = an open queue. Occupied = currently testing. Away = not
        accepting tests. A return time is shown only when the team publishes
        one. Totals count completed tickets.
      </p>
    </div>
  );
}
