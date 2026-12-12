/**
 * Super Bock Arena — Pavilhão Rosa Mota (Porto) official WP Tribe Events API connector.
 */
import { fetchText, stripHtml } from "../lib/normalize.mjs";
import { politeDelay } from "../lib/robots.mjs";

const API_URL = "https://www.superbockarena.pt/wp-json/tribe/events/v1/events?per_page=35";

export async function fetchSuperBockArena() {
  try {
    await politeDelay(API_URL);
    const res = await fetchText(API_URL, { headers: { Accept: "application/json" } });
    if (!res.ok) {
      return {
        events: [],
        status: {
          id: "super-bock-arena",
          name: "Super Bock Arena",
          kind: "open",
          cities: ["porto"],
          status: res.status === 429 ? "rate_limited" : "error",
          count: 0,
          note: `HTTP ${res.status}`
        }
      };
    }

    const data = JSON.parse(res.text);
    const list = Array.isArray(data?.events) ? data.events : [];
    const events = list.map((ev) => ({
      city: "porto",
      title: stripHtml(ev.title || ""),
      description: stripHtml(ev.excerpt || ev.description || ""),
      venue: "Super Bock Arena — Pavilhão Rosa Mota",
      neighborhood: "Jardins do Palácio de Cristal",
      startAt: ev.utc_start_date ? `${ev.utc_start_date.replace(" ", "T")}Z` : ev.start_date,
      endAt: ev.utc_end_date ? `${ev.utc_end_date.replace(" ", "T")}Z` : ev.end_date,
      price: ev.cost || undefined,
      image: ev.image?.url,
      tags: (ev.categories || []).map((c) => c.name),
      source: "Super Bock Arena",
      sourceId: "super-bock-arena",
      url: ev.url
    }));

    return {
      events,
      status: {
        id: "super-bock-arena",
        name: "Super Bock Arena",
        kind: "open",
        cities: ["porto"],
        status: events.length > 0 ? "ok" : "error",
        count: events.length,
        note: "Official Porto Arena REST API"
      }
    };
  } catch (err) {
    return {
      events: [],
      status: {
        id: "super-bock-arena",
        name: "Super Bock Arena",
        kind: "open",
        cities: ["porto"],
        status: "error",
        count: 0,
        note: err.message
      }
    };
  }
}
