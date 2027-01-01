import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import {
  X,
  Copy,
  Star,
  GitCompareArrows,
  ExternalLink,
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
import { ProfilePortrait } from "./ProfilePortrait";
import { ProfileCardButton } from "./ProfileCardButton";
import { ProfilePlacements } from "./ProfilePlacements";
import {
  setCharacterPlayback,
  useCharacterPlayback,
} from "./characterPlayback";
export const DISCORD = "https://discord.gg/e56tCJDME2";
function navigateDialogTabs(event: KeyboardEvent<HTMLDivElement>) {
  const tabs = [
    ...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
  ];
  const current = tabs.indexOf(event.target as HTMLButtonElement);
  if (current < 0) return;
  let next = -1;
  if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
  if (event.key === "ArrowLeft")
    next = (current + tabs.length - 1) % tabs.length;
  if (event.key === "Home") next = 0;
  if (event.key === "End") next = tabs.length - 1;
  if (next >= 0) {
    event.preventDefault();
    tabs[next].click();
    tabs[next].focus();
  }
}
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
  interactive = false,
  help = true,
}: {
  tier: Tier;
  peak?: boolean;
  interactive?: boolean;
  help?: boolean;
}) {
  return (
    <span
      className={`tier tier-${tier.slice(-1)} ${tier.startsWith("HT") ? "high" : "low"}`}
      tabIndex={interactive ? 0 : undefined}
      data-help={
        help
          ? `${tier.startsWith("HT") ? "High" : "Low"} tier ${tier.slice(-1)} / ${POINTS[tier]} points${peak ? " / peak tier" : ""}`
          : undefined
      }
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
export function ProfileDialog({
  open,
  player,
  onClose,
  saved,
  onSave,
  onCompare,
  onShare,
  events,
  effects,
  loading = false,
  unavailable = false,
  overallRank,
}: {
  open: boolean;
  player: Player | undefined;
  onClose: () => void;
  saved: boolean;
  onSave: () => void;
  onCompare: () => void;
  onShare: () => void;
  events: RankEvent[];
  effects: Effects;
  loading?: boolean;
  unavailable?: boolean;
  overallRank?: number;
}) {
  const [tab, setTab] = useState<"tiers" | "history">("tiers");
  const [copiedName, setCopiedName] = useState(false);
  useEffect(() => setTab("tiers"), [player?.uuid]);
  useEffect(() => setCopiedName(false), [player?.uuid]);
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={player ? `${player.name} player profile` : "Player profile"}
      className="profile-modal"
    >
      {loading ? (
        <div className="dialog-empty" role="status">
          <h2>Loading player profile</h2>
          <p>Connecting to verified rankings…</p>
        </div>
      ) : unavailable ? (
        <div className="dialog-empty">
          <h2>Profile temporarily unavailable</h2>
          <p>
            The ranking feed is interrupted. Close this dialog and reconnect to
            try again.
          </p>
        </div>
      ) : player ? (
        <>
          <div className="profile-top">
            <ShieldCheck size={16} />
            <span>Verified player</span>
            {overallRank && (
              <span className="profile-overall-rank">
                #{overallRank} overall
              </span>
            )}
            <span className={`region region-${player.region}`}>
              {player.region}
            </span>
          </div>
          <div className="profile-layout">
            <ProfilePortrait
              key={`${player.uuid}-${open}`}
              player={player}
              effects={effects}
            />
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
                <ProfileCardButton key={player.uuid} player={player} />
                <button
                  className="button secondary profile-copy-name"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(player.name);
                      setCopiedName(true);
                    } catch {
                      setCopiedName(false);
                    }
                  }}
                >
                  {copiedName ? "Name copied" : "Copy name"}
                </button>
                <a
                  className="button secondary profile-namemc"
                  href={`https://namemc.com/profile/${player.uuid}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  NameMC <ExternalLink size={12} />
                </a>
              </div>
              <div
                className="profile-performance"
                aria-label="Current gamemode points"
              >
                <h3>Current points by gamemode</h3>
                <div
                  className="performance-bars"
                  role="img"
                  aria-label={MODES.slice(1)
                    .map(
                      (m) => `${m.name}: ${points(player, m.id)} of 60 points`,
                    )
                    .join(". ")}
                >
                  {MODES.slice(1).map((m) => (
                    <span
                      key={m.id}
                      title={`${m.name}: ${points(player, m.id)} of 60 points`}
                      style={{ "--mode-color": m.color } as React.CSSProperties}
                    >
                      <i
                        style={{
                          height: (points(player, m.id) / 60) * 100 + "%",
                        }}
                      />
                    </span>
                  ))}
                </div>
                <div className="performance-caption">
                  <span>8 gamemodes</span>
                  <span>60 points per mode</span>
                </div>
              </div>
            </div>
          </div>
          <div
            className="dialog-tabs"
            role="tablist"
            aria-label="Player information"
            onKeyDown={navigateDialogTabs}
          >
            <button
              role="tab"
              aria-selected={tab === "tiers"}
              tabIndex={tab === "tiers" ? 0 : -1}
              onClick={() => setTab("tiers")}
            >
              Current tiers
            </button>
            <button
              role="tab"
              aria-selected={tab === "history"}
              tabIndex={tab === "history" ? 0 : -1}
              onClick={() => setTab("history")}
            >
              Tier history
            </button>
          </div>
          {tab === "tiers" ? (
            <ProfilePlacements player={player} />
          ) : (
            <div className="profile-history">
              <p className="history-scope">
                Recent published changes from the public feed. This is not a
                complete career history.
              </p>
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
      <h2>Player comparison</h2>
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
  const playback = useCharacterPlayback();
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Visual settings"
      className="settings-modal"
    >
      <p className="subtle">Display preferences</p>
      <h2>Display settings</h2>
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
                ? "Espresso"
                : s === "midnight"
                  ? "Dark roast"
                  : "Warm gold"}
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
            onClick={() => {
              setEffects(q);
              if (q === "full") setCharacterPlayback("play");
            }}
          >
            <b>
              {q === "full"
                ? "Ultra / Full experience"
                : q === "calm"
                  ? "Balanced / Keep it calm"
                  : "Performance / Effects off"}
            </b>
            <span>
              {q === "full"
                ? "60 FPS target, character emotes, item throws and click effects"
                : q === "calm"
                  ? "30 FPS target and gentle character movement"
                  : "Static avatars and instant controls. No 3D rendering"}
            </span>
            {effects === q && <Check size={18} />}
          </button>
        ))}
      </div>
      <h3>Character animations</h3>
      <div className="quality-options">
        {(["system", "play", "pause"] as const).map((value) => (
          <button
            key={value}
            aria-pressed={playback.selection === value}
            onClick={() => {
              setCharacterPlayback(value);
              if (value === "play") setEffects("full");
            }}
          >
            <b>
              {value === "system"
                ? "Use device setting"
                : value === "play"
                  ? "Play character animations"
                  : "Pause character animations"}
            </b>
            <span>
              {value === "system"
                ? playback.systemReduced
                  ? "Your device requests reduced motion. Characters stay still."
                  : "Animate characters unless your device requests reduced motion."
                : value === "play"
                  ? "Enable podium, ranking, tester and profile emotes on this device."
                  : "Static characters. Rankings and profiles remain available."}
            </span>
            {playback.selection === value && <Check size={18} />}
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
      <h2>How rankings work</h2>
      <div
        className="dialog-tabs"
        role="tablist"
        aria-label="Guide sections"
        onKeyDown={navigateDialogTabs}
      >
        {[
          ["testing", "Get tested"],
          ["points", "Tiers & points"],
          ["rules", "Fair play"],
        ].map(([id, name]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            tabIndex={tab === id ? 0 : -1}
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
      const timer = setTimeout(() => input.current?.focus(), 20);
      return () => clearTimeout(timer);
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
