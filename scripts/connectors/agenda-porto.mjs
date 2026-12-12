/**
 * Agenda Cultural do Porto (Câmara Municipal do Porto) connector.
 * Parses event banners/cards from https://agenda.porto.pt/ (Bondlayer HTML).
 */
import { decodeEntities, fetchText, stripHtml } from "../lib/normalize.mjs";

const HOME_URL = "https://agenda.porto.pt/";

export function parseAgendaPortoHtml(html, editionDate) {
  const events = [];
  const seen = new Set();

  // Extract Bondlayer dynamic image/title cards with data-content-id
  const imgMatches = html.matchAll(
    /<img[^>]+data-content-id=["']([^"']+)["'][^>]+src=["']([^"']+)["'][^>]+alt=["']([^"']+)["']/gi
  );

  for (const m of imgMatches) {
    const contentId = m[1];
    const image = decodeEntities(m[2]);
    const title = stripHtml(m[3]);
    if (!title || title.length < 4 || seen.has(contentId) || seen.has(title.toLowerCase())) {
      continue;
    }
    seen.add(contentId);
    seen.add(title.toLowerCase());

    events.push({
      city: "porto",
      title,
      description: `${title} — destaque oficial na Agenda Cultural do Porto (Câmara Municipal do Porto).`,
      venue: "Porto · Agenda Municipal",
      startAt: `${editionDate}T18:00:00.000Z`,
      image,
      source: "Agenda Porto (CMP)",
      sourceId: "agenda-porto",
      url: HOME_URL
    });

    if (events.length >= 12) break;
  }

  return events;
}

export async function fetchAgendaPorto({ editionDate }) {
  try {
    const res = await fetchText(HOME_URL);
    if (!res.ok) {
      return {
        events: [],
        status: {
          id: "agenda-porto",
          name: "Agenda Cultural do Porto",
          kind: "open",
          cities: ["porto"],
          status: res.status === 429 ? "rate_limited" : "error",
          count: 0,
          note: `HTTP ${res.status}`
        }
      };
    }

    const events = parseAgendaPortoHtml(res.text, editionDate);
    return {
      events,
      status: {
        id: "agenda-porto",
        name: "Agenda Cultural do Porto",
        kind: "open",
        cities: ["porto"],
        status: events.length > 0 ? "ok" : "error",
        count: events.length,
        note: "Official Porto Municipality Agenda"
      }
    };
  } catch (err) {
    return {
      events: [],
      status: {
        id: "agenda-porto",
        name: "Agenda Cultural do Porto",
        kind: "open",
        cities: ["porto"],
        status: "error",
        count: 0,
        note: err.message
      }
    };
  }
}
