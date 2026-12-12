import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArchiveDrawer } from "./components/ArchiveDrawer";
import { CategorySection } from "./components/CategorySection";
import { EventDetailDrawer } from "./components/EventDetailDrawer";
import { FilterBar } from "./components/FilterBar";
import { Header } from "./components/Header";
import { RadarHero } from "./components/RadarHero";
import { ReelsView } from "./components/ReelsView";
import { SourcesModal } from "./components/SourcesModal";
import { syncUrlParams, useEventsBrief } from "./hooks/useEventsBrief";
import { useLocale } from "./hooks/useLocale";
import { useTheme } from "./hooks/useTheme";
import { getDict } from "./i18n/translations";
import {
  CATEGORY_ORDER,
  type CategoryId,
  type CityFilter,
  type EventItem,
  type FilterCategory,
  type ReelsDeckMode,
  type TimeWindow,
  type ViewMode
} from "./types/events";
import { matchesTimeWindow } from "./utils/format";

interface ReelsLaunchConfig {
  deckMode: ReelsDeckMode;
  startEventId: string | null;
  startCategory: CategoryId | null;
}

export function App() {
  const { theme, toggleTheme } = useTheme();
  const { locale, toggleLocale } = useLocale();
  const dict = useMemo(() => getDict(locale), [locale]);

  const {
    index,
    edition,
    activeDate,
    loading,
    error,
    seenIds,
    savedIds,
    loadEdition,
    markSeen,
    toggleSave
  } = useEventsBrief();

  const [mode, setMode] = useState<ViewMode>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("view") === "reels" ? "reels" : "brief";
  });
  const [reelsLaunch, setReelsLaunch] = useState<ReelsLaunchConfig>({
    deckMode: "all",
    startEventId: null,
    startCategory: null
  });
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const [city, setCity] = useState<CityFilter>("all");
  const [timeWindow, setTimeWindow] = useState<TimeWindow>("all");
  const [activeCategory, setActiveCategory] = useState<FilterCategory>("all");
  const [freeOnly, setFreeOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const handleToggleSave = useCallback(
    (eventId: string) => {
      const saved = toggleSave(eventId);
      showToast(saved ? dict.savedToast : dict.removedToast);
    },
    [toggleSave, showToast, dict.savedToast, dict.removedToast]
  );

  const handleSelectEvent = useCallback(
    (ev: EventItem) => {
      markSeen(ev.id);
      setSelectedEvent(ev);
    },
    [markSeen]
  );

  const openReels = useCallback((opts: Partial<ReelsLaunchConfig> = {}) => {
    setSelectedEvent(null);
    setReelsLaunch({
      deckMode: opts.deckMode ?? "all",
      startEventId: opts.startEventId ?? null,
      startCategory: opts.startCategory ?? null
    });
    setMode("reels");
  }, []);

  const handleSelectEdition = useCallback(
    (date: string) => {
      setActiveCategory("all");
      setTimeWindow("all");
      setFreeOnly(false);
      setSearchQuery("");
      setSelectedEvent(null);
      loadEdition(date);
    },
    [loadEdition]
  );

  const resetFilters = useCallback(() => {
    setCity("all");
    setTimeWindow("all");
    setActiveCategory("all");
    setFreeOnly(false);
    setSearchQuery("");
  }, []);

  useEffect(() => {
    if (!index) return;
    syncUrlParams(activeDate, index.latestDate, mode);
  }, [activeDate, index, mode]);

  useEffect(() => {
    document.body.classList.toggle(
      "scroll-locked",
      mode === "reels" || archiveOpen || sourcesOpen || selectedEvent !== null
    );
    return () => document.body.classList.remove("scroll-locked");
  }, [mode, archiveOpen, sourcesOpen, selectedEvent]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const inInput = ["INPUT", "TEXTAREA"].includes(
        (document.activeElement as HTMLElement | null)?.tagName ?? ""
      );

      if (e.key === "Escape") {
        if (selectedEvent) setSelectedEvent(null);
        else if (archiveOpen) setArchiveOpen(false);
        else if (sourcesOpen) setSourcesOpen(false);
        return;
      }
      if (inInput || mode === "reels") return;

      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        openReels();
      } else if (e.key === "a" || e.key === "A") {
        e.preventDefault();
        setArchiveOpen(true);
      } else if (e.key === "t" || e.key === "T") {
        e.preventDefault();
        toggleTheme();
      } else if (e.key === "l" || e.key === "L") {
        e.preventDefault();
        toggleLocale();
      } else if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [archiveOpen, sourcesOpen, selectedEvent, mode, openReels, toggleTheme, toggleLocale]);

  const seenProgressPct = useMemo(() => {
    const list = edition?.events ?? [];
    if (list.length === 0) return 0;
    const count = list.filter((e) => seenIds.has(e.id)).length;
    return Math.round((count / list.length) * 100);
  }, [edition, seenIds]);

  const { portoCount, lisbonCount } = useMemo(() => {
    const list = edition?.events ?? [];
    return {
      portoCount: list.filter((e) => e.city === "porto").length,
      lisbonCount: list.filter((e) => e.city === "lisbon").length
    };
  }, [edition]);

  const filteredEvents = useMemo(() => {
    if (!edition) return [];
    const q = searchQuery.trim().toLowerCase();

    return edition.events.filter((ev) => {
      if (city !== "all" && ev.city !== city) return false;
      if (!matchesTimeWindow(ev, timeWindow, edition.date)) return false;
      if (freeOnly && !ev.isFree) return false;
      if (activeCategory === "saved" && !savedIds.has(ev.id)) return false;
      if (
        activeCategory !== "all" &&
        activeCategory !== "saved" &&
        ev.category !== activeCategory
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${ev.title} ${ev.summary} ${ev.venue} ${ev.neighborhood ?? ""} ${ev.source} ${ev.city}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [edition, city, timeWindow, freeOnly, activeCategory, searchQuery, savedIds]);

  // Show the above-the-fold Hero Radar when browsing default view (all categories, no search)
  const heroData = useMemo(() => {
    if (
      !edition ||
      activeCategory !== "all" ||
      timeWindow !== "all" ||
      freeOnly ||
      searchQuery.trim()
    ) {
      return null;
    }
    if (filteredEvents.length === 0) return null;

    const spotlight =
      filteredEvents.find((e) => e.id === edition.leadId) ??
      filteredEvents.find((e) => Boolean(e.image)) ??
      filteredEvents[0];

    const others = filteredEvents.filter((e) => e.id !== spotlight.id);
    // Pick 4 diverse high-signal highlights (preferring events with images & balancing Porto/Lisbon)
    const prioritized = [
      ...others.filter((e) => Boolean(e.image)),
      ...others.filter((e) => !e.image)
    ];
    const upNext = prioritized.slice(0, 4);
    const heroIds = new Set([spotlight.id, ...upNext.map((e) => e.id)]);

    return { spotlight, upNext, heroIds };
  }, [edition, filteredEvents, activeCategory, timeWindow, freeOnly, searchQuery]);

  const groupedEvents = useMemo(() => {
    const rest = heroData
      ? filteredEvents.filter((e) => !heroData.heroIds.has(e.id))
      : filteredEvents;

    return CATEGORY_ORDER.map((categoryId) => ({
      categoryId,
      events: rest.filter((e) => e.category === categoryId)
    })).filter((group) => group.events.length > 0);
  }, [filteredEvents, heroData]);

  const previousEdition = useMemo(() => {
    const list = index?.issues ?? [];
    const idx = list.findIndex((item) => item.date === activeDate);
    return idx !== -1 ? list[idx + 1] ?? null : null;
  }, [index, activeDate]);

  const activeSourcesCount = useMemo(
    () => (edition ? edition.sources.filter((s) => s.status === "ok").length : 0),
    [edition]
  );

  return (
    <>
      <div className="read-progress-track" aria-hidden="true">
        <div className="read-progress-bar" style={{ width: `${seenProgressPct}%` }} />
      </div>

      <Header
        mode={mode}
        theme={theme}
        locale={locale}
        dict={dict}
        city={city}
        portoCount={portoCount}
        lisbonCount={lisbonCount}
        editionDate={edition?.date ?? null}
        editionNumber={edition?.edition ?? null}
        archiveCount={index?.issues.length ?? 0}
        activeSourcesCount={activeSourcesCount}
        totalSourcesCount={edition?.sources.length ?? 0}
        onSelectCity={setCity}
        onOpenArchive={() => setArchiveOpen(true)}
        onOpenSources={() => setSourcesOpen(true)}
        onChangeMode={(next) => (next === "reels" ? openReels() : setMode("brief"))}
        onToggleLocale={toggleLocale}
        onToggleTheme={toggleTheme}
      />

      <main className="container brief-main">
        {loading && (
          <div className="status-banner" role="status">
            {dict.loadingEdition}
          </div>
        )}

        {error && (
          <div className="status-banner" role="alert">
            {dict.errorEdition} {error}
          </div>
        )}

        {heroData && (
          <RadarHero
            spotlight={heroData.spotlight}
            upNext={heroData.upNext}
            savedIds={savedIds}
            locale={locale}
            dict={dict}
            onSelectEvent={handleSelectEvent}
            onToggleSave={handleToggleSave}
            onStartReels={() => openReels({ deckMode: "all" })}
            onStartWeekendReels={() => openReels({ deckMode: "tonightWeekend" })}
          />
        )}

        {edition && (
          <FilterBar
            events={edition.events}
            editionDate={edition.date}
            savedIds={savedIds}
            city={city}
            timeWindow={timeWindow}
            activeCategory={activeCategory}
            freeOnly={freeOnly}
            searchQuery={searchQuery}
            searchInputRef={searchInputRef}
            dict={dict}
            onSelectCity={setCity}
            onSelectTimeWindow={setTimeWindow}
            onSelectCategory={setActiveCategory}
            onToggleFreeOnly={() => setFreeOnly((prev) => !prev)}
            onSearchChange={setSearchQuery}
          />
        )}

        {edition && (
          <section className="stories-container" aria-label="Upcoming events">
            {!heroData && groupedEvents.length === 0 ? (
              <div className="status-banner">
                <span>{dict.emptyFilter}</span>
                <button type="button" className="btn-secondary" onClick={resetFilters}>
                  {dict.clearFilters}
                </button>
              </div>
            ) : (
              groupedEvents.map(
                ({ categoryId, events }: { categoryId: CategoryId; events: EventItem[] }) => (
                  <CategorySection
                    key={categoryId}
                    categoryId={categoryId}
                    events={events}
                    seenIds={seenIds}
                    savedIds={savedIds}
                    locale={locale}
                    dict={dict}
                    onSelectEvent={handleSelectEvent}
                    onMarkSeen={markSeen}
                    onToggleSave={handleToggleSave}
                    onOpenInReels={(eventId) =>
                      openReels({ deckMode: "all", startEventId: eventId })
                    }
                    onSwipeCategory={(cat) => openReels({ deckMode: "all", startCategory: cat })}
                  />
                )
              )
            )}
          </section>
        )}

        <footer className="site-footer">
          <div className="footer-rule" />
          <div className="footer-inner">
            <div>
              <p className="footer-brand">{dict.siteTitle} · Porto &amp; Lisbon</p>
              <p className="footer-note">{dict.footerNote}</p>
            </div>
            <div className="footer-links">
              <span className="mono-meta">
                {dict.shortcutsLabel}: <kbd>R</kbd> {dict.reels} · <kbd>A</kbd> {dict.archive} ·{" "}
                <kbd>L</kbd> EN/PT · <kbd>T</kbd> Theme · <kbd>/</kbd> Search
              </span>
            </div>
          </div>
        </footer>
      </main>

      {mode === "reels" && edition && (
        <ReelsView
          edition={edition}
          previousEdition={previousEdition}
          city={city}
          initialDeckMode={reelsLaunch.deckMode}
          startEventId={reelsLaunch.startEventId}
          startCategory={reelsLaunch.startCategory}
          savedIds={savedIds}
          locale={locale}
          dict={dict}
          onMarkSeen={markSeen}
          onToggleSave={handleToggleSave}
          onSelectPreviousEdition={handleSelectEdition}
          onShowToast={showToast}
          onClose={() => setMode("brief")}
        />
      )}

      <EventDetailDrawer
        event={selectedEvent}
        isSaved={selectedEvent ? savedIds.has(selectedEvent.id) : false}
        locale={locale}
        dict={dict}
        onToggleSave={handleToggleSave}
        onOpenInReels={(id) => openReels({ deckMode: "all", startEventId: id })}
        onShowToast={showToast}
        onClose={() => setSelectedEvent(null)}
      />

      <ArchiveDrawer
        isOpen={archiveOpen}
        issues={index?.issues ?? []}
        activeDate={activeDate}
        locale={locale}
        dict={dict}
        onSelectDate={handleSelectEdition}
        onClose={() => setArchiveOpen(false)}
      />

      <SourcesModal
        isOpen={sourcesOpen}
        sources={edition?.sources ?? []}
        dict={dict}
        onClose={() => setSourcesOpen(false)}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}
