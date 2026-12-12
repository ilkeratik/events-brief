import type { Dictionary } from "../i18n/translations";
import type { EventItem, Locale } from "../types/events";
import { formatEventSchedule, getDateStampParts } from "../utils/format";

interface RadarHeroProps {
  spotlight: EventItem;
  upNext: EventItem[];
  savedIds: Set<string>;
  locale: Locale;
  dict: Dictionary;
  onSelectEvent: (ev: EventItem) => void;
  onToggleSave: (id: string) => void;
  onStartReels: () => void;
  onStartWeekendReels: () => void;
}

export function RadarHero({
  spotlight,
  upNext,
  savedIds,
  locale,
  dict,
  onSelectEvent,
  onToggleSave,
  onStartReels,
  onStartWeekendReels
}: RadarHeroProps) {
  const isSpotlightSaved = savedIds.has(spotlight.id);

  return (
    <section className="radar-hero" aria-label={dict.spotlightBadge}>
      <article
        className="spotlight-card"
        onClick={() => onSelectEvent(spotlight)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelectEvent(spotlight);
          }
        }}
      >
        {spotlight.image && (
          <img
            className="spotlight-bg"
            src={spotlight.image}
            alt={spotlight.title}
            loading="eager"
          />
        )}
        <div className="spotlight-scrim" aria-hidden="true" />

        <div className="spotlight-content">
          <div className="spotlight-kicker">
            <span className="spotlight-badge">{dict.spotlightBadge}</span>
            <span
              className={`spotlight-city ${
                spotlight.city === "lisbon" ? "spotlight-city--lisbon" : ""
              }`}
            >
              {dict.cities[spotlight.city]}
            </span>
            <span className="spotlight-badge">
              {dict.categories[spotlight.category].short}
            </span>
          </div>

          <h1 className="spotlight-title">{spotlight.title}</h1>

          <div className="spotlight-meta">
            <span className="spotlight-time">
              {formatEventSchedule(spotlight.startAt, locale)}
            </span>
            <span>{spotlight.venue}</span>
          </div>

          <p className="spotlight-summary">{spotlight.summary}</p>

          <div className="spotlight-actions" onClick={(e) => e.stopPropagation()}>
            <a
              href={spotlight.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-hero-primary"
            >
              {dict.openTickets} ↗
            </a>
            <button
              type="button"
              className="btn-hero-ghost"
              onClick={() => onToggleSave(spotlight.id)}
            >
              {isSpotlightSaved ? `★ ${dict.saved}` : `☆ ${dict.save}`}
            </button>
            <button
              type="button"
              className="btn-hero-ghost"
              onClick={() => onSelectEvent(spotlight)}
            >
              {dict.quickViewTitle}
            </button>
          </div>
        </div>
      </article>

      <aside className="quick-radar" aria-label={dict.quickRadarTitle}>
        <div className="quick-radar-header">
          <h2 className="quick-radar-title">{dict.quickRadarTitle}</h2>
          <span className="mono-meta">{dict.eventsCount(upNext.length + 1)}</span>
        </div>

        <div className="quick-radar-list">
          {upNext.map((ev) => {
            const stamp = getDateStampParts(ev.startAt, locale);
            return (
              <button
                key={ev.id}
                type="button"
                className="quick-item"
                onClick={() => onSelectEvent(ev)}
              >
                <div className="quick-thumb">
                  {ev.image ? (
                    <img src={ev.image} alt={ev.title} loading="eager" />
                  ) : (
                    <div className="quick-thumb-date">
                      <span className="quick-thumb-month">{stamp.month}</span>
                      <span className="quick-thumb-day">{stamp.day}</span>
                    </div>
                  )}
                </div>

                <div className="quick-item-info">
                  <div className="quick-item-meta">
                    <span>{dict.cities[ev.city]}</span>
                    <span>·</span>
                    <span>{formatEventSchedule(ev.startAt, locale)}</span>
                  </div>
                  <div className="quick-item-title">{ev.title}</div>
                  <div className="quick-item-venue">{ev.venue}</div>
                </div>

                <span className="quick-arrow" aria-hidden="true">→</span>
              </button>
            );
          })}
        </div>

        <div className="quick-radar-footer">
          <button type="button" className="btn-primary" onClick={onStartReels}>
            ▶ {dict.startReels}
          </button>
          <button type="button" className="btn-secondary" onClick={onStartWeekendReels}>
            {dict.tonightWeekendReels}
          </button>
        </div>
      </aside>
    </section>
  );
}
