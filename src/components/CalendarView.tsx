import { useMemo, useState, type CSSProperties } from "react";
import type { Dictionary } from "../i18n/translations";
import { CATEGORIES, type EventItem, type Locale } from "../types/events";
import { formatLongDate, getLisbonDateKey } from "../utils/format";

interface CalendarViewProps {
  events: EventItem[];
  editionDate: string;
  savedIds: Set<string>;
  locale: Locale;
  dict: Dictionary;
  onSelectEvent: (ev: EventItem) => void;
  onToggleSave: (id: string) => void;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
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

export function CalendarView({
  events,
  editionDate,
  savedIds,
  locale,
  dict,
  onSelectEvent,
  onToggleSave
}: CalendarViewProps) {
  const [selectedDay, setSelectedDay] = useState<string>(editionDate);
  const [viewYear, setViewYear] = useState<number>(() => Number(editionDate.slice(0, 4)) || 2026);
  const [viewMonth, setViewMonth] = useState<number>(() => (Number(editionDate.slice(5, 7)) || 12) - 1);

  const localeTag = locale === "pt" ? "pt-PT" : "en-US";

  // Map YYYY-MM-DD -> EventItem[]
  const eventsByDay = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const ev of events) {
      const key = getLisbonDateKey(ev.startAt);
      if (!key) continue;
      const list = map.get(key) ?? [];
      list.push(ev);
      map.set(key, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());
    }
    return map;
  }, [events]);

  // Quick-jump months that actually have upcoming events
  const activeMonths = useMemo(() => {
    const map = new Map<string, { year: number; month: number; count: number; firstDay: string }>();
    for (const [dayKey, list] of eventsByDay.entries()) {
      if (dayKey < editionDate.slice(0, 7) + "-01") continue;
      const ym = dayKey.slice(0, 7);
      const existing = map.get(ym);
      if (!existing) {
        map.set(ym, {
          year: Number(ym.slice(0, 4)),
          month: Number(ym.slice(5, 7)) - 1,
          count: list.length,
          firstDay: dayKey
        });
      } else {
        existing.count += list.length;
        if (dayKey < existing.firstDay) existing.firstDay = dayKey;
      }
    }
    return [...map.values()].sort((a, b) => a.year - b.year || a.month - b.month).slice(0, 6);
  }, [eventsByDay, editionDate]);

  // Build Monday-first 6-week calendar cells
  const cells = useMemo(() => {
    const firstOfMonth = new Date(Date.UTC(viewYear, viewMonth, 1));
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    // Monday = 0 ... Sunday = 6
    const startOffset = (firstOfMonth.getUTCDay() + 6) % 7;

    const grid: Array<{ dateKey: string | null; dayNum: number | null }> = [];
    for (let i = 0; i < startOffset; i++) {
      grid.push({ dateKey: null, dayNum: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(d)}`;
      grid.push({ dateKey, dayNum: d });
    }
    while (grid.length % 7 !== 0) {
      grid.push({ dateKey: null, dayNum: null });
    }
    return grid;
  }, [viewYear, viewMonth]);

  const monthHeading = useMemo(() => {
    const d = new Date(Date.UTC(viewYear, viewMonth, 15));
    return d.toLocaleDateString(localeTag, {
      month: "long",
      year: "numeric",
      timeZone: "UTC"
    });
  }, [viewYear, viewMonth, localeTag]);

  function stepMonth(delta: number) {
    const d = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(d.getUTCFullYear());
    setViewMonth(d.getUTCMonth());
  }

  function jumpToToday() {
    setViewYear(Number(editionDate.slice(0, 4)));
    setViewMonth(Number(editionDate.slice(5, 7)) - 1);
    setSelectedDay(editionDate);
  }

  function jumpToMonth(year: number, month: number, firstDay: string) {
    setViewYear(year);
    setViewMonth(month);
    setSelectedDay(firstDay);
  }

  const selectedEvents = eventsByDay.get(selectedDay) ?? [];

  return (
    <section className="calendar-layout" aria-label={dict.calendarView}>
      <div className="calendar-card">
        <div className="calendar-toolbar">
          <div className="calendar-nav-group">
            <button
              type="button"
              className="btn-icon"
              onClick={() => stepMonth(-1)}
              aria-label="Previous month"
            >
              ‹
            </button>
            <h2 className="calendar-month-title">{monthHeading}</h2>
            <button
              type="button"
              className="btn-icon"
              onClick={() => stepMonth(1)}
              aria-label="Next month"
            >
              ›
            </button>
          </div>

          <button type="button" className="btn-secondary calendar-today-btn" onClick={jumpToToday}>
            {dict.calendarJumpToday}
          </button>
        </div>

        {activeMonths.length > 1 && (
          <div className="calendar-month-chips">
            {activeMonths.map((m) => {
              const isCurrent = m.year === viewYear && m.month === viewMonth;
              const label = new Date(Date.UTC(m.year, m.month, 15))
                .toLocaleDateString(localeTag, { month: "short", timeZone: "UTC" })
                .replace(".", "");
              return (
                <button
                  key={`${m.year}-${m.month}`}
                  type="button"
                  className={`filter-pill ${isCurrent ? "is-active" : ""}`}
                  onClick={() => jumpToMonth(m.year, m.month, m.firstDay)}
                >
                  <span>
                    {label} {m.year !== Number(editionDate.slice(0, 4)) ? m.year : ""}
                  </span>
                  <span className="pill-count">{m.count}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="calendar-weekdays">
          {dict.weekdaysShort.map((wd) => (
            <div key={wd} className="calendar-weekday">
              {wd}
            </div>
          ))}
        </div>

        <div className="calendar-grid">
          {cells.map((cell, idx) => {
            if (!cell.dateKey || cell.dayNum === null) {
              return <div key={`empty-${idx}`} className="cal-cell cal-cell--empty" />;
            }

            const dayEvents = eventsByDay.get(cell.dateKey) ?? [];
            const isToday = cell.dateKey === editionDate;
            const isSelected = cell.dateKey === selectedDay;
            const uniqueCats = [...new Set(dayEvents.map((e) => e.category))].slice(0, 4);

            return (
              <button
                key={cell.dateKey}
                type="button"
                className={`cal-cell ${dayEvents.length > 0 ? "has-events" : ""} ${
                  isToday ? "is-today" : ""
                } ${isSelected ? "is-selected" : ""}`}
                onClick={() => setSelectedDay(cell.dateKey!)}
              >
                <span className="cal-day-num">{cell.dayNum}</span>
                {dayEvents.length > 0 && (
                  <div className="cal-cell-foot">
                    <div className="cal-dots">
                      {uniqueCats.map((cat) => (
                        <span
                          key={cat}
                          className="cal-dot"
                          style={{ background: CATEGORIES[cat].color }}
                        />
                      ))}
                    </div>
                    <span className="cal-count">{dayEvents.length}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <aside className="calendar-day-panel" aria-live="polite">
        <div className="calendar-panel-header">
          <div>
            <div className="mono-meta" style={{ color: "var(--accent)" }}>
              {selectedDay === editionDate ? dict.todayLabel : selectedDay}
            </div>
            <h3 className="calendar-panel-title">{formatLongDate(selectedDay, locale)}</h3>
          </div>
          <span className="pill-count">{dict.eventsCount(selectedEvents.length)}</span>
        </div>

        {selectedEvents.length === 0 ? (
          <div className="calendar-empty">
            <p>{dict.calendarNoEvents}</p>
          </div>
        ) : (
          <div className="calendar-event-list">
            {selectedEvents.map((ev) => {
              const isSaved = savedIds.has(ev.id);
              return (
                <article
                  key={ev.id}
                  className="cal-event-item"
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
                  <div className="cal-event-time">{formatTimeOnly(ev.startAt)}</div>
                  <div className="cal-event-body">
                    <div className="cal-event-badges">
                      <span className={`city-badge city-badge--${ev.city}`}>
                        {dict.cities[ev.city]}
                      </span>
                      <span className="cat-label">
                        <span className="cat-dot" />
                        {dict.categories[ev.category].short}
                      </span>
                      {ev.isFree && <span className="free-badge">{dict.freeTag}</span>}
                    </div>
                    <div className="cal-event-title">{ev.title}</div>
                    <div className="cal-event-venue">{ev.venue}</div>
                  </div>
                  <button
                    type="button"
                    className={`card-action-btn ${isSaved ? "is-saved" : ""}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSave(ev.id);
                    }}
                    aria-label={isSaved ? dict.saved : dict.save}
                  >
                    {isSaved ? "★" : "☆"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </aside>
    </section>
  );
}
