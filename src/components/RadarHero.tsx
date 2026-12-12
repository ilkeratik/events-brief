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
  onOpenCalendar: () => void;
  onFilterWeekend: () => void;
}

export function RadarHero({
  spotlight,
  upNext,
  savedIds,
  locale,
  dict,
  onSelectEvent,
  onToggleSave,
  onOpenCalendar,
  onFilterWeekend
}: RadarHeroProps) {
  const isSpotlightSaved = savedIds.has(spotlight.id);
  const carouselItems = [spotlight, ...upNext];

  return (
    <>
      {/* Mobile-First Horizontal Scroll-Snap Highlight Carousel (DICE / Fever style) */}
      <section className="mobile-carousel-wrap" aria-label={dict.quickRadarTitle}>
        <div className="mobile-carousel-head">
          <h1 className="mobile-carousel-title">{dict.quickRadarTitle}</h1>
          <button type="button" className="mobile-carousel-link" onClick={onOpenCalendar}>
            {dict.calendarView} →
          </button>
        </div>

        <div className="mobile-carousel-track">
          {carouselItems.map((ev, idx) => {
            const isSaved = savedIds.has(ev.id);
            const stamp = getDateStampParts(ev.startAt, locale);
            return (
              <article
                key={ev.id}
                className="carousel-card"
                onClick={() => onSelectEvent(ev)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectEvent(ev);
                  }
                }}
              >
                {ev.image && (
                  <img
                    className="carousel-card-bg"
                    src={ev.image}
                    alt={ev.title}
                    loading={idx === 0 ? "eager" : "lazy"}
                  />
                )}
                <div className="spotlight-scrim" aria-hidden="true" />

                <div className="carousel-card-top">
                  <div className="date-stamp" aria-hidden="true">
                    <span className="date-stamp-month">{stamp.month}</span>
                    <span className="date-stamp-day">{stamp.day}</span>
                  </div>
                  <button
                    type="button"
                    className={`carousel-save-btn ${isSaved ? "is-saved" : ""}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSave(ev.id);
                    }}
                    aria-label={isSaved ? dict.saved : dict.save}
                  >
                    {isSaved ? "★" : "☆"}
                  </button>
                </div>

                <div className="carousel-card-content">
                  <div className="spotlight-kicker">
                    <span
                      className={`spotlight-city ${
                        ev.city === "lisbon" ? "spotlight-city--lisbon" : ""
                      }`}
                    >
                      {dict.cities[ev.city]}
                    </span>
                    <span className="spotlight-badge">
                      {dict.categories[ev.category].short}
                    </span>
                  </div>
                  <h2 className="carousel-card-title">{ev.title}</h2>
                  <div className="carousel-card-meta">
                    <span className="spotlight-time">
                      {formatEventSchedule(ev.startAt, locale)}
                    </span>
                    <span>· {ev.venue}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Desktop Split Spotlight + Quick Radar */}
      <section className="radar-hero desktop-radar-hero" aria-label={dict.spotlightBadge}>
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
            <button type="button" className="btn-primary" onClick={onOpenCalendar}>
              ✦ {dict.openCalendarCta}
            </button>
            <button type="button" className="btn-secondary" onClick={onFilterWeekend}>
              {dict.tonightWeekendCta}
            </button>
          </div>
        </aside>
      </section>
    </>
  );
}
