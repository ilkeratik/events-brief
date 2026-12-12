import type { Theme } from "../hooks/useTheme";
import type { Dictionary } from "../i18n/translations";
import type { CityFilter, Locale, ViewMode } from "../types/events";

interface HeaderProps {
  mode: ViewMode;
  theme: Theme;
  locale: Locale;
  dict: Dictionary;
  city: CityFilter;
  portoCount: number;
  lisbonCount: number;
  onSelectCity: (city: CityFilter) => void;
  onChangeMode: (mode: ViewMode) => void;
  onToggleLocale: () => void;
  onToggleTheme: () => void;
}

export function Header({
  mode,
  theme,
  locale,
  dict,
  city,
  portoCount,
  lisbonCount,
  onSelectCity,
  onChangeMode,
  onToggleLocale,
  onToggleTheme
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="azulejo-trim" aria-hidden="true" />
      <div className="container header-inner">
        <div className="header-brand-group">
          <button
            type="button"
            className="brand-mark"
            onClick={() => {
              onChangeMode("explore");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <span className="brand-tile" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
                <rect x="2.5" y="2.5" width="27" height="27" rx="5" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1.4" />
                <path d="M16 4.5L19.2 12.8L27.5 16L19.2 19.2L16 27.5L12.8 19.2L4.5 16L12.8 12.8L16 4.5Z" fill="currentColor" />
                <circle cx="16" cy="16" r="2.6" fill="var(--accent)" />
                <circle cx="7.5" cy="7.5" r="1.3" fill="currentColor" fillOpacity="0.75" />
                <circle cx="24.5" cy="7.5" r="1.3" fill="currentColor" fillOpacity="0.75" />
                <circle cx="7.5" cy="24.5" r="1.3" fill="currentColor" fillOpacity="0.75" />
                <circle cx="24.5" cy="24.5" r="1.3" fill="currentColor" fillOpacity="0.75" />
              </svg>
            </span>
            <span className="brand-text">
              <span className="brand-name">{dict.siteTitle}</span>
              <span className="brand-edition">{dict.siteTagline}</span>
            </span>
          </button>
        </div>

        {/* Desktop Location Selector */}
        <div className="header-center">
          <div className="segmented-control location-control" role="group" aria-label="Location selector">
            <button
              type="button"
              className={`seg-btn ${city === "all" ? "is-active" : ""}`}
              onClick={() => onSelectCity("all")}
            >
              <span>{dict.cities.all}</span>
              <span className="seg-count">{portoCount + lisbonCount}</span>
            </button>
            <button
              type="button"
              className={`seg-btn ${city === "porto" ? "is-active" : ""}`}
              onClick={() => onSelectCity("porto")}
            >
              <span>{dict.cities.porto}</span>
              <span className="seg-count">{portoCount}</span>
            </button>
            <button
              type="button"
              className={`seg-btn ${city === "lisbon" ? "is-active" : ""}`}
              onClick={() => onSelectCity("lisbon")}
            >
              <span>{dict.cities.lisbon}</span>
              <span className="seg-count">{lisbonCount}</span>
            </button>
          </div>
        </div>

        <div className="header-right">
          {/* Compact Mobile Location Pill (zero extra vertical rows!) */}
          <label className="mobile-city-select-wrap" aria-label="Location selector">
            <svg className="mobile-city-pin" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <select
              className="mobile-city-select"
              value={city}
              onChange={(e) => onSelectCity(e.target.value as CityFilter)}
            >
              <option value="all">{dict.cities.all}</option>
              <option value="porto">{dict.cities.porto}</option>
              <option value="lisbon">{dict.cities.lisbon}</option>
            </select>
          </label>

          {/* Desktop Explore | Calendar tabs */}
          <div className="segmented-control" role="tablist" aria-label="View mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "explore"}
              className={`seg-btn ${mode === "explore" ? "is-active" : ""}`}
              onClick={() => onChangeMode("explore")}
            >
              <span>{dict.exploreView}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "calendar"}
              className={`seg-btn ${mode === "calendar" ? "is-active" : ""}`}
              onClick={() => onChangeMode("calendar")}
              title={`${dict.calendarView} (C)`}
            >
              <span>{dict.calendarView}</span>
              <span className="kbd-hint">C</span>
            </button>
          </div>

          <button
            type="button"
            className="lang-pill"
            onClick={onToggleLocale}
            aria-label={dict.langToggle}
            title={`${dict.langToggle} (L)`}
          >
            {locale === "en" ? "EN" : "PT"}
          </button>

          <button
            type="button"
            className="btn-icon"
            onClick={onToggleTheme}
            aria-label={dict.themeToggle}
            title={`${dict.themeToggle} (T)`}
          >
            {theme === "dark" ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
