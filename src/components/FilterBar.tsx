import type { RefObject } from "react";
import type { Dictionary } from "../i18n/translations";
import {
  CATEGORIES,
  CATEGORY_ORDER,
  type CityFilter,
  type EventItem,
  type FilterCategory,
  type TimeWindow,
  type ViewMode
} from "../types/events";
import { matchesTimeWindow } from "../utils/format";

interface FilterBarProps {
  mode: ViewMode;
  events: EventItem[];
  editionDate: string;
  savedIds: Set<string>;
  city: CityFilter;
  timeWindow: TimeWindow;
  activeCategory: FilterCategory;
  freeOnly: boolean;
  searchQuery: string;
  searchOpen: boolean;
  searchInputRef: RefObject<HTMLInputElement | null>;
  dict: Dictionary;
  onSelectTimeWindow: (window: TimeWindow) => void;
  onSelectCategory: (cat: FilterCategory) => void;
  onToggleFreeOnly: () => void;
  onSearchChange: (q: string) => void;
  onCloseSearch: () => void;
}

const TIME_OPTIONS: TimeWindow[] = ["all", "tonight", "tomorrow", "weekend", "week", "festivals"];

export function FilterBar({
  mode,
  events,
  editionDate,
  savedIds,
  city,
  timeWindow,
  activeCategory,
  freeOnly,
  searchQuery,
  searchOpen,
  searchInputRef,
  dict,
  onSelectTimeWindow,
  onSelectCategory,
  onToggleFreeOnly,
  onSearchChange,
  onCloseSearch
}: FilterBarProps) {
  const cityEvents = city === "all" ? events : events.filter((e) => e.city === city);

  const timeCounts = new Map<TimeWindow, number>();
  for (const w of TIME_OPTIONS) {
    timeCounts.set(
      w,
      cityEvents.filter((ev) => matchesTimeWindow(ev, w, editionDate)).length
    );
  }

  const timeFiltered =
    mode === "calendar"
      ? cityEvents
      : cityEvents.filter((ev) => matchesTimeWindow(ev, timeWindow, editionDate));

  const catCounts = new Map<string, number>();
  let savedCount = 0;
  let freeCount = 0;
  for (const ev of timeFiltered) {
    catCounts.set(ev.category, (catCounts.get(ev.category) ?? 0) + 1);
    if (savedIds.has(ev.id)) savedCount += 1;
    if (ev.isFree) freeCount += 1;
  }

  const showMobileSearch = searchOpen || searchQuery.trim().length > 0;

  return (
    <section
      className={`discovery-bar ${mode === "calendar" ? "discovery-bar--compact" : ""}`}
      aria-label="Quick discovery & navigation"
    >
      {/* Mobile-only expandable Search (only shown when Search tab is tapped) */}
      <div className={`discovery-row discovery-row--primary ${showMobileSearch ? "has-mobile-search" : ""}`}>
        {mode !== "calendar" && (
          <div className="pill-scroller" role="group" aria-label="Time window">
            {TIME_OPTIONS.map((w) => {
              const count = timeCounts.get(w) ?? 0;
              return (
                <button
                  key={w}
                  type="button"
                  className={`filter-pill ${timeWindow === w ? "is-active" : ""} ${
                    w === "tonight" ? "filter-pill--live" : ""
                  }`}
                  onClick={() => onSelectTimeWindow(w)}
                >
                  {w === "tonight" && <span className="live-dot" aria-hidden="true" />}
                  <span>{dict.timeWindows[w]}</span>
                  <span className="pill-count">{count}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className={`search-wrap ${showMobileSearch ? "is-mobile-open" : ""}`}>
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
          {(searchQuery || searchOpen) && (
            <button
              type="button"
              className="search-clear"
              onClick={() => {
                onSearchChange("");
                onCloseSearch();
              }}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div className="discovery-row">
        <div className="pill-scroller" role="tablist" aria-label="Categories">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            className={`filter-pill ${activeCategory === "all" ? "is-active" : ""}`}
            onClick={() => onSelectCategory("all")}
          >
            <span>{dict.filterAll}</span>
            <span className="pill-count">{timeFiltered.length}</span>
          </button>

          {CATEGORY_ORDER.map((catId) => {
            const count = catCounts.get(catId) ?? 0;
            if (count === 0) return null;
            return (
              <button
                key={catId}
                type="button"
                role="tab"
                aria-selected={activeCategory === catId}
                className={`filter-pill ${activeCategory === catId ? "is-active" : ""}`}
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

          {freeCount > 0 && (
            <button
              type="button"
              className={`filter-pill ${freeOnly ? "is-active" : ""}`}
              onClick={onToggleFreeOnly}
            >
              <span>{dict.freeOnly}</span>
              <span className="pill-count">{freeCount}</span>
            </button>
          )}

          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "saved"}
            className={`filter-pill desktop-only-pill ${activeCategory === "saved" ? "is-active" : ""}`}
            onClick={() => onSelectCategory("saved")}
          >
            <span>★ {dict.filterSaved}</span>
            {savedCount > 0 && <span className="pill-count">{savedCount}</span>}
          </button>
        </div>
      </div>
    </section>
  );
}
