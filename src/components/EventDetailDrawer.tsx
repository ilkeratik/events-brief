import type { Dictionary } from "../i18n/translations";
import type { EventItem, Locale } from "../types/events";
import { downloadEventIcs, formatEventSchedule } from "../utils/format";

interface EventDetailDrawerProps {
  event: EventItem | null;
  isSaved: boolean;
  locale: Locale;
  dict: Dictionary;
  onToggleSave: (id: string) => void;
  onOpenInReels: (id: string) => void;
  onShowToast: (msg: string) => void;
  onClose: () => void;
}

export function EventDetailDrawer({
  event,
  isSaved,
  locale,
  dict,
  onToggleSave,
  onOpenInReels,
  onShowToast,
  onClose
}: EventDetailDrawerProps) {
  if (!event) return null;

  async function handleCopyLink() {
    if (!event) return;
    try {
      await navigator.clipboard.writeText(event.url);
      onShowToast(dict.copiedToast);
    } catch {
      onShowToast(event.url);
    }
  }

  function handleAddCalendar() {
    if (!event) return;
    downloadEventIcs(event);
    onShowToast(dict.calendarToast);
  }

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer-panel">
        <div className="drawer-header">
          <div>
            <h2 className="drawer-title">{dict.quickViewTitle}</h2>
            <p className="drawer-subtitle">
              {dict.cities[event.city]} · {dict.categories[event.category].label}
            </p>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="drawer-body">
          {event.image && (
            <div className="detail-hero">
              <img src={event.image} alt={event.title} />
            </div>
          )}

          <div className="detail-badges">
            <span className={`city-badge city-badge--${event.city}`}>
              {dict.cities[event.city]}
            </span>
            <span className="cat-label">
              <span className="cat-dot" />
              {dict.categories[event.category].label}
            </span>
            {event.isFree && <span className="free-badge">{dict.freeTag}</span>}
          </div>

          <h3 className="detail-title">{event.title}</h3>

          <div className="detail-facts">
            <div className="detail-fact-row">
              <span className="detail-fact-label">{dict.detailWhen}</span>
              <strong>{formatEventSchedule(event.startAt, locale)}</strong>
            </div>
            <div className="detail-fact-row">
              <span className="detail-fact-label">{dict.detailWhere}</span>
              <span>
                {event.venue}
                {event.neighborhood ? ` · ${event.neighborhood}` : ""}
              </span>
            </div>
            {(event.price || event.isFree) && (
              <div className="detail-fact-row">
                <span className="detail-fact-label">{dict.detailPrice}</span>
                <span>{event.isFree ? dict.freeTag : event.price}</span>
              </div>
            )}
            <div className="detail-fact-row">
              <span className="detail-fact-label">{dict.detailSource}</span>
              <span>
                {event.source}
                {event.alsoOn && event.alsoOn.length > 0
                  ? ` (+${event.alsoOn.join(", ")})`
                  : ""}
              </span>
            </div>
          </div>

          <p className="detail-summary">{event.summary}</p>

          <div className="detail-actions">
            <a
              href={event.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              {dict.openTickets} ↗
            </a>
            <button
              type="button"
              className={`btn-secondary ${isSaved ? "is-saved" : ""}`}
              onClick={() => onToggleSave(event.id)}
            >
              {isSaved ? `★ ${dict.saved}` : `☆ ${dict.save}`}
            </button>
            <button type="button" className="btn-secondary" onClick={handleAddCalendar}>
              📅 {dict.addToCalendar}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                onClose();
                onOpenInReels(event.id);
              }}
            >
              ▶ {dict.openInReels}
            </button>
            <button type="button" className="btn-secondary" onClick={handleCopyLink}>
              🔗 {dict.reelsShare}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
