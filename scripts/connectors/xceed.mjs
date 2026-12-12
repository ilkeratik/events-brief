/**
 * Xceed connector (Lisbon & Porto) — electronic music, clubs, and festivals via JSON-LD.
 */
import { extractJsonLdEvents, fetchText } from "../lib/normalize.mjs";

const FEEDS = [
  { city: "lisbon", url: "https://xceed.me/en/lisboa/events" },
  { city: "porto", url: "https://xceed.me/en/porto/events" }
];

export async function fetchXceed() {
  const events = [];
  const errors = [];

  for (const feed of FEEDS) {
    try {
      const res = await fetchText(feed.url);
      if (!res.ok) {
        errors.push(`${feed.city}: HTTP ${res.status}`);
        continue;
      }
      const jsonLd = extractJsonLdEvents(res.text);
      for (const item of jsonLd.slice(0, 12)) {
        const venue =
          typeof item.location === "string"
            ? item.location
            : item.location?.name || (feed.city === "porto" ? "Porto" : "Lisbon");
        const image = Array.isArray(item.image) ? item.image[0] : item.image;
        events.push({
          city: feed.city,
          title: item.name,
          description: item.description || "",
          venue,
          startAt: item.startDate,
          endAt: item.endDate,
          image: typeof image === "string" ? image : image?.url,
          tags: ["electronic", "club"],
          source: "Xceed",
          sourceId: "xceed",
          url: item.url || feed.url
        });
      }
    } catch (err) {
      errors.push(`${feed.city}: ${err.message}`);
    }
  }

  return {
    events,
    status: {
      id: "xceed",
      name: "Xceed Nightlife & Festivals",
      kind: "open",
      cities: ["porto", "lisbon"],
      status: events.length > 0 ? "ok" : "error",
      count: events.length,
      note: errors.length > 0 ? errors.join("; ") : "Electronic, clubs & festivals"
    }
  };
}
