import type { CSSProperties } from "react";
import type { Dictionary } from "../i18n/translations";
import { CATEGORIES, type CategoryId, type EventItem, type Locale } from "../types/events";
import { EventCard } from "./EventCard";

interface CategorySectionProps {
  categoryId: CategoryId;
  events: EventItem[];
  seenIds: Set<string>;
  savedIds: Set<string>;
  locale: Locale;
  dict: Dictionary;
  onSelectEvent: (ev: EventItem) => void;
  onMarkSeen: (id: string) => void;
  onToggleSave: (id: string) => void;
  onOpenInReels: (id: string) => void;
  onSwipeCategory: (cat: CategoryId) => void;
}

export function CategorySection({
  categoryId,
  events,
  seenIds,
  savedIds,
  locale,
  dict,
  onSelectEvent,
  onMarkSeen,
  onToggleSave,
  onOpenInReels,
  onSwipeCategory
}: CategorySectionProps) {
  const catColor = CATEGORIES[categoryId].color;

  return (
    <section
      id={`section-${categoryId}`}
      className="topic-section"
      style={{ "--cat-color": catColor } as CSSProperties}
      aria-labelledby={`heading-${categoryId}`}
    >
      <div className="topic-header">
        <div className="topic-heading-wrap">
          <span className="topic-heading-bar" aria-hidden="true" />
          <h2 id={`heading-${categoryId}`} className="topic-heading">
            {dict.categories[categoryId].label}
          </h2>
          <span className="pill-count">{events.length}</span>
        </div>

        <button
          type="button"
          className="btn-ghost"
          onClick={() => onSwipeCategory(categoryId)}
        >
          <span>{dict.swipeBeat}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <div className="topic-grid">
        {events.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            isSeen={seenIds.has(event.id)}
            isSaved={savedIds.has(event.id)}
            locale={locale}
            dict={dict}
            onSelectEvent={onSelectEvent}
            onMarkSeen={onMarkSeen}
            onToggleSave={onToggleSave}
            onOpenInReels={onOpenInReels}
          />
        ))}
      </div>
    </section>
  );
}
