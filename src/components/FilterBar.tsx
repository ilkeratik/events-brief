import type { RefObject } from "react";
import type { Dictionary } from "../i18n/translations";
import {
  CATEGORIES,
  CATEGORY_ORDER,
  type CityFilter,
  type EventItem,
  type FilterCategory,
  type TimeWindow
} from "../types/events";

interface FilterBarProps {
  events: EventItem[];
  savedIds: Set<string>;
  city: CityFilter;
  timeWindow: TimeWindow;
  activeCategory: FilterCategory;
  searchQuery: string;
  searchInputRef: RefObject<HTMLInputElement | null>;
  dict: Dictionary;
  onSelectCity: (city: CityFilter) => void;
  onSelectTimeWindow: (window: TimeWindow) => void;
  onSelectCategory: (cat: FilterCategory) => void;
  onSearchChange: (q: string) => void;
}

const CITY_OPTIONS: CityFilter[] = ["all", "porto", "lisbon"];
const TIME_OPTIONS: TimeWindow[] = ["all", "tonight", "weekend", "week", "festivals"];

export function FilterBar({
  events,
  savedIds,
  city,
  timeWindow,
  activeCategory,
  searchQuery,
  searchInputRef,
  dict,
  onSelectCity,
  onSelectTimeWindow,
  onSelectCategory,
  onSearchChange
}: FilterBarProps) {
  const counts = new Map<string, number>();
  let savedCount = 0;
  for (const ev of events) {
    if (city !== "all" && ev.city !== city) continue;
    counts.set(ev.category, (counts.get(ev.category) ?? 0) + 1);
    if (savedIds.has(ev.id)) savedCount += 1;
  }

  return (
    <section className="filter-bar" aria-label="Event filters">
      <div className="filter-row-top">
        <div className="segmented-control" role="group" aria-label="City filter">
          {CITY_OPTIONS.map((c) => (
            <button
              key={c}
              type="button"
              className={`seg-btn ${city === c ? "is-active" : ""}`}
              onClick={() => onSelectCity(c)}
            >
              {dict.cities[c]}
            </button>
          ))}
        </div>

        <div className="segmented-control" role="group" aria-label="Time window filter">
          {TIME_OPTIONS.map((w) => (
            <button
              key={w}
              type="button"
              className={`seg-btn ${timeWindow === w ? "is-active" : ""}`}
              onClick={() => onSelectTimeWindow(w)}
            >
              {dict.timeWindows[w]}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-row-bottom">
        <div className="topic-pills" role="tablist" aria-label="Category filter">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            className={`topic-pill ${activeCategory === "all" ? "is-active" : ""}`}
            onClick={() => onSelectCategory("all")}
          >
            <span>{dict.filterAll}</span>
          </button>

          {CATEGORY_ORDER.map((catId) => {
            const count = counts.get(catId) ?? 0;
            if (count === 0) return null;
            return (
              <button
                key={catId}
                type="button"
                role="tab"
                aria-selected={activeCategory === catId}
                className={`topic-pill ${activeCategory === catId ? "is-active" : ""}`}
                onClick={() => onSelectCategory(catId)}
              >
                <span
                  className="topic-pill-dot"
                  style={{ background: CATEGORIES[catId].color }}
                  aria-hidden="true"
                />
                <span>{dict.categories[catId].short}</span>
                <span className="pill-count">{count}</span>
              </button>
            );
          })}

          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "saved"}
            className={`topic-pill ${activeCategory === "saved" ? "is-active" : ""}`}
            onClick={() => onSelectCategory("saved")}
          >
            <span>{dict.filterSaved}</span>
            {savedCount > 0 && <span className="pill-count">{savedCount}</span>}
          </button>
        </div>

        <div className="search-wrap">
          <svg
            className="search-icon"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={searchInputRef}
            type="search"
            className="search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={dict.searchPlaceholder}
            aria-label={dict.searchPlaceholder}
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
