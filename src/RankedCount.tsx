import { Users } from "lucide-react";

export function RankedCount({ count }: { count: number | null }) {
  const label =
    count === null
      ? "Loading ranked player count"
      : `${count.toLocaleString("en-US")} ranked ${count === 1 ? "player" : "players"}`;
  return (
    <div
      className="ranked-count"
      role="status"
      aria-label={label}
      title="Players currently listed in the global rankings."
    >
      <Users size={14} aria-hidden="true" />
      <span className="ranked-count-label" aria-hidden="true">
        Ranked players
      </span>
      <strong key={count ?? "loading"} aria-hidden="true">
        {count === null ? "\u2014" : count.toLocaleString("en-US")}
      </strong>
    </div>
  );
}
