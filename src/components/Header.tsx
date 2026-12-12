import type { Theme } from "../hooks/useTheme";
import type { Dictionary } from "../i18n/translations";
import type { CityFilter, Locale, ViewMode } from "../types/events";
import { formatShortDate } from "../utils/format";

interface HeaderProps {
  mode: ViewMode;
  theme: Theme;
  locale: Locale;
  dict: Dictionary;
  city: CityFilter;
  portoCount: number;
  lisbonCount: number;
  editionDate: string | null;
  editionNumber: number | null;
  archiveCount: number;
  activeSourcesCount: number;
  totalSourcesCount: number;
  onSelectCity: (city: CityFilter) => void;
  onOpenArchive: () => void;
  onOpenSources: () => void;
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
  editionDate,
  editionNumber,
  archiveCount,
  activeSourcesCount,
  totalSourcesCount,
  onSelectCity,
  onOpenArchive,
  onOpenSources,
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
              onChangeMode("cards");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <span className="brand-tile" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <path d="M12 3v18M3 12h18" />
                <circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span className="brand-text">
              <span className="brand-name">{dict.siteTitle}</span>
              <span className="brand-edition">
                {editionDate
                  ? `${dict.editionPrefix} #${editionNumber ?? 1} · ${formatShortDate(editionDate, locale)}`
                  : dict.siteTagline}
              </span>
            </span>
          </button>
        </div>

        <div className="header-center">
          <div className="segmented-control" role="group" aria-label="City switcher">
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

          <div className="segmented-control" role="tablist" aria-label="View mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "cards"}
              className={`seg-btn ${mode === "cards" ? "is-active" : ""}`}
              onClick={() => onChangeMode("cards")}
            >
              <span>{dict.cardsView}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "agenda"}
              className={`seg-btn ${mode === "agenda" ? "is-active" : ""}`}
              onClick={() => onChangeMode("agenda")}
              title={`${dict.agendaView} (V)`}
            >
              <span>{dict.agendaView}</span>
              <span className="kbd-hint">V</span>
            </button>
          </div>
        </div>

        <div className="header-right">
          <button
            type="button"
            className="btn-ghost"
            onClick={onOpenSources}
            aria-label={dict.sources}
            title={dict.sourcesTitle}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="2" />
              <path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14" />
            </svg>
            <span>{dict.sources}</span>
            <span className="pill-count">
              {activeSourcesCount}/{totalSourcesCount}
            </span>
          </button>

          <button
            type="button"
            className="btn-ghost"
            onClick={onOpenArchive}
            aria-label={dict.archive}
            title={`${dict.archive} (A)`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="4" rx="1" />
              <path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" />
              <path d="M10 12h4" />
            </svg>
            <span className="pill-count">{archiveCount}</span>
          </button>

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
