import { useState } from "react";
import { Bookmark, Plus, X } from "lucide-react";
import { filterSearch, readFilters, MODES, type Filters } from "./model";

const KEY = "gt.views";
function readViews(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(value)
      ? [
          ...new Set(
            value
              .filter(
                (v): v is string => typeof v === "string" && v.length < 500,
              )
              .map((v) => filterSearch(readFilters(v))),
          ),
        ].slice(0, 5)
      : [];
  } catch {
    return [];
  }
}
export function SavedViews({
  filters,
  update,
}: {
  filters: Filters;
  update: (filters: Filters) => void;
}) {
  const [views, setViews] = useState(readViews);
  const current = filterSearch(filters);
  function save(next: string[]) {
    setViews(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* Optional local preferences. */
    }
  }
  const label = (value: string) => {
    const f = readFilters(value);
    return [
      MODES.find((m) => m.id === f.mode)!.name,
      f.region === "all" ? "Global" : f.region,
      f.tier !== "all" ? f.tier : "",
      f.query,
      f.watchlist ? "Watchlist" : "",
      f.sort !== "rank" ? (f.sort === "name" ? "A–Z" : "Latest") : "",
    ]
      .filter(Boolean)
      .join(" / ");
  };
  return (
    <div className="saved-views" aria-label="Saved leaderboard views">
      <span>
        <Bookmark size={14} /> Saved views
      </span>
      {views.map((view) => (
        <div className="saved-view" key={view}>
          <button
            onClick={() => update(readFilters(view))}
            aria-pressed={view === current}
          >
            {label(view)}
          </button>
          <button
            aria-label={`Delete saved view ${label(view)}`}
            onClick={() => save(views.filter((v) => v !== view))}
          >
            <X size={12} />
          </button>
        </div>
      ))}
      <button
        className="save-view"
        disabled={views.includes(current) || views.length === 5}
        onClick={() => save([...views, current])}
      >
        <Plus size={13} />
        {views.includes(current)
          ? "View saved"
          : views.length === 5
            ? "5 views saved"
            : "Save this view"}
      </button>
    </div>
  );
}
