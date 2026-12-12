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

export function getDateStampParts(
  startAt: string,
  locale: Locale
): { month: string; day: string } {
  const d = new Date(startAt);
  if (Number.isNaN(d.getTime())) return { month: "—", day: "—" };
  const tag = toLocaleTag(locale);
  const month = d
    .toLocaleDateString(tag, { month: "short", timeZone: "Europe/Lisbon" })
    .replace(".", "");
  const day = d.toLocaleDateString(tag, { day: "2-digit", timeZone: "Europe/Lisbon" });
  return { month, day };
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
  if (window === "tomorrow") {
    return diffDays === 1;
  }
  if (window === "weekend") {
    const dow = evDate.getUTCDay();
    const isWeekendDay = dow === 5 || dow === 6 || dow === 0;
    return isWeekendDay && diffDays >= 0 && diffDays <= 6;
  }
  if (window === "week") {
    return diffDays >= 0 && diffDays <= 7;
  }
  return true;
}

function toIcsTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcs(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

export function downloadEventIcs(event: EventItem): void {
  const start = toIcsTimestamp(event.startAt);
  const endDate = event.endAt
    ? new Date(event.endAt)
    : new Date(new Date(event.startAt).getTime() + 2 * 3600 * 1000);
  const end = toIcsTimestamp(endDate.toISOString());

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Acontece//Porto & Lisboa//PT",
    "BEGIN:VEVENT",
    `UID:${event.id}@acontece.pt`,
    `DTSTAMP:${toIcsTimestamp(new Date().toISOString())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `LOCATION:${escapeIcs(`${event.venue}, ${event.city === "porto" ? "Porto" : "Lisbon"}, Portugal`)}`,
    `DESCRIPTION:${escapeIcs(`${event.summary}\n\n${event.url}`)}`,
    `URL:${event.url}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ];

  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = `${event.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(href);
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}
