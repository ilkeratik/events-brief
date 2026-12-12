/**
 * Shared normalization, JSON-LD/RSS parsing, classification, and deduplication
 * utilities for the Events Brief ingestion pipeline (zero external dependencies).
 */

import crypto from "node:crypto";

const DEFAULT_UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";

export async function fetchText(url, { timeoutMs = 12000, headers = {} } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": DEFAULT_UA,
        "Accept-Language": "en-US,en;q=0.9,pt;q=0.8",
        ...headers
      }
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, text, contentType: res.headers.get("content-type") || "" };
  } finally {
    clearTimeout(timer);
  }
}

export function decodeEntities(str) {
  if (!str) return "";
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&rsquo;/g, "'")
    .replace(/&lsquo;/g, "'")
    .replace(/&rdquo;/g, '"')
    .replace(/&ldquo;/g, '"')
    .replace(/&hellip;/g, "…");
}

export function stripHtml(str) {
  return decodeEntities(str)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function summarize(rawText, fallbackTitle, venue, city) {
  const clean = stripHtml(rawText).replace(/\s+/g, " ").trim();
  if (!clean || clean.length < 25) {
    const cityLabel = city === "porto" ? "Porto" : "Lisbon";
    return venue
      ? `${fallbackTitle} at ${venue} in ${cityLabel}. Open the event link for schedule and ticket details.`
      : `${fallbackTitle} in ${cityLabel}. Open the event link for full schedule and ticket details.`;
  }
  const sentences = clean.match(/[^.!?]+[.!?]+/g) || [clean];
  let out = "";
  for (const s of sentences) {
    const t = s.trim();
    if (!t) continue;
    if ((out + " " + t).trim().length <= 240) {
      out = (out + " " + t).trim();
      if (out.length >= 110) break;
    } else if (!out) {
      out = t.slice(0, 225).replace(/\s+\S*$/, "") + "…";
      break;
    } else {
      break;
    }
  }
  return out || clean.slice(0, 220);
}

/**
 * Extract all Schema.org Event-like objects from <script type="application/ld+json"> blocks.
 */
export function extractJsonLdEvents(html) {
  const results = [];
  const blocks = html.matchAll(
    /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  );

  function walk(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    const rawType = node["@type"];
    const types = Array.isArray(rawType) ? rawType : rawType ? [rawType] : [];
    const isEvent = types.some((t) => typeof t === "string" && /Event$/i.test(t));
    if (isEvent && node.name) {
      results.push(node);
    }
    if (node["@graph"]) walk(node["@graph"]);
    if (node.itemListElement) walk(node.itemListElement);
    if (node.item && typeof node.item === "object") walk(node.item);
  }

  for (const m of blocks) {
    try {
      const parsed = JSON.parse(m[1].trim());
      walk(parsed);
    } catch {
      // skip malformed JSON-LD blocks
    }
  }
  return results;
}

export function extractRssItems(xml) {
  const items = [];
  const matches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];

  const getTag = (block, names) => {
    for (const name of names) {
      const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, "i"));
      if (m && m[1]) return m[1].trim();
    }
    return "";
  };

  for (const block of matches) {
    const title = stripHtml(getTag(block, ["title"]));
    const link = decodeEntities(getTag(block, ["link"])).replace(/&#038;/g, "&").trim();
    const description = getTag(block, ["description", "content:encoded"]);
    const pubDate = getTag(block, ["pubDate", "dc:date"]);
    const categories = [...block.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/gi)].map((m) =>
      stripHtml(m[1]).toLowerCase()
    );
    const imgMatch =
      block.match(/<media:content[^>]+url=["']([^"']+)["']/i) ||
      block.match(/<enclosure[^>]+url=["']([^"']+)["']/i) ||
      decodeEntities(description).match(/<img[^>]+src=["']([^"']+)["']/i);
    const image = imgMatch ? decodeEntities(imgMatch[1]) : undefined;

    if (title && link && /^https?:\/\//i.test(link)) {
      items.push({ title, link, description, pubDate, categories, image });
    }
  }
  return items;
}

/**
 * Classify an event into one of the 6 canonical beats using Schema.org type + EN/PT cues.
 */
export function classifyCategory({ title = "", description = "", schemaType = "", tags = [], venue = "" }) {
  const hay = `${title} ${description} ${tags.join(" ")} ${venue}`.toLowerCase();

  if (
    /\b(festival|fest\b|primavera sound|nos alive|kalorama|neopop|super bock|rock in rio|paredes de coura|meo sudoeste|vodafone|amplifest|sonicblast|mil lisboa)\b/i.test(
      hay
    )
  ) {
    return "festivals";
  }

  if (
    /\b(techno|house|dj\s?set|rave|club\s?night|eletr[oó]nic|electronic|drum\s?&\s?bass|dnb|boiler room|afterparty|lux fr[aá]gil|8marvila|ministeriu|plano b|gare porto|p[eé]rola negra|musicbox|nada temple|krystal)\b/i.test(
      hay
    )
  ) {
    return "electronic";
  }

  if (
    schemaType === "MusicEvent" ||
    /\b(concerto|concert|m[uú]sica|music|banda|jazz|fado|rock|indie|orquestra|orchestra|recital|symphon|sinf[oó]nic|casa da m[uú]sica|coliseu|meo arena|super bock arena|zdb|b\.leza|hot clube|tributo|tour|live)\b/i.test(
      hay
    )
  ) {
    return "concerts";
  }

  if (
    /\b(mercado|market|feira|feirinha|gastronomia|food|wine|vinho|brunch|pop-up|popup|craft|vintage|flea|artesanato|natal|christmas market)\b/i.test(
      hay
    )
  ) {
    return "markets";
  }

  if (
    schemaType === "ComedyEvent" ||
    schemaType === "LiteraryEvent" ||
    /\b(stand-up|standup|com[eé]dia|comedy|talk|confer[eê]ncia|conference|workshop|oficina|palestra|debate|meetup|livro|book|poesia|poetry|hackathon|networking)\b/i.test(
      hay
    )
  ) {
    return "talks";
  }

  if (
    schemaType === "ExhibitionEvent" ||
    schemaType === "ScreeningEvent" ||
    schemaType === "TheaterEvent" ||
    /\b(teatro|theatre|theater|cinema|film|filme|exposi[cç][aã]o|exhibition|arte|art\b|museu|museum|dan[cç]a|dance|ballet|opera|[oó]pera|galeria|gallery|serralves|gulbenkian|maat|ccb|culturgest|rivoli|s[aã]o luiz)\b/i.test(
      hay
    )
  ) {
    return "arts";
  }

  return "arts";
}

