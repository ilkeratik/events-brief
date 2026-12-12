/**
 * Viral Agenda connector (Porto & Lisbon) — rich Schema.org JSON-LD events.
 */
import { extractJsonLdEvents, fetchText } from "../lib/normalize.mjs";

const FEEDS = [
  { city: "porto", url: "https://www.viralagenda.com/pt/porto" },
  { city: "lisbon", url: "https://www.viralagenda.com/pt/lisboa" }
];

function extractImage(img) {
  if (!img) return undefined;
  if (typeof img === "string") return img;
  if (Array.isArray(img)) return typeof img[0] === "string" ? img[0] : img[0]?.url;
  return img.url;
}

export async function fetchViralAgenda() {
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
      for (const item of jsonLd.slice(0, 20)) {
        const venue =
          typeof item.location === "string"
            ? item.location
            : item.location?.name || item.location?.address?.addressLocality || "";
        const price = item.offers?.price
          ? `${item.offers.price} ${item.offers.priceCurrency || "EUR"}`
          : undefined;

        events.push({
          city: feed.city,
          title: item.name,
          description: item.description || "",
          venue,
          startAt: item.startDate,
          endAt: item.endDate,
          price,
          isFree: item.isAccessibleForFree === true || item.offers?.price === 0,
          image: extractImage(item.image),
          schemaType: Array.isArray(item["@type"]) ? item["@type"][0] : item["@type"],
          source: "Viral Agenda",
          sourceId: "viral-agenda",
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
      id: "viral-agenda",
      name: "Viral Agenda",
      kind: "open",
      cities: ["porto", "lisbon"],
      status: events.length > 0 ? "ok" : "error",
      count: events.length,
      note: errors.length > 0 ? errors.join("; ") : "Porto & Lisbon JSON-LD events"
    }
  };
}
