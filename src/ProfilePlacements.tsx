import { MODES, POINTS, type Player, type Gamemode } from "./model";
import { TierDetails } from "./TierDetails";
import { TierBadge } from "./Dialogs";
import { ModeIcon } from "./ModeIcon";
export function ProfilePlacements({ player }: { player: Player }) {
  const modes = [...MODES.slice(1)].sort(
    (a, b) =>
      (POINTS[player.tiers[b.id as Gamemode]?.tier as keyof typeof POINTS] ||
        0) -
      (POINTS[player.tiers[a.id as Gamemode]?.tier as keyof typeof POINTS] ||
        0),
  );
  return (
    <div className="profile-tier-grid arena-tier-grid">
      {modes.map((m, i) => {
        const tier = player.tiers[m.id as Gamemode];
        return (
          <TierDetails
            key={m.id}
            player={player}
            naturalLabel
            mode={m.id as Gamemode}
            className={`profile-tier-cell profile-tier-trigger ${i === 0 && tier ? "featured-placement" : ""} ${tier ? "tier-panel-" + tier.tier.slice(-1) : "unplaced-panel"}`}
          >
            <ModeIcon mode={m.id} />
            <span className="profile-mode-name">
              {m.name}
              {i === 0 && tier && <small>STRONGEST PLACEMENT</small>}
            </span>
            {tier ? (
              <>
                <TierBadge tier={tier.tier} help={false} />
                <small className="profile-peak">
                  Peak <strong>{tier.peak}</strong>
                </small>
                <span className="placement-points">
                  +{POINTS[tier.tier]} <small>pts</small>
                </span>
              </>
            ) : (
              <span className="unranked">Not tested</span>
            )}
          </TierDetails>
        );
      })}
    </div>
  );
}
