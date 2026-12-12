import type { Dictionary } from "../i18n/translations";
import type { ArchiveSummary, Locale } from "../types/events";
import { formatLongDate } from "../utils/format";

interface ArchiveDrawerProps {
  isOpen: boolean;
  issues: ArchiveSummary[];
  activeDate: string | null;
  locale: Locale;
  dict: Dictionary;
  onSelectDate: (date: string) => void;
  onClose: () => void;
}

export function ArchiveDrawer({
  isOpen,
  issues,
  activeDate,
  locale,
  dict,
  onSelectDate,
  onClose
}: ArchiveDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={dict.archiveTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer-panel">
        <div className="drawer-header">
          <div>
            <h2 className="drawer-title">{dict.archiveTitle}</h2>
            <p className="drawer-subtitle">{dict.archiveSubtitle}</p>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="drawer-body">
          {issues.length === 0 ? (
            <p className="drawer-subtitle">{dict.archiveEmpty}</p>
          ) : (
            issues.map((item, idx) => {
              const isActive = item.date === activeDate;
              return (
                <button
                  key={item.date}
                  type="button"
                  className={`archive-item ${isActive ? "is-active" : ""}`}
                  onClick={() => {
                    onSelectDate(item.date);
                    onClose();
                  }}
                >
                  <div className="archive-item-top">
                    <span className="mono-meta">
                      {dict.editionPrefix} #{item.edition} · {formatLongDate(item.date, locale)}
                    </span>
                    {idx === 0 && <span className="lead-badge">{dict.latestBadge}</span>}
                  </div>
                  <div className="archive-item-title">{item.leadTitle}</div>
                  <div className="archive-item-meta">
                    {dict.eventsCount(item.eventCount)} · Porto {item.portoCount} ·{" "}
                    {dict.cities.lisbon} {item.lisbonCount}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
