import { useMemo, useRef, useState, useEffect } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Search,
  Volume2,
  VolumeX,
  Trophy,
  RotateCcw,
} from "lucide-react";
import { CharacterLayer } from "./CharacterLayer";
import {
  MODES,
  DEFAULT_FILTERS,
  ranked,
  points,
  type Player,
  type Mode,
} from "./model";
import { DISCORD } from "./Dialogs";
import { emoteFor } from "./characterMotion";
import { playSound, setSoundEnabled } from "./sounds";
import type { Effects } from "./Scene";
import {
  restartCharacterPlayback,
  useCharacterPlayback,
} from "./characterPlayback";

export function GoldenArena({
  players,
  mode,
  effects,
  loading,
  onPlayer,
  onSearch,
  onEnableAnimations,
}: {
  players: Player[];
  mode: Mode;
  effects: Effects;
  loading: boolean;
  onPlayer: (p: Player) => void;
  onSearch: (query: string) => void;
  onEnableAnimations: () => void;
}) {
  const stage = useRef<HTMLDivElement>(null),
    hero = useRef<HTMLElement>(null),
    [query, setQuery] = useState(""),
    [sound, setSound] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);
  const [graphicsFailed, setGraphicsFailed] = useState(false);
  const playback = useCharacterPlayback();
  const animations = effects !== "off" && playback.enabled;
  useEffect(() => setGraphicsFailed(false), [effects, playback.revision]);
  const audioSupported =
    !audioFailed && typeof window.AudioContext === "function";
  useEffect(() => {
    const failed = () => {
      setAudioFailed(true);
      setSound(false);
      try {
        localStorage.setItem("gt.sound", "false");
      } catch {}
    };
    addEventListener("gt:audio-unavailable", failed);
    return () => removeEventListener("gt:audio-unavailable", failed);
  }, []);
  const leaders = useMemo(
    () => ranked(players, { ...DEFAULT_FILTERS, mode }).slice(0, 3),
    [players, mode],
  );
  const entries = useMemo(
    () =>
      leaders.map((p, i) => ({
        id: p.uuid,
        uuid: p.uuid,
        rank: i + 1,
        cycle: true,
        emote: emoteFor(p.uuid),
        item:
          mode === "overall"
            ? i === 0
              ? "none"
              : i === 1
                ? "smp"
                : "sword"
            : mode,
      })),
    [leaders, mode],
  );
  useEffect(() => {
    try {
      const enabled =
        audioSupported && localStorage.getItem("gt.sound") === "true";
      setSound(enabled);
      setSoundEnabled(enabled);
    } catch {}
    return () => setSoundEnabled(false);
  }, [audioSupported]);
  useEffect(() => {
    const root = hero.current;
    if (!root || effects !== "full") return;
    const pref = matchMedia("(prefers-reduced-motion: reduce)"),
      pointer = { x: 0, y: 0 },
      current = { x: 0, y: 0 };
    let frame = 0;
    const animate = () => {
      frame = 0;
      if (pref.matches || document.hidden) return;
      current.x += (pointer.x - current.x) * 0.09;
      current.y += (pointer.y - current.y) * 0.09;
      root.style.setProperty("--look-x", current.x.toFixed(2) + "px");
      root.style.setProperty("--look-y", current.y.toFixed(2) + "px");
      if (
        Math.abs(pointer.x - current.x) + Math.abs(pointer.y - current.y) >
        0.05
      )
        frame = requestAnimationFrame(animate);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || pref.matches) return;
      const r = root.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width - 0.5) * 18;
      pointer.y = ((e.clientY - r.top) / r.height - 0.5) * 10;
      if (!frame) frame = requestAnimationFrame(animate);
    };
    const reset = () => {
      pointer.x = 0;
      pointer.y = 0;
      if (pref.matches) {
        current.x = 0;
        current.y = 0;
        root.style.setProperty("--look-x", "0px");
        root.style.setProperty("--look-y", "0px");
      } else if (!frame) frame = requestAnimationFrame(animate);
    };
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", reset);
    pref.addEventListener("change", reset);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", reset);
      pref.removeEventListener("change", reset);
      root.style.removeProperty("--look-x");
      root.style.removeProperty("--look-y");
    };
  }, [effects]);
  const name = MODES.find((m) => m.id === mode)!.name;
  return (
    <section
      className="golden-arena"
      ref={hero}
      aria-label="GlobalTiers competitive arena"
    >
      <div className="arena-atmosphere" aria-hidden="true">
        <div className="arena-horizon" />
        <div className="arena-sun" />
      </div>
      <div className="arena-copy">
        <span className="arena-eyebrow">
          <i /> THE GLOBALTIERS ARENA
        </span>
        <h1>
          Earn your place.
          <br />
          <em>Own your tier.</em>
        </h1>
        <p>
          Every duel counts. Find your rank in{" "}
          {mode === "overall" ? "Minecraft PvP" : name} and meet the players
          setting the standard.
        </p>
        <form
          className="arena-search"
          onSubmit={(e) => {
            e.preventDefault();
            playSound("tap");
            onSearch(query);
          }}
        >
          <Search size={18} />
          <input
            aria-label="Find your Minecraft profile"
            placeholder="Your Minecraft name"
            maxLength={32}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" aria-label="Find your rank">
            <ArrowUpRight size={20} />
          </button>
        </form>
        <div className="arena-actions">
          <a
            className="button primary"
            href={DISCORD}
            target="_blank"
            rel="noreferrer"
            onClick={() => playSound("tap")}
          >
            Get tier tested <ArrowUpRight size={16} />
          </a>
          <a href="#rankings" className="arena-ranking-link">
            Explore rankings <ArrowDown size={14} />
          </a>
        </div>
        <div className="arena-facts">
          <span>
            <b>{loading ? "—" : players.length}</b> ranked players
          </span>
          <span>
            <b>8</b> gamemodes
          </span>
          <span>
            EU <i /> NA <i /> AS
          </span>
        </div>
      </div>
      <div className="arena-podium" ref={stage}>
        <div className="podium-caption">
          <Trophy size={13} />
          <span>{name} leaders</span>
          {graphicsFailed && (
            <button
              className="animation-switch"
              onClick={() => {
                setGraphicsFailed(false);
                restartCharacterPlayback();
                onEnableAnimations();
              }}
            >
              <RotateCcw size={14} />
              Retry animations
            </button>
          )}
          <button
            className="sound-switch"
            disabled={!audioSupported}
            aria-label={
              !audioSupported
                ? "Sound unavailable"
                : sound
                  ? "Sound on — mute interface sounds"
                  : "Sound off — enable interface sounds"
            }
            aria-pressed={sound}
            onClick={() => {
              const enabled = !sound;
              setSound(enabled);
              setSoundEnabled(enabled);
              try {
                localStorage.setItem("gt.sound", String(enabled));
              } catch {}
              if (enabled) playSound("open");
            }}
          >
            {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>
              {audioSupported
                ? `Sound ${sound ? "on" : "off"}`
                : "Sound unavailable"}
            </span>
          </button>
        </div>
        <div className="podium-characters">
          {leaders.map((p, i) => (
            <div className={`arena-contender contender-${i + 1}`} key={p.uuid}>
              <button
                className="contender-label"
                onClick={() => {
                  playSound("open");
                  onPlayer(p);
                }}
              >
                <span>
                  #{i + 1} · {p.region}
                </span>
                <strong>{p.name}</strong>
                <small>{points(p, mode)} points</small>
              </button>
              <button
                className="character-slot podium-character"
                data-character-slot={p.uuid}
                data-hit-character={p.uuid}
                disabled={!animations || graphicsFailed}
                aria-label={`Interact with rank ${i + 1}: ${p.name}'s Minecraft character`}
                onClick={() => playSound("hit")}
              >
                <img
                  src={`https://mc-heads.net/body/${p.uuid}/200`}
                  alt=""
                  width={130}
                  height={260}
                  onError={(e) => {
                    if (e.currentTarget.src.includes("/body/"))
                      e.currentTarget.src = `https://mc-heads.net/player/${p.uuid}/200`;
                    else e.currentTarget.style.visibility = "hidden";
                  }}
                />
                <span className="podium-static" aria-hidden="true">
                  {i + 1}
                </span>
              </button>
            </div>
          ))}
          {!leaders.length && (
            <div className="arena-unplaced">
              <Trophy size={40} />
              <strong>
                {loading ? "Connecting to the arena…" : "The podium is waiting"}
              </strong>
              <span>
                {loading
                  ? "Loading published placements"
                  : "Earn a placement through official testing."}
              </span>
            </div>
          )}
        </div>
        <CharacterLayer
          host={stage}
          entries={entries}
          effects={effects}
          onUnavailable={() => setGraphicsFailed(true)}
        />
        {leaders.length > 0 && (
          <p className="podium-hint">
            {graphicsFailed
              ? "3D is unavailable. Retry animations or select a player’s name."
              : animations
                ? "Click a player to interact · Select a name to view their profile"
                : "Performance mode is on · Switch it off to resume animations"}
          </p>
        )}
      </div>
    </section>
  );
}
