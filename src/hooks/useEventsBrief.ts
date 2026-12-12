import { useCallback, useEffect, useRef, useState } from "react";
import type { ArchiveIndex, EventEdition, ViewMode } from "../types/events";

const SEEN_STORAGE_KEY = "eb_seen_v1";
const SAVED_STORAGE_KEY = "eb_saved_v1";

function readSet(key: string): Set<string> {
  try {
    const raw = window.localStorage.getItem(key);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function writeSet(key: string, set: Set<string>): void {
  try {
    window.localStorage.setItem(key, JSON.stringify([...set].slice(-600)));
  } catch {
    // ignore storage quota errors
  }
}

export function useEventsBrief() {
  const [index, setIndex] = useState<ArchiveIndex | null>(null);
  const [edition, setEdition] = useState<EventEdition | null>(null);
  const [activeDate, setActiveDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [seenIds, setSeenIds] = useState<Set<string>>(() => readSet(SEEN_STORAGE_KEY));
  const [savedIds, setSavedIds] = useState<Set<string>>(() => readSet(SAVED_STORAGE_KEY));

  const cacheRef = useRef<Map<string, EventEdition>>(new Map());

  const loadEdition = useCallback(async (date: string) => {
    setActiveDate(date);
    const cached = cacheRef.current.get(date);
    if (cached) {
      setEdition(cached);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`./data/issues/${date}.json?t=${Date.now()}`);
      if (!res.ok) throw new Error(`Edition ${date} not found (HTTP ${res.status})`);
      const data = (await res.json()) as EventEdition;
      cacheRef.current.set(date, data);
      setEdition(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load edition");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function boot() {
      setLoading(true);
      try {
        const res = await fetch(`./data/index.json?t=${Date.now()}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const idx = (await res.json()) as ArchiveIndex;
        if (cancelled) return;
        setIndex(idx);

        const params = new URLSearchParams(window.location.search);
        const requestedDate = params.get("date");
        const availableDates = new Set(idx.issues.map((i) => i.date));
        const targetDate =
          requestedDate && availableDates.has(requestedDate)
            ? requestedDate
            : idx.latestDate ?? idx.issues[0]?.date ?? null;

        if (targetDate) {
          await loadEdition(targetDate);
        } else {
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load archive index");
          setLoading(false);
        }
      }
    }

    boot();
    return () => {
      cancelled = true;
    };
  }, [loadEdition]);

  const markSeen = useCallback((eventId: string) => {
    setSeenIds((prev) => {
      if (prev.has(eventId)) return prev;
      const next = new Set(prev);
      next.add(eventId);
      writeSet(SEEN_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const toggleSave = useCallback((eventId: string): boolean => {
    let nowSaved = false;
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(eventId)) {
        next.delete(eventId);
        nowSaved = false;
      } else {
        next.add(eventId);
        nowSaved = true;
      }
      writeSet(SAVED_STORAGE_KEY, next);
      return next;
    });
    return nowSaved;
  }, []);

  return {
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
  };
}

export function syncUrlParams(
  activeDate: string | null,
  latestDate: string | null,
  mode: ViewMode
) {
  const url = new URL(window.location.href);
  if (activeDate && activeDate !== latestDate) {
    url.searchParams.set("date", activeDate);
  } else {
    url.searchParams.delete("date");
  }
  if (mode === "calendar") {
    url.searchParams.set("view", "calendar");
  } else {
    url.searchParams.delete("view");
  }
  window.history.replaceState({}, "", url.toString());
}
