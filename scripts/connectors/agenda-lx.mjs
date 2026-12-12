/**
 * Agenda Cultural de Lisboa (Câmara Municipal de Lisboa) official RSS connector.
 */
import { extractRssItems, fetchText } from "../lib/normalize.mjs";

const FEED_URL = "https://www.agendalx.pt/feed/";

export async function fetchAgendaLisboa() {
  try {
    const res = await fetchText(FEED_URL, {
      headers: { Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8" }
    });
    if (!res.ok) {
      return {
        events: [],
        status: {
          id: "agenda-lx",
          name: "Agenda Cultural de Lisboa",
          kind: "open",
          cities: ["lisbon"],
          status: res.status === 429 ? "rate_limited" : "error",
          count: 0,
          note: `HTTP ${res.status}`
        }
      };
    }

    const items = extractRssItems(res.text).slice(0, 18);
    const events = items.map((item) => ({
      city: "lisbon",
      title: item.title,
      description: item.description,
      venue: "Lisboa · Agenda Municipal",
      startAt: item.pubDate,
      image: item.image,
      tags: item.categories,
      source: "Agenda LX (CML)",
      sourceId: "agenda-lx",
      url: item.link
    }));

    return {
      events,
      status: {
        id: "agenda-lx",
        name: "Agenda Cultural de Lisboa",
        kind: "open",
        cities: ["lisbon"],
        status: events.length > 0 ? "ok" : "error",
        count: events.length,
        note: "Official Lisbon Municipality RSS"
      }
    };
  } catch (err) {
    return {
      events: [],
      status: {
        id: "agenda-lx",
        name: "Agenda Cultural de Lisboa",
        kind: "open",
        cities: ["lisbon"],
        status: "error",
        count: 0,
        note: err.message
      }
    };
  }
}
