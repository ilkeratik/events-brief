import type { Dictionary } from "../i18n/translations";
import type { FilterCategory, ViewMode } from "../types/events";

interface BottomNavProps {
  mode: ViewMode;
  activeCategory: FilterCategory;
  savedCount: number;
  dict: Dictionary;
  onSelectExplore: () => void;
  onSelectCalendar: () => void;
  onFocusSearch: () => void;
  onSelectSaved: () => void;
}

export function BottomNav({
  mode,
  activeCategory,
  savedCount,
  dict,
  onSelectExplore,
  onSelectCalendar,
  onFocusSearch,
  onSelectSaved
}: BottomNavProps) {
  const isExploreActive = mode === "explore" && activeCategory !== "saved";
  const isCalendarActive = mode === "calendar";
  const isSavedActive = mode === "explore" && activeCategory === "saved";

  return (
    <nav className="bottom-nav" aria-label="Primary mobile navigation">
      <button
        type="button"
        className={`bottom-nav-item ${isExploreActive ? "is-active" : ""}`}
        onClick={onSelectExplore}
        aria-current={isExploreActive ? "page" : undefined}
      >
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
        <span>{dict.exploreView}</span>
      </button>

      <button
        type="button"
        className={`bottom-nav-item ${isCalendarActive ? "is-active" : ""}`}
        onClick={onSelectCalendar}
        aria-current={isCalendarActive ? "page" : undefined}
      >
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2.5" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        <span>{dict.calendarView}</span>
      </button>

      <button
        type="button"
        className="bottom-nav-item"
        onClick={onFocusSearch}
      >
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7.5" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <span>{dict.cities.all === "All Portugal" ? "Search" : "Pesquisar"}</span>
      </button>

      <button
        type="button"
        className={`bottom-nav-item ${isSavedActive ? "is-active" : ""}`}
        onClick={onSelectSaved}
        aria-current={isSavedActive ? "page" : undefined}
      >
        <span className="bottom-nav-icon-wrap">
          <svg width="21" height="21" viewBox="0 0 24 24" fill={isSavedActive ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          {savedCount > 0 && <span className="bottom-nav-badge">{savedCount}</span>}
        </span>
        <span>{dict.filterSaved}</span>
      </button>
    </nav>
  );
}
