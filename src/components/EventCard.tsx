import type { CSSProperties } from "react";
import type { Dictionary } from "../i18n/translations";
import { CATEGORIES, type EventItem, type Locale } from "../types/events";
import { formatEventSchedule, getDateStampParts } from "../utils/format";

interface EventCardProps {
  event: EventItem;
  isSeen: boolean;
  isSaved: boolean;
  locale: Locale;
  dict: Dictionary;
  onSelectEvent: (ev: EventItem) => void;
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
  onSelectEvent,
  onMarkSeen,
  onToggleSave,
  onOpenInReels
}: EventCardProps) {
  const catColor = CATEGORIES[event.category].color;
  const stamp = getDateStampParts(event.startAt, locale);

  return (
    <article
      className={`event-card ${isSeen ? "is-seen" : ""}`}
      style={{ "--cat-color": catColor } as CSSProperties}
      onClick={() => onSelectEvent(event)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelectEvent(event);
        }
      }}
    >
      {event.image ? (
        <div className="event-card-media">
          <img src={event.image} alt={event.title} loading="lazy" />
          <div className="date-stamp" aria-hidden="true">
            <span className="date-stamp-month">{stamp.month}</span>
            <span className="date-stamp-day">{stamp.day}</span>
          </div>
          <span className={`media-city-pill media-city-pill--${event.city}`}>
            {dict.cities[event.city]}
          </span>
        </div>
      ) : (
        <div className="event-card-azulejo">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span className={`city-badge city-badge--${event.city}`}>
              {dict.cities[event.city]}
            </span>
            <span className="cat-label">
              <span className="cat-dot" />
              {dict.categories[event.category].short}
            </span>
          </div>
          <span className="mono-meta" style={{ color: "var(--accent)", fontWeight: 600 }}>
            {stamp.month} {stamp.day}
          </span>
        </div>
      )}

      <div className="event-card-body">
        <div className="event-card-meta-row">
          <span className="event-card-schedule">
            {formatEventSchedule(event.startAt, locale)}
          </span>
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            {event.isFree && <span className="free-badge">{dict.freeTag}</span>}
            {event.price && !event.isFree && <span className="mono-meta">{event.price}</span>}
          </div>
        </div>

        <h3 className="event-card-title">{event.title}</h3>

        <div className="event-card-venue">
          {event.venue}
          {event.neighborhood ? ` · ${event.neighborhood}` : ""}
        </div>

        <p className="event-card-summary">{event.summary}</p>

        <div className="event-card-footer" onClick={(e) => e.stopPropagation()}>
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
              aria-label={dict.openInReels}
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
