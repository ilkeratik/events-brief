import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BottomNav } from "./components/BottomNav";
import { CalendarView } from "./components/CalendarView";
import { CategorySection } from "./components/CategorySection";
import { EventDetailDrawer } from "./components/EventDetailDrawer";
import { FilterBar } from "./components/FilterBar";
import { Header } from "./components/Header";
import { RadarHero } from "./components/RadarHero";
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
  type TimeWindow,
  type ViewMode
} from "./types/events";
import { matchesTimeWindow } from "./utils/format";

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
    markSeen,
    toggleSave
  } = useEventsBrief();

  const [mode, setMode] = useState<ViewMode>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("view") === "calendar" ? "calendar" : "explore";
  });
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [showBackTop, setShowBackTop] = useState(false);

  const [city, setCity] = useState<CityFilter>("all");
  const [timeWindow, setTimeWindow] = useState<TimeWindow>("all");
  const [activeCategory, setActiveCategory] = useState<FilterCategory>("all");
  const [freeOnly, setFreeOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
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
    document.body.classList.toggle("scroll-locked", selectedEvent !== null);
    return () => document.body.classList.remove("scroll-locked");
  }, [selectedEvent]);

  useEffect(() => {
    function onScroll() {
      setShowBackTop(window.scrollY > 520);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const inInput = ["INPUT", "TEXTAREA"].includes(
        (document.activeElement as HTMLElement | null)?.tagName ?? ""
      );

      if (e.key === "Escape") {
        if (selectedEvent) setSelectedEvent(null);
        return;
      }
      if (inInput) return;

      if (e.key === "c" || e.key === "C") {
        e.preventDefault();
        setMode((prev) => (prev === "explore" ? "calendar" : "explore"));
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
  }, [selectedEvent, toggleTheme, toggleLocale]);

  const { portoCount, lisbonCount } = useMemo(() => {
    const list = edition?.events ?? [];
    return {
      portoCount: list.filter((e) => e.city === "porto").length,
      lisbonCount: list.filter((e) => e.city === "lisbon").length
    };
  }, [edition]);

  // Events filtered by city, category, freeOnly, and search (used by Calendar across all dates)
  const calendarEvents = useMemo(() => {
    if (!edition) return [];
    const q = searchQuery.trim().toLowerCase();

    return edition.events.filter((ev) => {
      if (city !== "all" && ev.city !== city) return false;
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
  }, [edition, city, freeOnly, activeCategory, searchQuery, savedIds]);

  const filteredEvents = useMemo(() => {
    if (!edition) return [];
    return calendarEvents.filter((ev) => matchesTimeWindow(ev, timeWindow, edition.date));
  }, [edition, calendarEvents, timeWindow]);

  const heroData = useMemo(() => {
    if (
      !edition ||
      mode === "calendar" ||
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
    const prioritized = [
      ...others.filter((e) => Boolean(e.image)),
      ...others.filter((e) => !e.image)
    ];
    const upNext = prioritized.slice(0, 4);
    const heroIds = new Set([spotlight.id, ...upNext.map((e) => e.id)]);

    return { spotlight, upNext, heroIds };
  }, [edition, mode, filteredEvents, activeCategory, timeWindow, freeOnly, searchQuery]);

  const groupedEvents = useMemo(() => {
    const rest = heroData
      ? filteredEvents.filter((e) => !heroData.heroIds.has(e.id))
      : filteredEvents;

    return CATEGORY_ORDER.map((categoryId) => ({
      categoryId,
      events: rest.filter((e) => e.category === categoryId)
    })).filter((group) => group.events.length > 0);
  }, [filteredEvents, heroData]);

  return (
    <div className="app-shell">
      <div className="ambient-glow" aria-hidden="true" />

      <Header
        mode={mode}
        theme={theme}
        locale={locale}
        dict={dict}
        city={city}
        portoCount={portoCount}
        lisbonCount={lisbonCount}
        onSelectCity={setCity}
        onChangeMode={setMode}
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
            onOpenCalendar={() => setMode("calendar")}
            onFilterWeekend={() => setTimeWindow("weekend")}
          />
        )}

        {edition && (
          <FilterBar
            mode={mode}
            events={edition.events}
            editionDate={edition.date}
            savedIds={savedIds}
            city={city}
            timeWindow={timeWindow}
            activeCategory={activeCategory}
            freeOnly={freeOnly}
            searchQuery={searchQuery}
            searchOpen={searchOpen}
            searchInputRef={searchInputRef}
            dict={dict}
            onSelectTimeWindow={(w) => {
              setTimeWindow(w);
              if (mode === "calendar") setMode("explore");
            }}
            onSelectCategory={setActiveCategory}
            onToggleFreeOnly={() => setFreeOnly((prev) => !prev)}
            onSearchChange={setSearchQuery}
            onCloseSearch={() => setSearchOpen(false)}
          />
        )}

        {edition && (
          <section className="stories-container" aria-label="Upcoming events">
            {mode === "calendar" ? (
              <CalendarView
                events={calendarEvents}
                editionDate={edition.date}
                savedIds={savedIds}
                locale={locale}
                dict={dict}
                onSelectEvent={handleSelectEvent}
                onToggleSave={handleToggleSave}
              />
            ) : filteredEvents.length === 0 ? (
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
              <p className="footer-brand">✦ {dict.siteTitle}</p>
              <p className="footer-note">{dict.footerNote}</p>
            </div>
            <div className="footer-links">
              <span className="mono-meta">
                {dict.shortcutsLabel}: <kbd>C</kbd> {dict.calendarView} · <kbd>L</kbd> EN/PT ·{" "}
                <kbd>T</kbd> Theme · <kbd>/</kbd> Search
              </span>
            </div>
          </div>
        </footer>
      </main>

      <EventDetailDrawer
        event={selectedEvent}
        isSaved={selectedEvent ? savedIds.has(selectedEvent.id) : false}
        locale={locale}
        dict={dict}
        onToggleSave={handleToggleSave}
        onShowToast={showToast}
        onClose={() => setSelectedEvent(null)}
      />

      {showBackTop && (
        <button
          type="button"
          className="back-to-top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label={dict.backToTop}
        >
          ↑ {dict.backToTop}
        </button>
      )}

      <BottomNav
        mode={mode}
        activeCategory={activeCategory}
        savedCount={savedIds.size}
        dict={dict}
        onSelectExplore={() => {
          setMode("explore");
          if (activeCategory === "saved") setActiveCategory("all");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onSelectCalendar={() => {
          setMode("calendar");
          setSearchOpen(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onFocusSearch={() => {
          setMode("explore");
          setSearchOpen(true);
          window.setTimeout(() => {
            searchInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
            searchInputRef.current?.focus();
          }, 90);
        }}
        onSelectSaved={() => {
          setMode("explore");
          setActiveCategory("saved");
          setTimeWindow("all");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
