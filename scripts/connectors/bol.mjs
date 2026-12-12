/**
 * BOL (Bilheteira Online) connector — Portugal's major national ticketing platform.
 * Parses Schema.org JSON-LD Event blocks and maps Porto & Lisbon metro venues.
 */
import { extractJsonLdEvents, fetchText } from "../lib/normalize.mjs";
import { isAllowedByRobots, politeDelay } from "../lib/robots.mjs";

const URL = "https://www.bol.pt/";

const PORTO_RE = /\b(porto|gaia|matosinhos|maia|gondomar|valongo|p[oó]voa de varzim|espinho|casa da m[uú]sica|coliseu do porto|super bock arena|s[aá] da bandeira|rivoli|alf[aâ]ndega)\b/i;
const LISBON_RE = /\b(lisboa|lisbon|oeiras|cascais|almada|amadora|sintra|alg[eé]s|seixal|loures|odivelas|coliseu dos recreios|coliseu de lisboa|meo arena|tivoli|ccb|gulbenkian|s[aã]o luiz|politéama|politeama|campo pequeno|maria matos|villaret|armando cortez)\b/i;

export function detectBolCity(item) {
  const hay = `${item.name || ""} ${item.url || ""} ${JSON.stringify(item.location || "")}`;
  if (PORTO_RE.test(hay)) return "porto";
  if (LISBON_RE.test(hay)) return "lisbon";
  return null;
}

export async function fetchBol() {
  try {
    if (!(await isAllowedByRobots(URL))) {
      return {
        events: [],
        status: {
          id: "bol",
          name: "BOL Bilheteira Online",
          kind: "open",
          cities: ["porto", "lisbon"],
          status: "error",
          count: 0,
          note: "Blocked by robots.txt"
        }
      };
    }
    await politeDelay(URL);
    const res = await fetchText(URL);
    if (!res.ok) {
      return {
        events: [],
        status: {
          id: "bol",
          name: "BOL Bilheteira Online",
          kind: "open",
          cities: ["porto", "lisbon"],
          status: res.status === 429 ? "rate_limited" : "error",
          count: 0,
          note: `HTTP ${res.status}`
        }
      };
    }

    const jsonLd = extractJsonLdEvents(res.text);
    const events = [];

    for (const item of jsonLd) {
      const city = detectBolCity(item);
      if (!city) continue;
      const venue =
        typeof item.location === "string"
          ? item.location
          : item.location?.name || (city === "porto" ? "Porto" : "Lisbon");
      const image = Array.isArray(item.image) ? item.image[0] : item.image;
      const low = item.offers?.lowPrice ?? item.offers?.price;
      const high = item.offers?.highPrice;
      const price =
        low != null && high != null && low !== high
          ? `€${low} – €${high}`
          : low != null
            ? `€${low}`
            : undefined;

      events.push({
        city,
        title: item.name,
        description: item.description || `${item.name} — bilhetes disponíveis na BOL.`,
        venue,
        startAt: item.startDate,
        endAt: item.endDate,
        price,
        image: typeof image === "string" ? image : image?.url,
        source: "BOL",
        sourceId: "bol",
        url: item.url || URL
      });
    }

    return {
      events,
      status: {
        id: "bol",
        name: "BOL Bilheteira Online",
        kind: "open",
        cities: ["porto", "lisbon"],
        status: events.length > 0 ? "ok" : "error",
        count: events.length,
        note: "National ticketing JSON-LD (Porto & Lisbon)"
      }
    };
  } catch (err) {
    return {
      events: [],
      status: {
        id: "bol",
        name: "BOL Bilheteira Online",
        kind: "open",
        cities: ["porto", "lisbon"],
        status: "error",
        count: 0,
        note: err.message
      }
    };
  }
}
