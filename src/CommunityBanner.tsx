import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { DISCORD } from "./Dialogs";

export function CommunityBanner({ onGuide }: { onGuide: () => void }) {
  return (
    <section className="community-banner" aria-label="Get ranked">
      <div className="community-symbol">
        <BrandLogo />
      </div>
      <div className="banner-copy">
        <span>
          <ShieldCheck size={12} /> Official GlobalTiers testing
        </span>
        <h2>Your next tier starts here.</h2>
        <p>Get tested. Earn your placement. Join the competition.</p>
      </div>
      <div className="banner-actions">
        <button onClick={onGuide}>How to get ranked</button>
        <a
          className="button primary"
          href={DISCORD}
          target="_blank"
          rel="noreferrer"
        >
          Join Discord <ArrowUpRight size={15} />
        </a>
      </div>
    </section>
  );
}
