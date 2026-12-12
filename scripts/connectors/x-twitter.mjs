/**
 * X (Twitter) API v2 connector (requires X_BEARER_TOKEN env var).
 * Searches recent announcements for concerts, festivals, and cultural events in Porto & Lisbon.
 */

const SEARCH_QUERIES = [
  {
    city: "porto",
    q: '(Porto) (concerto OR festival OR bilhetes OR "dj set" OR "casa da musica") -is:retweet'
  },
  {
    city: "lisbon",
    q: '(Lisboa OR Lisbon) (concerto OR festival OR bilhetes OR "dj set" OR "meo arena") -is:retweet'
  }
];

export function parseXSearchResponse(json, city, editionDate) {
  const tweets = Array.isArray(json?.data) ? json.data : [];
  const users = new Map((json?.includes?.users || []).map((u) => [u.id, u.username]));

  return tweets.slice(0, 10).map((tw) => {
    const username = users.get(tw.author_id) || "x";
    const text = String(tw.text || "").replace(/https?:\/\/t\.co\/\S+/g, "").trim();
    const title = text.split(/\n/)[0].slice(0, 110) || `Post by @${username}`;
    return {
      city,
      title,
      description: text,
      venue: city === "porto" ? "Porto" : "Lisbon",
      startAt: tw.created_at || `${editionDate}T20:00:00.000Z`,
      source: `X (@${username})`,
      sourceId: "x-twitter",
      url: `https://x.com/${username}/status/${tw.id}`
    };
  });
}

export async function fetchXTwitter({ editionDate }) {
  const token = process.env.X_BEARER_TOKEN;
  if (!token) {
    return {
      events: [],
      status: {
        id: "x-twitter",
        name: "X (Twitter) Announcements",
        kind: "keyed",
        cities: ["porto", "lisbon"],
        status: "skipped_no_key",
        count: 0,
        envVar: "X_BEARER_TOKEN",
        note: "Set X_BEARER_TOKEN to enable X API v2 live concert & festival radar"
      }
    };
  }

  const events = [];
  const errors = [];

  for (const q of SEARCH_QUERIES) {
    try {
      const url = new URL("https://api.x.com/2/tweets/search/recent");
      url.searchParams.set("query", q.q);
      url.searchParams.set("max_results", "10");
      url.searchParams.set("tweet.fields", "created_at,author_id");
      url.searchParams.set("expansions", "author_id");
      url.searchParams.set("user.fields", "username");

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        errors.push(`${q.city}: HTTP ${res.status}`);
        continue;
      }
      const data = await res.json();
      events.push(...parseXSearchResponse(data, q.city, editionDate));
    } catch (err) {
      errors.push(`${q.city}: ${err.message}`);
    }
  }

  return {
    events,
    status: {
      id: "x-twitter",
      name: "X (Twitter) Announcements",
      kind: "keyed",
      cities: ["porto", "lisbon"],
      status: events.length > 0 ? "ok" : "error",
      count: events.length,
      envVar: "X_BEARER_TOKEN",
      note: errors.length > 0 ? errors.join("; ") : "X API v2 recent search"
    }
  };
}
