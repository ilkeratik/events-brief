import type { CSSProperties } from "react";
import type { Dictionary } from "../i18n/translations";
import { CATEGORIES, type EventItem, type Locale } from "../types/events";
import { formatEventSchedule } from "../utils/format";

interface EventCardProps {
  event: EventItem;
  isSeen: boolean;
  isSaved: boolean;
  locale: Locale;
  dict: Dictionary;
  onMarkSeen: (id: string) => void;
  onToggleSave: (id: string) => void;
  onOpenInReels: (id: string) => void;
}

export function EventCard({
  event,
  isSeen,
  isSaved,
  locale,
  dict,
  onMarkSeen,
  onToggleSave,
  onOpenInReels
}: EventCardProps) {
  const catColor = CATEGORIES[event.category].color;

  return (
    <article
      className={`event-card ${isSeen ? "is-seen" : ""}`}
      style={{ "--cat-color": catColor } as CSSProperties}
    >
      {event.image && (
        <a
          href={event.url}
          target="_blank"
          rel="noopener noreferrer"
          className="event-card-media"
          onClick={() => onMarkSeen(event.id)}
        >
          <img src={event.image} alt={event.title} loading="lazy" />
        </a>
      )}

      <div className="event-card-body">
        <div className="event-card-top">
          <div className="event-card-tags">
            <span className={`city-badge city-badge--${event.city}`}>
              {dict.cities[event.city]}
            </span>
            {event.isFree && <span className="free-badge">{dict.freeTag}</span>}
            {event.price && !event.isFree && <span className="mono-meta">{event.price}</span>}
          </div>
          {isSeen && <span className="mono-meta">{dict.seenTag}</span>}
        </div>

        <h3 className="event-card-title">
          <a
            href={event.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onMarkSeen(event.id)}
          >
            {event.title}
          </a>
        </h3>

        <div className="event-card-schedule">{formatEventSchedule(event.startAt, locale)}</div>
        <div className="event-card-venue">
          {event.venue}
          {event.neighborhood ? ` · ${event.neighborhood}` : ""}
        </div>

        <p className="event-card-summary">{event.summary}</p>

        <div className="event-card-footer">
          <span
            className="card-source"
            title={
              event.alsoOn && event.alsoOn.length > 0
                ? `${event.source} · ${dict.alsoOn} ${event.alsoOn.join(", ")}`
                : event.source
            }
          >
            {event.source}
            {event.alsoOn && event.alsoOn.length > 0 ? ` +${event.alsoOn.length}` : ""}
          </span>

          <div className="card-actions">
            <button
              type="button"
              className="card-action-btn"
              onClick={() => onOpenInReels(event.id)}
              title={dict.openInReels}
            >
              ▶
            </button>
            <button
              type="button"
              className={`card-action-btn ${isSaved ? "is-saved" : ""}`}
              onClick={() => onToggleSave(event.id)}
              aria-label={isSaved ? dict.saved : dict.save}
            >
              {isSaved ? "★" : "☆"}
            </button>
            <a
              href={event.url}
              target="_blank"
              rel="noopener noreferrer"
              className="card-action-btn"
              onClick={() => onMarkSeen(event.id)}
            >
              {dict.ticketsShort} ↗
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
