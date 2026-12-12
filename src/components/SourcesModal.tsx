import type { Dictionary } from "../i18n/translations";
import type { SourceStatus } from "../types/events";

interface SourcesModalProps {
  isOpen: boolean;
  sources: SourceStatus[];
  dict: Dictionary;
  onClose: () => void;
}

export function SourcesModal({ isOpen, sources, dict, onClose }: SourcesModalProps) {
  if (!isOpen) return null;

  const openSources = sources.filter((s) => s.kind === "open");
  const keyedSources = sources.filter((s) => s.kind === "keyed");

  function renderRow(src: SourceStatus) {
    return (
      <div key={src.id} className="source-row">
        <div className="source-row-top">
          <span className="source-name">{src.name}</span>
          <span className={`source-status-pill source-status-pill--${src.status}`}>
            {dict.statusLabels[src.status]}
            {src.count > 0 ? ` · ${src.count}` : ""}
          </span>
        </div>
        <div className="source-note">
          {src.status === "skipped_no_key" && src.envVar
            ? dict.sourcesKeyHint(src.envVar)
            : src.note}
        </div>
      </div>
    );
  }

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={dict.sourcesTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer-panel">
        <div className="drawer-header">
          <div>
            <h2 className="drawer-title">{dict.sourcesTitle}</h2>
            <p className="drawer-subtitle">{dict.sourcesSubtitle}</p>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="drawer-body">
          <div className="source-group-title">{dict.sourcesOpenGroup}</div>
          {openSources.map(renderRow)}

          <div className="source-group-title">{dict.sourcesKeyedGroup}</div>
          {keyedSources.map(renderRow)}
        </div>
      </aside>
    </div>
  );
}
