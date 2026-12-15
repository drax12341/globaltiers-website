import { Activity, BookOpen, Star, Trophy } from "lucide-react";

export function RankingShortcuts({
  watching,
  onRankings,
  onWatchlist,
  onGuide,
}: {
  watching: boolean;
  onRankings: () => void;
  onWatchlist: () => void;
  onGuide: () => void;
}) {
  return (
    <nav className="ranking-shortcuts" aria-label="Ranking shortcuts">
      <button
        onClick={onRankings}
        data-help="Jump to rankings"
        aria-label="Jump to rankings"
      >
        <Trophy size={20} />
        <span>Rankings</span>
      </button>
      <a
        href="#activity"
        data-help="Recent verified tier changes"
        aria-label="Recent activity"
      >
        <Activity size={20} />
        <span>Activity</span>
      </a>
      <button
        onClick={onWatchlist}
        aria-pressed={watching}
        data-help="Your watched players"
        aria-label="Watchlist"
      >
        <Star size={20} />
        <span>Watchlist</span>
      </button>
      <button
        onClick={onGuide}
        data-help="Testing guide and ranking rules"
        aria-label="Testing guide"
      >
        <BookOpen size={20} />
        <span>Guide</span>
      </button>
    </nav>
  );
}