export function normalizeStartAt(rawDate, fallbackDateStr) {
  if (rawDate) {
    const d = new Date(rawDate);
    if (!Number.isNaN(d.getTime())) {
      return d.toISOString();
    }
  }
  return `${fallbackDateStr}T19:00:00.000Z`;
}

export function makeEventId(city, title, startAt) {
  const day = String(startAt || "").slice(0, 10);
  const hash = crypto
    .createHash("sha1")
    .update(`${city}|${day}|${title.toLowerCase().trim()}`)
    .digest("hex")
    .slice(0, 10);
  return `${city.slice(0, 3)}-${hash}`;
}

export function makeDedupeKey(city, title, startAt) {
  const day = String(startAt || "").slice(0, 10);
  const tokens = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 5)
    .join(" ");
  return `${city}|${day}|${tokens}`;
}

function richnessScore(ev) {
  let score = 0;
  if (ev.manual) score += 100;
  if (ev.featured) score += 20;
  if (ev.image) score += 10;
  if (ev.venue && ev.venue !== "Porto" && ev.venue !== "Lisbon") score += 6;
  if (ev.summary && ev.summary.length > 80) score += 4;
  if (ev.price || ev.isFree) score += 3;
  return score;
}

/**
 * Deduplicate normalized events across sources while preserving secondary source attribution.
 */
export function deduplicateEvents(events) {
  const byKey = new Map();

  for (const ev of events) {
    const key = makeDedupeKey(ev.city, ev.title, ev.startAt);
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, { ...ev, alsoOn: ev.alsoOn ? [...ev.alsoOn] : [] });
      continue;
    }

    const existingScore = richnessScore(existing);
    const candidateScore = richnessScore(ev);
    const primary = candidateScore > existingScore ? { ...ev } : { ...existing };
    const secondary = candidateScore > existingScore ? existing : ev;

    const mergedSources = new Set([
      ...(primary.alsoOn || []),
      ...(secondary.alsoOn || []),
      secondary.source
    ]);
    mergedSources.delete(primary.source);
    primary.alsoOn = [...mergedSources];
    if (!primary.image && secondary.image) primary.image = secondary.image;
    if (!primary.price && secondary.price) primary.price = secondary.price;
    if (primary.isFree == null && secondary.isFree != null) primary.isFree = secondary.isFree;

    byKey.set(key, primary);
  }

  return [...byKey.values()].map((ev) => {
    if (!ev.alsoOn || ev.alsoOn.length === 0) {
      const { alsoOn: _removed, ...rest } = ev;
      return rest;
    }
    return ev;
  });
}

export function normalizeRawEvent(raw, editionDate) {
  const city = raw.city === "porto" ? "porto" : "lisbon";
  const title = stripHtml(raw.title || "").slice(0, 140);
  if (!title || !raw.url || !/^https?:\/\//i.test(raw.url)) return null;

  const startAt = normalizeStartAt(raw.startAt, editionDate);
  const venue = stripHtml(raw.venue || "") || (city === "porto" ? "Porto" : "Lisbon");
  const summary = summarize(raw.description || raw.summary || "", title, venue, city);
  const category =
    raw.category ||
    classifyCategory({
      title,
      description: summary,
      schemaType: raw.schemaType,
      tags: raw.tags || [],
      venue
    });

  const isFree =
    typeof raw.isFree === "boolean"
      ? raw.isFree
      : /\b(gratuito|entrada livre|free entry|gr[aá]tis)\b/i.test(`${title} ${summary} ${raw.price || ""}`);

  const event = {
    id: raw.id || makeEventId(city, title, startAt),
    city,
    category,
    title,
    summary,
    venue,
    startAt,
    source: raw.source,
    sourceId: raw.sourceId,
    url: raw.url.trim(),
    featured: Boolean(raw.featured),
    manual: Boolean(raw.manual)
  };

  if (raw.neighborhood) event.neighborhood = stripHtml(raw.neighborhood);
  if (raw.endAt) event.endAt = normalizeStartAt(raw.endAt, editionDate);
  if (raw.price) event.price = stripHtml(raw.price);
  if (isFree) event.isFree = true;
  if (raw.image && /^https?:\/\//i.test(raw.image)) event.image = raw.image;

  return event;
}
