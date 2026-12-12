import type { Dictionary } from "../i18n/translations";
import type { EventEdition, Locale } from "../types/events";
import { formatLongDate } from "../utils/format";

interface MastheadProps {
  edition: EventEdition | null;
  locale: Locale;
  dict: Dictionary;
  filteredCount: number;
  onStartReels: () => void;
  onStartWeekendReels: () => void;
}

export function Masthead({
  edition,
  locale,
  dict,
  filteredCount,
  onStartReels,
  onStartWeekendReels
}: MastheadProps) {
  const activeSources = edition ? edition.sources.filter((s) => s.status === "ok").length : 0;
  const totalSources = edition?.sources.length ?? 0;

  return (
    <section className="masthead">
      <div className="masthead-meta">
        <span className="mono-meta">
          {edition ? formatLongDate(edition.date, locale) : "—"}
        </span>
        {edition && (
          <>
            <span className="masthead-dot" aria-hidden="true">·</span>
            <span className="mono-meta">
              {dict.editionPrefix} #{edition.edition}
            </span>
            <span className="masthead-dot" aria-hidden="true">·</span>
            <span className="mono-meta">{dict.eventsCount(filteredCount)}</span>
            {totalSources > 0 && (
              <>
                <span className="masthead-dot" aria-hidden="true">·</span>
                <span className="mono-meta">
                  {dict.sourcesActive(activeSources, totalSources)}
                </span>
              </>
            )}
          </>
        )}
      </div>

      <h1 className="masthead-title">{dict.siteTitle}</h1>
      <p className="masthead-subtitle">{dict.siteTagline}</p>

      {edition && edition.events.length > 0 && (
        <div className="masthead-actions">
          <button type="button" className="btn-primary" onClick={onStartReels}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="6" y="3" width="12" height="18" rx="2.5" />
              <path d="M10 9l5 3-5 3V9z" />
            </svg>
            <span>{dict.startReels}</span>
          </button>

          <button type="button" className="btn-secondary" onClick={onStartWeekendReels}>
            <span>{dict.tonightWeekendReels}</span>
          </button>
        </div>
      )}
    </section>
  );
}
