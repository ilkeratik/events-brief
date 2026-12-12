/**
 * Fundação Calouste Gulbenkian (Lisbon) official agenda HTML connector.
 */
import { decodeEntities, fetchText, stripHtml } from "../lib/normalize.mjs";
import { isAllowedByRobots, politeDelay } from "../lib/robots.mjs";

const URL = "https://gulbenkian.pt/agenda/";

const PT_MONTHS = {
  jan: "01", fev: "02", mar: "03", abr: "04", mai: "05", jun: "06",
  jul: "07", ago: "08", set: "09", out: "10", nov: "11", dez: "12"
};

function parsePtDateRange(raw, fallbackDate) {
  const m = String(raw || "").toLowerCase().match(/(\d{1,2})\s+(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)\s+(\d{4})/);
  if (!m) return `${fallbackDate}T18:00:00.000Z`;
  const day = m[1].padStart(2, "0");
  const month = PT_MONTHS[m[2]];
  const year = m[3];
  return `${year}-${month}-${day}T18:00:00.000Z`;
}

export function parseGulbenkianHtml(html, editionDate) {
  const articles = html.match(/<article\b[\s\S]*?<\/article>/gi) || [];
  const events = [];

  for (const block of articles.slice(0, 28)) {
    const titleMatch = block.match(/<h[23][^>]*class=["'][^"']*fcg-card__title[^"']*["'][^>]*>([\s\S]*?)<\/h[23]>/i);
    const linkMatch = block.match(/href=["'](https:\/\/gulbenkian\.pt\/[^"']+)["']/i);
    const imgMatch = block.match(/<img[^>]+src=["']([^"']+)["']/i);
    const catMatch = block.match(/<li[^>]*fcg-card__meta-item[^>]*>([\s\S]*?)<\/li>/i);
    const timeMatch = block.match(/<time[^>]*>([\s\S]*?)<\/time>/i);

    const title = stripHtml(titleMatch?.[1] || "");
    const url = decodeEntities(linkMatch?.[1] || "");
    if (!title || !url) continue;

    const catTag = stripHtml(catMatch?.[1] || "");
    const dateLabel = stripHtml(timeMatch?.[1] || "");

    events.push({
      city: "lisbon",
      title,
      description: `${catTag ? `${catTag} — ` : ""}${dateLabel ? `${dateLabel}. ` : ""}Fundação Calouste Gulbenkian, Lisboa.`,
      venue: "Fundação Calouste Gulbenkian",
      neighborhood: "Praça de Espanha",
      startAt: parsePtDateRange(dateLabel, editionDate),
      image: imgMatch ? decodeEntities(imgMatch[1]) : undefined,
      tags: catTag ? [catTag] : ["gulbenkian", "arts"],
      source: "Gulbenkian",
      sourceId: "gulbenkian",
      url
    });
  }

  return events;
}

export async function fetchGulbenkian({ editionDate }) {
  try {
    if (!(await isAllowedByRobots(URL))) {
      return {
        events: [],
        status: { id: "gulbenkian", name: "Fundação Gulbenkian", kind: "open", cities: ["lisbon"], status: "error", count: 0, note: "Blocked by robots.txt" }
      };
    }
    await politeDelay(URL);
    const res = await fetchText(URL);
    if (!res.ok) {
      return {
        events: [],
        status: { id: "gulbenkian", name: "Fundação Gulbenkian", kind: "open", cities: ["lisbon"], status: "error", count: 0, note: `HTTP ${res.status}` }
      };
    }

    const events = parseGulbenkianHtml(res.text, editionDate);
    return {
      events,
      status: {
        id: "gulbenkian",
        name: "Fundação Gulbenkian",
        kind: "open",
        cities: ["lisbon"],
        status: events.length > 0 ? "ok" : "error",
        count: events.length,
        note: "Lisbon music, exhibitions & talks"
      }
    };
  } catch (err) {
    return {
      events: [],
      status: { id: "gulbenkian", name: "Fundação Gulbenkian", kind: "open", cities: ["lisbon"], status: "error", count: 0, note: err.message }
    };
  }
}
