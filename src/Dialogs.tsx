import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  X,
  Copy,
  Star,
  GitCompareArrows,
  ExternalLink,
  RotateCcw,
  PersonStanding,
  Footprints,
  Trophy,
  ShieldCheck,
  ArrowUpRight,
  Check,
  Command,
} from "lucide-react";
import {
  MODES,
  POINTS,
  TIERS,
  points,
  combatTitle,
  relativeTime,
  type Player,
  type Tier,
  type Mode,
  type RankEvent,
} from "./model";
import { ModeIcon, Mark } from "./ModeIcon";
import type { Effects } from "./Scene";
export const DISCORD = "https://discord.gg/e56tCJDME2";
export function Modal({
  open,
  onClose,
  title,
  children,
  className = "",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (open && !el?.open) el?.showModal();
    else if (!open && el?.open) el.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      aria-label={title}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <button
        className="icon-button modal-close"
        aria-label="Close dialog"
        onClick={onClose}
      >
        <X size={20} />
      </button>
      {open ? children : null}
    </dialog>
  );
}
export function TierBadge({
  tier,
  peak = false,
}: {
  tier: Tier;
  peak?: boolean;
}) {
  return (
    <span
      className={`tier tier-${tier.slice(-1)} ${tier.startsWith("HT") ? "high" : "low"}`}
      title={`${tier.startsWith("HT") ? "High" : "Low"} tier ${tier.slice(-1)} · ${POINTS[tier]} points${peak ? " · peak tier" : ""}`}
    >
      {tier}
    </span>
  );
}
export function Avatar({
  player,
  size = 40,
}: {
  player: Player;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="avatar" style={{ width: size, height: size }}>
      {!failed ? (
        <img
          src={`https://mc-heads.net/avatar/${player.uuid}/${size * 2}`}
          width={size}
          height={size}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        player.name.slice(0, 2)
      )}
    </span>
  );
}
function Skin({ player }: { player: Player }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    viewer = useRef<import("skinview3d").SkinViewer | null>(null);
  const [available, setAvailable] = useState(true),
    [pose, setPose] = useState("idle");
  useEffect(() => {
    let mounted = true;
    let created: import("skinview3d").SkinViewer | null = null;
    setAvailable(true);
    void import("skinview3d")
      .then(async (skin) => {
        if (!mounted || !canvas.current) return;
        try {
          created = new skin.SkinViewer({
            canvas: canvas.current,
            width: 260,
            height: 330,
            enableControls: true,
          });
          // FXAA's legacy -100 texture bias exceeds ANGLE's supported range.
          created.fxaaPass.material.fragmentShader =
            created.fxaaPass.material.fragmentShader.replaceAll(
              "-100.0",
              "-2.0",
            );
          created.fxaaPass.material.needsUpdate = true;
          viewer.current = created;
          created.zoom = 0.85;
          created.fov = 38;
          created.autoRotate = !matchMedia("(prefers-reduced-motion: reduce)")
            .matches;
          created.autoRotateSpeed = 0.3;
          created.controls.enableZoom = false;
          await created.loadSkin(`https://mc-heads.net/skin/${player.uuid}`);
          if (!mounted) created.dispose();
        } catch {
          created?.dispose();
          if (mounted) setAvailable(false);
        }
      })
      .catch(() => {
        if (mounted) setAvailable(false);
      });
    return () => {
      mounted = false;
      created?.dispose();
      viewer.current = null;
    };
  }, [player.uuid]);
  const animate = async (next: string) => {
    setPose(next);
    const v = viewer.current;
    if (!v) return;
    const skin = await import("skinview3d");
    v.animation = next === "walk" ? new skin.WalkingAnimation() : null;
    v.autoRotate = next === "spin";
  };
  return (
    <div className="skin-stage">
      <div className="skin-orbit" />
      <div className="skin-rune">
        <Mark />
      </div>
      {available ? (
        <canvas
          ref={canvas}
          aria-label={`Interactive Minecraft skin for ${player.name}`}
        />
      ) : (
        <div className="skin-fallback">
          <Avatar player={player} size={100} />
          <p>Skin preview unavailable</p>
        </div>
      )}
      <div className="skin-controls" role="group" aria-label="Skin animation">
        <button
          aria-pressed={pose === "idle"}
          onClick={() => void animate("idle")}
        >
          <PersonStanding size={16} />
          Idle
        </button>
        <button
          aria-pressed={pose === "walk"}
          onClick={() => void animate("walk")}
        >
          <Footprints size={16} />
          Walk
        </button>
        <button
          aria-pressed={pose === "spin"}
          onClick={() => void animate("spin")}
        >
          <RotateCcw size={15} />
          Spin
        </button>
      </div>
      <small>Drag to rotate</small>
    </div>
  );
}
export function ProfileDialog({
  open,
  player,
  onClose,
  saved,
  onSave,
  onCompare,
  onShare,
  events,
}: {
  open: boolean;
  player: Player | undefined;
  onClose: () => void;
  saved: boolean;
  onSave: () => void;
  onCompare: () => void;
  onShare: () => void;
  events: RankEvent[];
}) {
  const [tab, setTab] = useState<"tiers" | "history">("tiers");
  useEffect(() => setTab("tiers"), [player?.uuid]);
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={player ? `${player.name} player profile` : "Player profile"}
      className="profile-modal"
    >
      {player ? (
        <>
          <div className="profile-top">
            <ShieldCheck size={16} />
            <span>Verified player</span>
            <span className={`region region-${player.region}`}>
              {player.region}
            </span>
          </div>
          <div className="profile-layout">
            <Skin player={player} />
            <div className="profile-info">
              <p className="subtle">Player profile</p>
              <h2>{player.name}</h2>
              <p className="combat-title">{combatTitle(points(player))}</p>
              <div className="profile-stats">
                <div>
                  <b>{points(player)}</b>
                  <span>Overall points</span>
                </div>
                <div>
                  <b>
                    {Object.keys(player.tiers).length}
                    <small> / 8</small>
                  </b>
                  <span>Ranked modes</span>
                </div>
              </div>
              <div className="profile-actions">
                <button className="button secondary" onClick={onSave}>
                  {saved ? <Check size={16} /> : <Star size={16} />}{" "}
                  {saved ? "Watching" : "Watch player"}
                </button>
                <button
                  className="icon-button"
                  onClick={onCompare}
                  aria-label="Add player to comparison"
                >
                  <GitCompareArrows size={19} />
                </button>
                <button
                  className="icon-button"
                  onClick={onShare}
                  aria-label="Copy player profile link"
                >
                  <Copy size={18} />
                </button>
              </div>
            </div>
          </div>
          <div
            className="dialog-tabs"
            role="tablist"
            aria-label="Player information"
          >
            <button
              role="tab"
              aria-selected={tab === "tiers"}
              onClick={() => setTab("tiers")}
            >
              Current tiers
            </button>
            <button
              role="tab"
              aria-selected={tab === "history"}
              onClick={() => setTab("history")}
            >
              Tier history
            </button>
          </div>
          {tab === "tiers" ? (
            <div className="profile-tier-grid">
              {MODES.slice(1).map((m) => {
                const tier = player.tiers[m.id as Exclude<Mode, "overall">];
                return (
                  <div className="profile-tier-cell" key={m.id}>
                    <ModeIcon mode={m.id} />
                    <span>{m.name}</span>
                    {tier ? (
                      <>
                        <TierBadge tier={tier.tier} />
                        <small>
                          Peak <strong>{tier.peak}</strong>
                        </small>
                      </>
                    ) : (
                      <span className="unranked">Not tested</span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="profile-history">
              {events.filter((e) => e.uuid === player.uuid).length ? (
                events
                  .filter((e) => e.uuid === player.uuid)
                  .map((e) => (
                    <div key={e.id}>
                      <ModeIcon mode={e.mode} />
                      <span>{MODES.find((m) => m.id === e.mode)?.name}</span>
                      {e.tier ? (
                        <TierBadge tier={e.tier} />
                      ) : (
                        <span>Tier removed</span>
                      )}
                      <time>{relativeTime(e.at)}</time>
                    </div>
                  ))
              ) : (
                <p className="dialog-empty">
                  No tier changes have been recorded for this player yet.
                </p>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="dialog-empty">
          <Mark />
          <h2>No ranked player found</h2>
          <p>
            This player has not received a published tier yet, or their tier was
            removed.
          </p>
          <a
            className="button primary"
            href={DISCORD}
            target="_blank"
            rel="noreferrer"
          >
            Get tested on Discord <ExternalLink size={16} />
          </a>
        </div>
      )}
    </Modal>
  );
}
export function CompareDialog({
  open,
  onClose,
  players,
  onRemove,
  onSearch,
}: {
  open: boolean;
  onClose: () => void;
  players: Player[];
  onRemove: (uuid: string) => void;
  onSearch: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Compare players"
      className="compare-modal"
    >
      <p className="subtle">Side by side</p>
      <h2>Let the tiers talk.</h2>
      <p className="dialog-lead">Compare two players across every gamemode.</p>
      <div className="compare-players">
        {[0, 1].map((i) =>
          players[i] ? (
            <div key={i}>
              <button
                className="icon-button"
                aria-label={`Remove ${players[i].name} from comparison`}
                onClick={() => onRemove(players[i].uuid)}
              >
                <X size={15} />
              </button>
              <Avatar player={players[i]} size={56} />
              <h3>{players[i].name}</h3>
              <span>
                {players[i].region} · {points(players[i])} points
              </span>
            </div>
          ) : (
            <button className="compare-slot" key={i} onClick={onSearch}>
              <span>+</span>
              <b>Choose a player</b>
              <small>Search the leaderboard</small>
            </button>
          ),
        )}
      </div>
      {players.length > 0 && (
        <div className="compare-matrix">
          {MODES.slice(1).map((m) => (
            <div key={m.id}>
              <span>
                <ModeIcon mode={m.id} />
                {m.name}
              </span>
              {[0, 1].map((i) => {
                const placement =
                  players[i]?.tiers[m.id as Exclude<Mode, "overall">];
                return (
                  <span key={i}>
                    {placement ? (
                      <TierBadge tier={placement.tier} />
                    ) : (
                      <span className="unranked">—</span>
                    )}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
export function SettingsDialog({
  open,
  onClose,
  effects,
  setEffects,
  scene,
  setScene,
}: {
  open: boolean;
  onClose: () => void;
  effects: Effects;
  setEffects: (v: Effects) => void;
  scene: string;
  setScene: (v: "rift" | "midnight" | "ember") => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Visual settings"
      className="settings-modal"
    >
      <p className="subtle">Display preferences</p>
      <h2>Make it comfortable.</h2>
      <p className="dialog-lead">
        Choose a background tone and the amount of motion.
      </p>
      <h3>Surface tone</h3>
      <div className="scene-options">
        {(["rift", "midnight", "ember"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setScene(s)}
            aria-pressed={scene === s}
          >
            <span className={`scene-preview preview-${s}`} />
            <b>
              {s === "rift"
                ? "Graphite"
                : s === "midnight"
                  ? "Midnight"
                  : "Afterglow"}
            </b>
            {scene === s && <Check size={16} />}
          </button>
        ))}
      </div>
      <h3>Ambient effects</h3>
      <div className="quality-options">
        {(["full", "calm", "off"] as const).map((q) => (
          <button
            key={q}
            aria-pressed={effects === q}
            onClick={() => setEffects(q)}
          >
            <b>
              {q === "full"
                ? "Full experience"
                : q === "calm"
                  ? "Keep it calm"
                  : "Effects off"}
            </b>
            <span>
              {q === "full"
                ? "Moving traces, shine and smooth transitions"
                : q === "calm"
                  ? "Static grid with fine surface texture"
                  : "Clean surface without animated details"}
            </span>
            {effects === q && <Check size={18} />}
          </button>
        ))}
      </div>
      <p className="fine-print">
        Settings stay on this device. Reduced motion is respected by default.
      </p>
    </Modal>
  );
}
export function GuideDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [tab, setTab] = useState("testing");
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="How GlobalTiers works"
      className="guide-modal"
    >
      <p className="subtle">The field guide</p>
      <h2>A rank you can stand behind.</h2>
      <div className="dialog-tabs" role="tablist" aria-label="Guide sections">
        {[
          ["testing", "Get tested"],
          ["points", "Tiers & points"],
          ["rules", "Fair play"],
        ].map(([id, name]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
          >
            {name}
          </button>
        ))}
      </div>
      {tab === "testing" ? (
        <div className="testing-steps">
          {[
            [
              "Join the community",
              "Open the testing panel on our Discord. Register your Minecraft username and choose NA or EU.",
            ],
            [
              "Choose your arena",
              "Select a gamemode and join its waitlist. Join the live queue when a tester opens your region.",
            ],
            [
              "Play your set",
              "A tester opens your private room. Evaluations are FT3; HT3 follow-ups are FT4. Scores are recorded player first.",
            ],
            [
              "Wear your tier",
              "Once your tester completes the result, your tier role is awarded and your placement appears here. No leaderboard application needed.",
            ],
          ].map(([name, description], i) => (
            <div key={name}>
              <span>{i + 1}</span>
              <div>
                <h3>{name}</h3>
                <p>{description}</p>
              </div>
            </div>
          ))}
          <a
            className="button primary"
            href={DISCORD}
            target="_blank"
            rel="noreferrer"
          >
            Open Discord testing <ArrowUpRight size={17} />
          </a>
        </div>
      ) : tab === "points" ? (
        <>
          <p className="dialog-lead">
            Your overall score is the sum of your current tier points across
            eight gamemodes. Peak tiers are shown on profiles but do not add
            extra points.
          </p>
          <div className="points-grid">
            {TIERS.map((t) => (
              <div key={t}>
                <TierBadge tier={t} />
                <strong>
                  {POINTS[t]}
                  <small> pts</small>
                </strong>
              </div>
            ))}
          </div>
          <div className="guide-note">
            <Trophy size={21} />
            <p>
              <strong>High tier (HT)</strong> and <strong>low tier (LT)</strong>{" "}
              distinguish the two levels within each tier. Tier 1 is the
              highest. Ties are ordered by Minecraft name, then UUID.
            </p>
          </div>
        </>
      ) : (
        <div className="rules-list">
          <h3>Fair fights. Clear decisions.</h3>
          <p>
            Follow the approved rubric and server rules for your gamemode. No
            boosting, cheating, account sharing or abuse.
          </p>
          <h3>Your account, your result.</h3>
          <p>
            Use your actual Minecraft username and testing region. Staff may
            require additional account checks before awarding a tier.
          </p>
          <h3>A result you can review.</h3>
          <p>
            Scores use player-first notation. Keep your test-room link and ask
            staff for a review if the placement looks wrong.
          </p>
          <h3>Public rankings, private evidence.</h3>
          <p>
            Only your Minecraft identity, region and tiers appear here. Staff
            notes, Discord IDs and leave requests stay private.
          </p>
          <a
            className="button secondary"
            href={DISCORD}
            target="_blank"
            rel="noreferrer"
          >
            Read the Discord testing rubric <ExternalLink size={16} />
          </a>
        </div>
      )}
    </Modal>
  );
}
export function CommandDialog({
  open,
  onClose,
  players,
  onMode,
  onPlayer,
  onGuide,
  onWatchlist,
  onSettings,
}: {
  open: boolean;
  onClose: () => void;
  players: Player[];
  onMode: (m: Mode) => void;
  onPlayer: (p: Player) => void;
  onGuide: () => void;
  onWatchlist: () => void;
  onSettings: () => void;
}) {
  const [q, setQ] = useState(""),
    [selected, setSelected] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) {
      setQ("");
      setSelected(0);
      setTimeout(() => input.current?.focus(), 20);
    }
  }, [open]);
  const commands = [
    ...players
      .filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
      .slice(0, 5)
      .map((p) => ({
        label: p.name,
        detail: `${p.region} · ${points(p)} pts`,
        icon: <Avatar player={p} size={28} />,
        run: () => onPlayer(p),
      })),
    ...MODES.map((m) => ({
      label: m.name + " rankings",
      detail: "Leaderboard",
      icon: <ModeIcon mode={m.id} />,
      run: () => onMode(m.id),
    })),
    {
      label: "How testing works",
      detail: "Guide",
      icon: <ShieldCheck size={19} />,
      run: onGuide,
    },
    {
      label: "My watchlist",
      detail: "Saved players",
      icon: <Star size={19} />,
      run: onWatchlist,
    },
    {
      label: "Visual settings",
      detail: "Your atmosphere",
      icon: <Mark />,
      run: onSettings,
    },
  ].filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));
  const run = (i: number) => {
    const cmd = commands[i];
    if (cmd) {
      onClose();
      cmd.run();
    }
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Search and commands"
      className="command-modal"
    >
      <div className="command-input">
        <Command size={20} />
        <input
          ref={input}
          value={q}
          placeholder="Find a player or jump somewhere…"
          aria-label="Search players and commands"
          onChange={(e) => {
            setQ(e.target.value);
            setSelected(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setSelected((s) => Math.min(s + 1, commands.length - 1));
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setSelected((s) => Math.max(0, s - 1));
            }
            if (e.key === "Enter") {
              e.preventDefault();
              run(selected);
            }
          }}
        />
      </div>
      <div className="command-list">
        {commands.length ? (
          commands.map((c, i) => (
            <button
              className={selected === i ? "selected" : ""}
              key={c.label}
              onMouseEnter={() => setSelected(i)}
              onClick={() => run(i)}
            >
              {c.icon}
              <b>{c.label}</b>
              <span>{c.detail}</span>
              <ArrowUpRight size={14} />
            </button>
          ))
        ) : (
          <p className="dialog-empty">No matching player or command.</p>
        )}
      </div>
      <div className="command-footer">
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd> navigate
        </span>
        <span>
          <kbd>Enter</kbd> select
        </span>
        <span>
          <kbd>Esc</kbd> close
        </span>
      </div>
    </Modal>
  );
}
