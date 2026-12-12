/**
 * MEO Arena (Lisbon) official full-agenda HTML connector.
 */
import { decodeEntities, fetchText, stripHtml } from "../lib/normalize.mjs";
import { isAllowedByRobots, politeDelay } from "../lib/robots.mjs";

const URL = "https://arena.meo.pt/en/full-agenda";

const EN_MONTHS = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12"
};

function parseMeoDate(raw, fallbackDate) {
  const m = String(raw || "").toLowerCase().match(/(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+(\d{4})/);
  if (!m) return `${fallbackDate}T21:00:00.000Z`;
  return `${m[3]}-${EN_MONTHS[m[2]]}-${m[1].padStart(2, "0")}T21:00:00.000Z`;
}

export function parseMeoArenaHtml(html, editionDate) {
  const cards = html.split(/class=["'][^"']*agendaDestaquesUn\b/i).slice(1);
  const events = [];

  for (const card of cards.slice(0, 28)) {
    const linkMatch = card.match(/href=["'](\/en\/agenda\/[^"']+)["']/i);
    if (!linkMatch) continue;
    const imgMatch = card.match(/<img[^>]+src=["']\s*([^"']+?)\s*["']/i);
    const titleMatch =
      card.match(/<h[234][^>]*>([\s\S]*?)<\/h[234]>/i) ||
      card.match(/class=["'][^"']*titulo[^"']*["'][^>]*>([\s\S]*?)<\//i);
    const dateMatch = card.match(/(\d{1,2}\s+(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s+\d{4})/i);

    let title = stripHtml(titleMatch?.[1] || "");
    if (!title) {
      // Fallback: humanize slug
      const slug = linkMatch[1].split("/")[3] || "";
      title = slug.replace(/_en$/i, "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()).trim();
    }
    if (!title) continue;

    events.push({
      city: "lisbon",
      category: "concerts",
      title,
      description: `${title} live at MEO Arena, Parque das Nações, Lisbon.`,
      venue: "MEO Arena",
      neighborhood: "Parque das Nações",
      startAt: parseMeoDate(dateMatch?.[1], editionDate),
      image: imgMatch ? decodeEntities(imgMatch[1]) : undefined,
      source: "MEO Arena",
      sourceId: "meo-arena",
      url: `https://arena.meo.pt${decodeEntities(linkMatch[1])}`
    });
  }

  return events;
}

export async function fetchMeoArena({ editionDate }) {
  try {
    if (!(await isAllowedByRobots(URL))) {
      return {
        events: [],
        status: { id: "meo-arena", name: "MEO Arena", kind: "open", cities: ["lisbon"], status: "error", count: 0, note: "Blocked by robots.txt" }
      };
    }
    await politeDelay(URL);
    const res = await fetchText(URL);
    if (!res.ok) {
      return {
        events: [],
        status: { id: "meo-arena", name: "MEO Arena", kind: "open", cities: ["lisbon"], status: "error", count: 0, note: `HTTP ${res.status}` }
      };
    }

    const events = parseMeoArenaHtml(res.text, editionDate);
    return {
      events,
      status: {
        id: "meo-arena",
        name: "MEO Arena",
        kind: "open",
        cities: ["lisbon"],
        status: events.length > 0 ? "ok" : "error",
        count: events.length,
        note: "Lisbon flagship arena concerts"
      }
    };
  } catch (err) {
    return {
      events: [],
      status: { id: "meo-arena", name: "MEO Arena", kind: "open", cities: ["lisbon"], status: "error", count: 0, note: err.message }
    };
  }
}
