/**
 * Casa da Música (Porto) connector — iconic concert hall RSS feed.
 */
import { extractRssItems, fetchText } from "../lib/normalize.mjs";

const FEED_URL = "https://casadamusica.com/feed/";

export async function fetchCasaDaMusica() {
  try {
    const res = await fetchText(FEED_URL, {
      headers: { Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8" }
    });
    if (!res.ok) {
      return {
        events: [],
        status: {
          id: "casa-da-musica",
          name: "Casa da Música",
          kind: "open",
          cities: ["porto"],
          status: res.status === 429 ? "rate_limited" : "error",
          count: 0,
          note: `HTTP ${res.status}`
        }
      };
    }

    const items = extractRssItems(res.text).slice(0, 12);
    const events = items.map((item) => ({
      city: "porto",
      category: "concerts",
      title: item.title,
      description: item.description,
      venue: "Casa da Música",
      neighborhood: "Boavista",
      startAt: item.pubDate,
      image: item.image,
      tags: ["concerto", "música", ...item.categories],
      source: "Casa da Música",
      sourceId: "casa-da-musica",
      url: item.link
    }));

    return {
      events,
      status: {
        id: "casa-da-musica",
        name: "Casa da Música",
        kind: "open",
        cities: ["porto"],
        status: events.length > 0 ? "ok" : "error",
        count: events.length,
        note: "Porto flagship concert hall"
      }
    };
  } catch (err) {
    return {
      events: [],
      status: {
        id: "casa-da-musica",
        name: "Casa da Música",
        kind: "open",
        cities: ["porto"],
        status: "error",
        count: 0,
        note: err.message
      }
    };
  }
}
