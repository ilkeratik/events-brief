/**
 * Google Events connector via SerpAPI (requires SERPAPI_KEY env var).
 * Fetches upcoming concerts, festivals, and cultural events in Porto & Lisbon.
 */

const QUERIES = [
  { city: "porto", q: "concerts festivals events in Porto Portugal" },
  { city: "lisbon", q: "concerts festivals events in Lisbon Portugal" }
];

export function parseSerpApiEvents(json, city) {
  const list = Array.isArray(json?.events_results) ? json.events_results : [];
  return list.slice(0, 12).map((item) => ({
    city,
    title: item.title,
    description: item.description || item.date?.when || "",
    venue: item.venue?.name || (Array.isArray(item.address) ? item.address[0] : "") || "",
    startAt: item.date?.start_date || undefined,
    image: item.thumbnail || item.image,
    source: "Google Events",
    sourceId: "google-events",
    url: item.link || item.ticket_info?.[0]?.link || ""
  }));
}

export async function fetchGoogleEvents() {
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) {
    return {
      events: [],
      status: {
        id: "google-events",
        name: "Google Events",
        kind: "keyed",
        cities: ["porto", "lisbon"],
        status: "skipped_no_key",
        count: 0,
        envVar: "SERPAPI_KEY",
        note: "Set SERPAPI_KEY to enable live Google Events aggregation"
      }
    };
  }

  const events = [];
  const errors = [];

  for (const query of QUERIES) {
    try {
      const url = new URL("https://serpapi.com/search.json");
      url.searchParams.set("engine", "google_events");
      url.searchParams.set("q", query.q);
      url.searchParams.set("hl", "en");
      url.searchParams.set("gl", "pt");
      url.searchParams.set("api_key", apiKey);

      const res = await fetch(url);
      if (!res.ok) {
        errors.push(`${query.city}: HTTP ${res.status}`);
        continue;
      }
      const data = await res.json();
      events.push(...parseSerpApiEvents(data, query.city));
    } catch (err) {
      errors.push(`${query.city}: ${err.message}`);
    }
  }

  return {
    events,
    status: {
      id: "google-events",
      name: "Google Events",
      kind: "keyed",
      cities: ["porto", "lisbon"],
      status: events.length > 0 ? "ok" : "error",
      count: events.length,
      envVar: "SERPAPI_KEY",
      note: errors.length > 0 ? errors.join("; ") : "SerpAPI google_events"
    }
  };
}
