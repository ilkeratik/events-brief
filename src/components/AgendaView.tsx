import { useMemo, type CSSProperties } from "react";
import type { Dictionary } from "../i18n/translations";
import { CATEGORIES, type EventItem, type Locale } from "../types/events";
import { formatLongDate, getLisbonDateKey } from "../utils/format";

interface AgendaViewProps {
  events: EventItem[];
  editionDate: string;
  savedIds: Set<string>;
  locale: Locale;
  dict: Dictionary;
  onSelectEvent: (ev: EventItem) => void;
  onToggleSave: (id: string) => void;
}

function formatTimeOnly(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const hm = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Lisbon"
  });
  return hm === "00:00" ? "—" : hm;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function AgendaView({
  events,
  editionDate,
  savedIds,
  locale,
  dict,
  onSelectEvent,
  onToggleSave
}: AgendaViewProps) {
  const tomorrowDate = useMemo(() => addDays(editionDate, 1), [editionDate]);

  const groups = useMemo(() => {
    const upcomingMap = new Map<string, EventItem[]>();
    const ongoing: EventItem[] = [];

    for (const ev of events) {
      const key = getLisbonDateKey(ev.startAt);
      if (!key || key < editionDate) {
        ongoing.push(ev);
      } else {
        const list = upcomingMap.get(key) ?? [];
        list.push(ev);
        upcomingMap.set(key, list);
      }
    }

    const sortedDays = [...upcomingMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dayKey, items]) => {
        let prefix = "";
        if (dayKey === editionDate) prefix = `${dict.todayLabel} · `;
        else if (dayKey === tomorrowDate) prefix = `${dict.tomorrowLabel} · `;
        return {
          key: dayKey,
          label: `${prefix}${formatLongDate(dayKey, locale)}`,
          items: items.sort(
            (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
          )
        };
      });

    if (ongoing.length > 0) {
      sortedDays.push({
        key: "ongoing",
        label: dict.ongoingGroup,
        items: ongoing
      });
    }

    return sortedDays;
  }, [events, editionDate, tomorrowDate, locale, dict.todayLabel, dict.tomorrowLabel, dict.ongoingGroup]);

  return (
    <div className="agenda-list">
      {groups.map((group) => (
        <section key={group.key} className="agenda-day">
          <div className="agenda-day-header">
            <h2 className="agenda-day-title">{group.label}</h2>
            <span className="pill-count">{group.items.length}</span>
          </div>

          <div className="agenda-rows">
            {group.items.map((ev) => {
              const isSaved = savedIds.has(ev.id);
              return (
                <article
                  key={ev.id}
                  className="agenda-row"
                  style={{ "--cat-color": CATEGORIES[ev.category].color } as CSSProperties}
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
                  <div className="agenda-time">{formatTimeOnly(ev.startAt)}</div>

                  {ev.image ? (
                    <div className="agenda-thumb">
                      <img src={ev.image} alt={ev.title} loading="lazy" />
                    </div>
                  ) : (
                    <div className="agenda-thumb agenda-thumb--empty">
                      <span className="cat-dot" />
                    </div>
                  )}

                  <div className="agenda-main">
                    <div className="agenda-row-top">
                      <span className={`city-badge city-badge--${ev.city}`}>
                        {dict.cities[ev.city]}
                      </span>
                      <span className="cat-label">
                        <span className="cat-dot" />
                        {dict.categories[ev.category].short}
                      </span>
                      {ev.isFree && <span className="free-badge">{dict.freeTag}</span>}
                    </div>
                    <h3 className="agenda-title">{ev.title}</h3>
                    <div className="agenda-meta">
                      <span>{ev.venue}</span>
                      <span>·</span>
                      <span>{ev.source}</span>
                    </div>
                  </div>

                  <div className="agenda-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className={`card-action-btn ${isSaved ? "is-saved" : ""}`}
                      onClick={() => onToggleSave(ev.id)}
                      aria-label={isSaved ? dict.saved : dict.save}
                    >
                      {isSaved ? "★" : "☆"}
                    </button>
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="card-action-btn"
                    >
                      {dict.ticketsShort} ↗
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
