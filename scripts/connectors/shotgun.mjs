/**
 * Shotgun connector (Porto & Lisbon).
 * Attempts public city pages (extracting JSON-LD or Next.js data).
 * Note: Shotgun frequently rate-limits datacenter IPs (HTTP 429); if SHOTGUN_PROXY_URL
 * is configured, requests route through it, otherwise returns a clean `rate_limited` status.
 */
import { extractJsonLdEvents, fetchText } from "../lib/normalize.mjs";

const CITIES = [
  { city: "porto", url: "https://shotgun.live/en/cities/porto" },
  { city: "lisbon", url: "https://shotgun.live/en/cities/lisbon" }
];

export function parseShotgunHtml(html, city, fallbackUrl) {
  const jsonLd = extractJsonLdEvents(html);
  return jsonLd.slice(0, 15).map((item) => ({
    city,
    title: item.name,
    description: item.description || "",
    venue: typeof item.location === "string" ? item.location : item.location?.name || "",
    startAt: item.startDate,
    endAt: item.endDate,
    image: Array.isArray(item.image) ? item.image[0] : item.image,
    tags: ["electronic", "club"],
    source: "Shotgun",
    sourceId: "shotgun",
    url: item.url || fallbackUrl
  }));
}

export async function fetchShotgun() {
  const proxyPrefix = process.env.SHOTGUN_PROXY_URL || "";
  const events = [];
  let rateLimited = false;
  const notes = [];

  for (const target of CITIES) {
    try {
      const url = proxyPrefix ? `${proxyPrefix}${encodeURIComponent(target.url)}` : target.url;
      const res = await fetchText(url, { timeoutMs: 10000 });
      if (res.status === 429 || res.status === 403) {
        rateLimited = true;
        notes.push(`${target.city}: HTTP ${res.status}`);
        continue;
      }
      if (!res.ok) {
        notes.push(`${target.city}: HTTP ${res.status}`);
        continue;
      }
      events.push(...parseShotgunHtml(res.text, target.city, target.url));
    } catch (err) {
      notes.push(`${target.city}: ${err.message}`);
    }
  }

  return {
    events,
    status: {
      id: "shotgun",
      name: "Shotgun Live",
      kind: "open",
      cities: ["porto", "lisbon"],
      status: events.length > 0 ? "ok" : rateLimited ? "rate_limited" : "error",
      count: events.length,
      envVar: "SHOTGUN_PROXY_URL",
      note:
        events.length > 0
          ? "Porto & Lisbon electronic & concerts"
          : rateLimited
            ? "Datacenter IP rate-limited (HTTP 429) — set SHOTGUN_PROXY_URL or run locally"
            : notes.join("; ")
    }
  };
}
