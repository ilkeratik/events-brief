import type { CSSProperties } from "react";
import type { Dictionary } from "../i18n/translations";
import { CATEGORIES, type EventItem, type Locale } from "../types/events";
import { formatEventSchedule } from "../utils/format";

interface FeaturedEventProps {
  event: EventItem;
  isSaved: boolean;
  locale: Locale;
  dict: Dictionary;
  onMarkSeen: (id: string) => void;
  onToggleSave: (id: string) => void;
  onOpenInReels: (id: string) => void;
}

export function FeaturedEvent({
  event,
  isSaved,
  locale,
  dict,
  onMarkSeen,
  onToggleSave,
  onOpenInReels
}: FeaturedEventProps) {
  const catColor = CATEGORIES[event.category].color;

  return (
    <section className="lead-section" aria-label={dict.spotlightBadge}>
      <article
        className={`lead-card ${event.image ? "has-image" : ""}`}
        style={{ "--cat-color": catColor } as CSSProperties}
      >
        <div>
          <div className="lead-kicker">
            <span className="lead-badge">{dict.spotlightBadge}</span>
            <span className={`city-badge city-badge--${event.city}`}>
              {dict.cities[event.city]}
            </span>
            <span className="cat-label">
              <span className="cat-dot" />
              {dict.categories[event.category].label}
            </span>
            {event.isFree && <span className="free-badge">{dict.freeTag}</span>}
          </div>

          <h2 className="lead-title">
            <a
              href={event.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onMarkSeen(event.id)}
            >
              {event.title}
            </a>
          </h2>

          <div className="lead-meta-strip">
            <span className="meta-chip mono-meta" style={{ color: "var(--accent)" }}>
              {formatEventSchedule(event.startAt, locale)}
            </span>
            <span className="meta-chip">
              <strong>{event.venue}</strong>
              {event.neighborhood ? ` · ${event.neighborhood}` : ""}
            </span>
            {event.price && <span className="meta-chip mono-meta">{event.price}</span>}
          </div>

          <p className="lead-summary">{event.summary}</p>

          <div className="lead-footer">
            <span className="mono-meta">
              {event.source}
              {event.alsoOn && event.alsoOn.length > 0
                ? ` · ${dict.alsoOn} ${event.alsoOn.join(", ")}`
                : ""}
            </span>

            <div className="lead-actions">
              <a
                href={event.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
                onClick={() => onMarkSeen(event.id)}
              >
                {dict.openTickets} ↗
              </a>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onOpenInReels(event.id)}
              >
                {dict.openInReels}
              </button>
              <button
                type="button"
                className={`btn-secondary ${isSaved ? "is-saved" : ""}`}
                onClick={() => onToggleSave(event.id)}
              >
                {isSaved ? `★ ${dict.saved}` : `☆ ${dict.save}`}
              </button>
            </div>
          </div>
        </div>

        {event.image && (
          <div className="lead-media">
            <img src={event.image} alt={event.title} loading="eager" />
          </div>
        )}
      </article>
    </section>
  );
}
