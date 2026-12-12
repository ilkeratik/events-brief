/**
 * Instagram connector via Apify Instagram Scraper (requires APIFY_TOKEN env var).
 * Monitors curated Porto & Lisbon venues, promoters, and festival handles.
 */

export const CURATED_HANDLES = [
  { handle: "casadamusica", city: "porto", venue: "Casa da Música" },
  { handle: "planobporto", city: "porto", venue: "Plano B" },
  { handle: "maushabitos", city: "porto", venue: "Maus Hábitos" },
  { handle: "primaverasound_porto", city: "porto", venue: "Parque da Cidade" },
  { handle: "luxfragil", city: "lisbon", venue: "Lux Frágil" },
  { handle: "musicboxlisboa", city: "lisbon", venue: "Musicbox Lisboa" },
  { handle: "nos_alive", city: "lisbon", venue: "Passeio Marítimo de Algés" },
  { handle: "agendaculturallisboa", city: "lisbon", venue: "Lisboa" }
];

const EVENT_SIGNAL_RE =
  /\b(bilhetes|tickets|lineup|line-up|concerto|concert|festival|dj\s?set|doors|portas|hoje|tonight|sexta|s[aá]bado|live|tour|show)\b/i;

export function parseInstagramPosts(posts, editionDate) {
  const byHandle = new Map(CURATED_HANDLES.map((h) => [h.handle.toLowerCase(), h]));
  const events = [];

  for (const post of Array.isArray(posts) ? posts : []) {
    const caption = String(post.caption || "").trim();
    if (!caption || !EVENT_SIGNAL_RE.test(caption)) continue;

    const owner = String(post.ownerUsername || "").toLowerCase();
    const meta = byHandle.get(owner);
    const city = meta?.city || (/\bporto\b/i.test(caption) ? "porto" : "lisbon");
    const firstLine = caption.split(/\n/)[0].replace(/[#@]\S+/g, "").trim();
    const title = firstLine.length >= 8 ? firstLine.slice(0, 110) : `@${owner} event announcement`;

    events.push({
      city,
      title,
      description: caption.slice(0, 280),
      venue: meta?.venue || (city === "porto" ? "Porto" : "Lisbon"),
      startAt: post.timestamp || `${editionDate}T20:00:00.000Z`,
      image: post.displayUrl,
      source: `Instagram (@${owner || "venue"})`,
      sourceId: "instagram",
      url: post.url || `https://www.instagram.com/${owner}/`
    });
  }

  return events;
}

export async function fetchInstagram({ editionDate }) {
  const token = process.env.APIFY_TOKEN;
  if (!token) {
    return {
      events: [],
      status: {
        id: "instagram",
        name: "Instagram Venues & Promoters",
        kind: "keyed",
        cities: ["porto", "lisbon"],
        status: "skipped_no_key",
        count: 0,
        envVar: "APIFY_TOKEN",
        note: `Monitors ${CURATED_HANDLES.length} Porto & Lisbon venues/festivals when APIFY_TOKEN is set`
      }
    };
  }

  try {
    const endpoint = `https://api.apify.com/v2/acts/apify~instagram-post-scraper/run-sync-get-dataset-items?token=${encodeURIComponent(token)}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: CURATED_HANDLES.map((h) => h.handle),
        resultsLimit: 3
      })
    });
    if (!res.ok) {
      return {
        events: [],
        status: {
          id: "instagram",
          name: "Instagram Venues & Promoters",
          kind: "keyed",
          cities: ["porto", "lisbon"],
          status: res.status === 429 ? "rate_limited" : "error",
          count: 0,
          envVar: "APIFY_TOKEN",
          note: `Apify HTTP ${res.status}`
        }
      };
    }

    const posts = await res.json();
    const events = parseInstagramPosts(posts, editionDate);
    return {
      events,
      status: {
        id: "instagram",
        name: "Instagram Venues & Promoters",
        kind: "keyed",
        cities: ["porto", "lisbon"],
        status: "ok",
        count: events.length,
        envVar: "APIFY_TOKEN",
        note: `Scanned ${CURATED_HANDLES.length} curated venue accounts`
      }
    };
  } catch (err) {
    return {
      events: [],
      status: {
        id: "instagram",
        name: "Instagram Venues & Promoters",
        kind: "keyed",
        cities: ["porto", "lisbon"],
        status: "error",
        count: 0,
        envVar: "APIFY_TOKEN",
        note: err.message
      }
    };
  }
}
