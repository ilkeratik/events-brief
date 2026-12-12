import type { EventItem, Locale, TimeWindow } from "../types/events";

function toLocaleTag(locale: Locale): string {
  return locale === "pt" ? "pt-PT" : "en-US";
}

export function formatLongDate(dateStr: string, locale: Locale): string {
  if (!dateStr) return "";
  const d = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(toLocaleTag(locale), {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  });
}

export function formatShortDate(dateStr: string, locale: Locale): string {
  if (!dateStr) return "";
  const d = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(toLocaleTag(locale), {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  });
}

export function formatEventSchedule(startAt: string, locale: Locale): string {
  if (!startAt) return "";
  const d = new Date(startAt);
  if (Number.isNaN(d.getTime())) return startAt;

  const tag = toLocaleTag(locale);
  const datePart = d.toLocaleDateString(tag, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "Europe/Lisbon"
  });

  // Check if time is meaningful (not 00:00 placeholder)
  const hours = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Lisbon"
  });

  if (hours === "00:00") return datePart;
  return `${datePart} · ${hours}`;
}

export function getLisbonDateKey(isoStr: string): string {
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Lisbon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(d);
  const y = parts.find((p) => p.type === "year")?.value ?? "";
  const m = parts.find((p) => p.type === "month")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  return y && m && day ? `${y}-${m}-${day}` : "";
}

export function matchesTimeWindow(
  event: EventItem,
  window: TimeWindow,
  editionDate: string
): boolean {
  if (window === "all") return true;
  if (window === "festivals") {
    if (event.category === "festivals") return true;
    const baseMs = new Date(`${editionDate}T00:00:00Z`).getTime();
    const evMs = new Date(event.startAt).getTime();
    if (Number.isNaN(baseMs) || Number.isNaN(evMs)) return false;
    return evMs - baseMs > 7 * 86400 * 1000;
  }

  const baseDate = new Date(`${editionDate}T12:00:00Z`);
  const evKey = getLisbonDateKey(event.startAt);
  if (!evKey || Number.isNaN(baseDate.getTime())) return false;

  const evDate = new Date(`${evKey}T12:00:00Z`);
  const diffDays = Math.round((evDate.getTime() - baseDate.getTime()) / 86400000);

  if (window === "tonight") {
    return diffDays === 0;
  }
  if (window === "weekend") {
    // Current or upcoming Fri (5), Sat (6), Sun (0) within 6 days
    const dow = evDate.getUTCDay();
    const isWeekendDay = dow === 5 || dow === 6 || dow === 0;
    return isWeekendDay && diffDays >= 0 && diffDays <= 6;
  }
  if (window === "week") {
    return diffDays >= 0 && diffDays <= 7;
  }
  return true;
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}
