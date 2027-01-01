import { TesterDirectory } from "./TesterDirectory";
import type { Effects } from "./Scene";
import {
  ShieldCheck,
  Users,
  Trophy,
  CalendarDays,
  Activity,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import { Modal, Avatar, DISCORD, TierBadge } from "./Dialogs";
import { BrandLogo } from "./BrandLogo";
import { ModeIcon } from "./ModeIcon";
import {
  MODES,
  DEFAULT_FILTERS,
  ranked,
  relativeTime,
  type Feed,
  type Player,
} from "./model";

const views = [
  { id: "testers", name: "Testers", icon: ShieldCheck },
  { id: "community", name: "Community", icon: Users },
  { id: "activity", name: "Activity", icon: Activity },
  { id: "highlights", name: "Highlights", icon: Trophy },
  { id: "events", name: "Events", icon: CalendarDays },
  { id: "resources", name: "Resources", icon: BookOpen },
] as const;
export type HubView = (typeof views)[number]["id"];
export function CommunityHub({
  view,
  onView,
  onClose,
  data,
  offline,
  onPlayer,
  onGuide,
  effects,
}: {
  view: HubView | null;
  onView: (view: HubView) => void;
  onClose: () => void;
  data: Feed | null;
  offline: boolean;
  onPlayer: (player: Player) => void;
  onGuide: () => void;
  effects: Effects;
}) {
  const leaders = ranked(data?.players ?? [], DEFAULT_FILTERS).slice(0, 3);
  return (
    <Modal
      open={view !== null}
      onClose={onClose}
      title="GlobalTiers community"
      className="community-hub"
    >
      <div className="hub-brand">
        <BrandLogo />
        <span>
          GLOBALTIERS<small>The competitive community</small>
        </span>
      </div>
      <div
        className="hub-tabs"
        role="tablist"
        aria-label="Community sections"
        onKeyDown={(event) => {
          const buttons = [
              ...event.currentTarget.querySelectorAll<HTMLButtonElement>(
                '[role="tab"]',
              ),
            ],
            i = buttons.indexOf(event.target as HTMLButtonElement);
          const next =
            event.key === "ArrowRight"
              ? (i + 1) % buttons.length
              : event.key === "ArrowLeft"
                ? (i + buttons.length - 1) % buttons.length
                : event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? buttons.length - 1
                    : -1;
          if (next >= 0) {
            event.preventDefault();
            buttons[next].click();
            buttons[next].focus();
          }
        }}
      >
        {views.map((v) => (
          <button
            key={v.id}
            role="tab"
            id={`hub-tab-${v.id}`}
            aria-controls={`hub-panel-${v.id}`}
            aria-selected={view === v.id}
            tabIndex={view === v.id ? 0 : -1}
            onClick={() => onView(v.id)}
          >
            <v.icon size={14} />
            {v.name}
          </button>
        ))}
      </div>
      <div
        className="hub-panel"
        id={`hub-panel-${view}`}
        role="tabpanel"
        aria-labelledby={`hub-tab-${view}`}
      >
        {offline && (
          <p className="hub-notice" role="status">
            Connection interrupted. Availability may have changed.
          </p>
        )}
        {view === "testers" && (
          <TesterDirectory data={data} offline={offline} effects={effects} />
        )}
        {view === "community" && (
          <>
            <div className="community-cover">
              <BrandLogo />
              <span>
                <ShieldCheck size={13} /> OFFICIAL COMMUNITY
              </span>
            </div>
            <h2>One community. Every arena.</h2>
            <p>
              Get tested, meet your next rival and follow the competition in the
              GlobalTiers Discord.
            </p>
            <div className="community-facts">
              <span>
                <b>{data?.players.length ?? "—"}</b>ranked players
              </span>
              <span>
                <b>8</b>gamemodes
              </span>
              <span>
                <b>EU · NA · AS</b>testing regions
              </span>
            </div>
            <a
              className="button primary hub-join"
              href={DISCORD}
              target="_blank"
              rel="noreferrer"
            >
              Join GlobalTiers <ExternalLink size={16} />
            </a>
            <div className="community-links">
              <a
                href="https://discord.com/channels/1477756248928813212/1579184663694413997"
                target="_blank"
                rel="noreferrer"
              >
                <ShieldCheck size={18} />
                <span>
                  <b>Support & appeals</b>
                  <small>Private help from the team</small>
                </span>
                <ExternalLink size={15} />
              </a>
              <button onClick={onGuide}>
                <BookOpen size={18} />
                <span>
                  <b>How the tierlist works</b>
                  <small>Testing, tiers and points</small>
                </span>
              </button>
            </div>
          </>
        )}
        {view === "activity" && (
          <>
            <h2>Recent tier changes</h2>
            <p>The latest published placements across GlobalTiers.</p>
            <div className="hub-activity">
              {data?.events.slice(0, 20).map((e) => (
                <div key={e.id}>
                  <ModeIcon mode={e.mode} />
                  <span>
                    <b>{e.name}</b>
                    <small>
                      {MODES.find((m) => m.id === e.mode)!.name} · {e.region} ·{" "}
                      {relativeTime(e.at)}
                    </small>
                  </span>
                  {e.tier ? (
                    <TierBadge tier={e.tier} />
                  ) : (
                    <small>Removed</small>
                  )}
                </div>
              ))}
            </div>
            {!data?.events.length && (
              <div className="hub-empty">
                <Activity size={28} />
                <h3>No published changes yet</h3>
                <p>Completed placements will appear here.</p>
              </div>
            )}
          </>
        )}
        {view === "highlights" && (
          <>
            <h2>Leaderboard highlights</h2>
            <p>
              The current overall leaders. Every point comes from a published
              placement.
            </p>
            <div className="hub-leaders">
              {leaders.map((p, i) => (
                <button
                  className={`hub-leader leader-${i + 1}`}
                  key={p.uuid}
                  onClick={() => {
                    onClose();
                    onPlayer(p);
                  }}
                >
                  <span className="leader-place">
                    <Trophy size={20} />
                    {i + 1}
                  </span>
                  <Avatar player={p} size={48} />
                  <span>
                    <strong>{p.name}</strong>
                    <small>
                      {p.region} · {Object.keys(p.tiers).length} ranked modes
                    </small>
                  </span>
                  <b>
                    {p.points}
                    <small>points</small>
                  </b>
                </button>
              ))}
            </div>
            {!leaders.length && (
              <div className="hub-empty">
                <Trophy size={28} />
                <h3>The first rank is waiting</h3>
                <p>Earn a placement through official testing.</p>
              </div>
            )}
            <p className="hub-footnote">
              This reflects the current leaderboard, rather than a historical
              hall of fame.
            </p>
          </>
        )}
        {view === "events" && (
          <>
            <h2>Community events</h2>
            <div className="event-feature">
              <CalendarDays size={34} />
              <h3>Find your next competition</h3>
              <p>
                Tournament announcements and sign-ups are shared in the
                GlobalTiers Discord. Follow the event’s official post for its
                rules, schedule and results.
              </p>
              <a
                className="button primary"
                href={DISCORD}
                target="_blank"
                rel="noreferrer"
              >
                View Discord events <ExternalLink size={14} />
              </a>
            </div>
            <p className="hub-footnote">
              No tournament bracket has been published to the website.
            </p>
          </>
        )}
        {view === "resources" && (
          <>
            <h2>Player resources</h2>
            <div className="community-links">
              <button onClick={onGuide}>
                <BookOpen size={20} />
                <span>
                  <b>Testing guide</b>
                  <small>Regions, evaluations and ranking points</small>
                </span>
              </button>
              <a href={DISCORD} target="_blank" rel="noreferrer">
                <Users size={20} />
                <span>
                  <b>Official kits & announcements</b>
                  <small>Use the current resources in Discord</small>
                </span>
                <ExternalLink size={14} />
              </a>
            </div>
            <div className="resource-status">
              <span>Tier Tagger</span>
              <strong>Coming soon</strong>
              <p>Follow official announcements for availability.</p>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
