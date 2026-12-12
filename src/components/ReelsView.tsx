import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Dictionary } from "../i18n/translations";
import {
  CATEGORIES,
  type ArchiveSummary,
  type CategoryId,
  type CityFilter,
  type EventEdition,
  type EventItem,
  type Locale,
  type ReelsDeckMode
} from "../types/events";
import { formatEventSchedule, formatShortDate, matchesTimeWindow, pad2 } from "../utils/format";

interface ReelsViewProps {
  edition: EventEdition;
  previousEdition: ArchiveSummary | null;
  city: CityFilter;
  initialDeckMode: ReelsDeckMode;
  startEventId: string | null;
  startCategory: CategoryId | null;
  savedIds: Set<string>;
  locale: Locale;
  dict: Dictionary;
  onMarkSeen: (id: string) => void;
  onToggleSave: (id: string) => void;
  onSelectPreviousEdition: (date: string) => void;
  onShowToast: (msg: string) => void;
  onClose: () => void;
}

const DECK_MODES: ReelsDeckMode[] = ["all", "topPicks", "tonightWeekend", "saved"];
const AUTO_SPEEDS = [0, 6, 10] as const;

export function ReelsView({
  edition,
  previousEdition,
  city,
  initialDeckMode,
  startEventId,
  startCategory,
  savedIds,
  locale,
  dict,
  onMarkSeen,
  onToggleSave,
  onSelectPreviousEdition,
  onShowToast,
  onClose
}: ReelsViewProps) {
  const [deckMode, setDeckMode] = useState<ReelsDeckMode>(initialDeckMode);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoSeconds, setAutoSeconds] = useState<(typeof AUTO_SPEEDS)[number]>(0);
  const [isPaused, setIsPaused] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const wheelLockRef = useRef(false);

  const deck = useMemo<EventItem[]>(() => {
    const base =
      city === "all"
        ? edition.events
        : edition.events.filter((e) => e.city === city);

    if (deckMode === "topPicks") {
      const seen = new Set<CategoryId>();
      return base.filter((ev) => {
        if (seen.has(ev.category)) return false;
        seen.add(ev.category);
        return true;
      });
    }
    if (deckMode === "tonightWeekend") {
      return base.filter(
        (ev) =>
          matchesTimeWindow(ev, "tonight", edition.date) ||
          matchesTimeWindow(ev, "weekend", edition.date)
      );
    }
    if (deckMode === "saved") {
      return base.filter((ev) => savedIds.has(ev.id));
    }
    return base;
  }, [edition.events, edition.date, city, deckMode, savedIds]);

  const categoryJumpList = useMemo(() => {
    const map = new Map<CategoryId, { firstIdx: number; count: number }>();
    deck.forEach((ev, idx) => {
      const entry = map.get(ev.category);
      if (!entry) map.set(ev.category, { firstIdx: idx, count: 1 });
      else entry.count += 1;
    });
    return [...map.entries()];
  }, [deck]);

  const jumpTo = useCallback(
    (targetIdx: number, smooth = true) => {
      const clamped = Math.max(0, Math.min(targetIdx, deck.length));
      setCurrentIndex(clamped);
      const slide = trackRef.current?.querySelector<HTMLElement>(
        `[data-slide-index="${clamped}"]`
      );
      slide?.scrollIntoView({ behavior: smooth ? "smooth" : "instant", block: "start" });
    },
    [deck.length]
  );

  const skipToNextCategory = useCallback(() => {
    const current = deck[currentIndex];
    if (!current) return;
    const nextIdx = deck.findIndex((e, i) => i > currentIndex && e.category !== current.category);
    jumpTo(nextIdx !== -1 ? nextIdx : deck.length, true);
  }, [deck, currentIndex, jumpTo]);

  useEffect(() => {
    let idx = 0;
    if (startEventId) {
      const found = deck.findIndex((e) => e.id === startEventId);
      if (found !== -1) idx = found;
    } else if (startCategory) {
      const found = deck.findIndex((e) => e.category === startCategory);
      if (found !== -1) idx = found;
    }
    jumpTo(idx, false);
    trackRef.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edition.date]);

  useEffect(() => {
    const active = deck[currentIndex];
    if (active) onMarkSeen(active.id);
  }, [deck, currentIndex, onMarkSeen]);

  useEffect(() => {
    if (autoSeconds <= 0 || isPaused || currentIndex >= deck.length) return;
    const timer = window.setTimeout(() => jumpTo(currentIndex + 1, true), autoSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [autoSeconds, isPaused, currentIndex, deck.length, jumpTo]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    function handleWheel(e: WheelEvent) {
      if (Math.abs(e.deltaY) < 18) return;
      e.preventDefault();
      if (wheelLockRef.current) return;
      wheelLockRef.current = true;
      jumpTo(currentIndex + (e.deltaY > 0 ? 1 : -1), true);
      window.setTimeout(() => {
        wheelLockRef.current = false;
      }, 280);
    }

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [currentIndex, jumpTo]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown" || e.key === "j" || e.key === "J" || e.key === " ") {
        e.preventDefault();
        jumpTo(currentIndex + 1, true);
      } else if (e.key === "ArrowUp" || e.key === "k" || e.key === "K") {
        e.preventDefault();
        jumpTo(currentIndex - 1, true);
      } else if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        skipToNextCategory();
      } else if (e.key === "s" || e.key === "S") {
        const cur = deck[currentIndex];
        if (cur) onToggleSave(cur.id);
      } else if (e.key === "o" || e.key === "O" || e.key === "Enter") {
        const cur = deck[currentIndex];
        if (cur) {
          onMarkSeen(cur.id);
          window.open(cur.url, "_blank", "noopener,noreferrer");
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, deck, jumpTo, skipToNextCategory, onToggleSave, onMarkSeen, onClose]);

  const scrollTimerRef = useRef<number | null>(null);
  function handleTrackScroll() {
    if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = window.setTimeout(() => {
      const el = trackRef.current;
      if (!el) return;
      const slideHeight = el.clientHeight || window.innerHeight;
      const idx = Math.round(el.scrollTop / slideHeight);
      if (idx !== currentIndex) setCurrentIndex(idx);
    }, 65);
  }

  async function handleShare(ev: EventItem) {
    if (navigator.share) {
      try {
        await navigator.share({ title: ev.title, url: ev.url });
        return;
      } catch {
        // cancelled
      }
    }
    try {
      await navigator.clipboard.writeText(ev.url);
      onShowToast(dict.copiedToast);
    } catch {
      onShowToast(ev.url);
    }
  }

  function cycleAutoSpeed() {
    const next = AUTO_SPEEDS[(AUTO_SPEEDS.indexOf(autoSeconds) + 1) % AUTO_SPEEDS.length];
    setAutoSeconds(next);
  }

  function switchDeck(nextMode: ReelsDeckMode) {
    setDeckMode(nextMode);
    setCurrentIndex(0);
    window.requestAnimationFrame(() => {
      trackRef.current?.scrollTo({ top: 0, behavior: "instant" });
    });
  }

  const activeEvent = deck[currentIndex] ?? null;
  const counterLabel =
    deck.length === 0
      ? "00 / 00"
      : currentIndex >= deck.length
        ? `DONE · ${pad2(deck.length)}`
        : `${pad2(currentIndex + 1)} / ${pad2(deck.length)}`;

  return (
    <section
      className="reels-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Fast Reels events view"
    >
      <div className="reels-chrome-top">
        <div className="reels-progress-rail" aria-hidden="true">
          {deck.slice(0, 30).map((ev, i) => (
            <div
              key={ev.id}
              className={`reels-progress-seg ${
                i < currentIndex ? "is-done" : i === currentIndex ? "is-active" : ""
              }`}
            />
          ))}
        </div>

        <div className="reels-topbar">
          <div className="reels-deck-pills">
            {DECK_MODES.map((m) => (
              <button
                key={m}
                type="button"
                className={`reels-pill ${deckMode === m ? "is-active" : ""}`}
                onClick={() => switchDeck(m)}
              >
                {dict.reelsDeck[m]}
              </button>
            ))}
          </div>

          <div className="reels-top-right">
            <span className="reels-counter">{counterLabel}</span>
            <button type="button" className="reels-pill" onClick={cycleAutoSpeed}>
              {autoSeconds === 0 ? dict.reelsAutoOff : `${autoSeconds}s`}
            </button>
            <button type="button" className="reels-pill" onClick={onClose}>
              ✕ {dict.brief}
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className="reels-track"
        tabIndex={0}
        onScroll={handleTrackScroll}
        onPointerDown={() => setIsPaused(true)}
        onPointerUp={() => setIsPaused(false)}
        onPointerCancel={() => setIsPaused(false)}
      >
        {deck.map((ev, idx) => {
          const isSaved = savedIds.has(ev.id);
          return (
            <div key={ev.id} className="reels-slide" data-slide-index={idx}>
              <article
                className="reels-card"
                style={{ "--cat-color": CATEGORIES[ev.category].color } as CSSProperties}
              >
                {ev.image && (
                  <div className="reels-card-hero">
                    <img src={ev.image} alt={ev.title} loading={idx < 3 ? "eager" : "lazy"} />
                  </div>
                )}

                <div className="reels-card-inner">
                  <div className="reels-card-meta">
                    <span className={`city-badge city-badge--${ev.city}`}>
                      {dict.cities[ev.city]}
                    </span>
                    <span className="cat-label">
                      <span className="cat-dot" />
                      {dict.categories[ev.category].label}
                    </span>
                    {ev.isFree && <span className="free-badge">{dict.freeTag}</span>}
                  </div>

                  <h2 className="reels-card-title">{ev.title}</h2>
                  <div className="reels-card-schedule">
                    {formatEventSchedule(ev.startAt, locale)}
                  </div>
                  <div className="reels-card-venue">
                    {ev.venue}
                    {ev.neighborhood ? ` · ${ev.neighborhood}` : ""}
                    {ev.price ? ` · ${ev.price}` : ""}
                  </div>

                  <p className="reels-card-summary">{ev.summary}</p>

                  <div className="reels-card-actions">
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="reels-btn-primary"
                      onClick={() => onMarkSeen(ev.id)}
                    >
                      {dict.openTickets} ↗
                    </a>
                    <button
                      type="button"
                      className={`reels-btn-ghost ${isSaved ? "is-saved" : ""}`}
                      onClick={() => onToggleSave(ev.id)}
                    >
                      {isSaved ? `★ ${dict.saved}` : `☆ ${dict.save}`}
                    </button>
                    <button
                      type="button"
                      className="reels-btn-ghost"
                      onClick={() => handleShare(ev)}
                    >
                      {dict.reelsShare}
                    </button>
                    <button
                      type="button"
                      className="reels-btn-ghost"
                      onClick={skipToNextCategory}
                    >
                      {dict.reelsNextBeat} ⏭
                    </button>
                  </div>
                </div>
              </article>
            </div>
          );
        })}

        <div className="reels-slide" data-slide-index={deck.length}>
          <div className="reels-done-card">
            <h2>{dict.reelsDoneTitle}</h2>
            <p>{dict.reelsDoneSub(deck.length)}</p>
            <div className="reels-done-actions">
              <button type="button" className="reels-btn-primary" onClick={onClose}>
                {dict.reelsBackToBrief}
              </button>
              {previousEdition && (
                <button
                  type="button"
                  className="reels-btn-ghost"
                  onClick={() => onSelectPreviousEdition(previousEdition.date)}
                >
                  {dict.reelsPreviousEdition} ({formatShortDate(previousEdition.date, locale)})
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="reels-dock">
        <div className="reels-dock-pills">
          {categoryJumpList.map(([catId, info]) => {
            const isActive = activeEvent?.category === catId;
            return (
              <button
                key={catId}
                type="button"
                className={`reels-pill ${isActive ? "is-active" : ""}`}
                onClick={() => jumpTo(info.firstIdx, true)}
              >
                {dict.categories[catId].short} ({info.count})
              </button>
            );
          })}
        </div>
        <div className="reels-hint">{dict.reelsHoldHint}</div>
      </div>
    </section>
  );
}
