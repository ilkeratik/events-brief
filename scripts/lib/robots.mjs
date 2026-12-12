/**
 * Polite crawling guard: checks robots.txt (cached per origin) and enforces
 * a per-host minimum delay between requests so Acontece never hammers venues.
 */

const robotsCache = new Map();
const lastRequestByHost = new Map();

function parseRobotsDisallow(text) {
  const disallowed = [];
  let inStarBlock = false;
  for (const rawLine of String(text || "").split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const [key, ...rest] = line.split(":");
    const k = key.trim().toLowerCase();
    const v = rest.join(":").trim();
    if (k === "user-agent") {
      inStarBlock = v === "*" || v.toLowerCase().includes("acontece");
    } else if (inStarBlock && k === "disallow" && v) {
      disallowed.push(v);
    }
  }
  return disallowed;
}

export async function isAllowedByRobots(urlStr) {
  try {
    const u = new URL(urlStr);
    const origin = u.origin;
    let disallowed = robotsCache.get(origin);
    if (!disallowed) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 4000);
      try {
        const res = await fetch(`${origin}/robots.txt`, { signal: ctrl.signal });
        disallowed = res.ok ? parseRobotsDisallow(await res.text()) : [];
      } catch {
        disallowed = [];
      } finally {
        clearTimeout(t);
      }
      robotsCache.set(origin, disallowed);
    }
    return !disallowed.some((rule) => rule === "/" || u.pathname.startsWith(rule));
  } catch {
    return true;
  }
}

export async function politeDelay(urlStr, minGapMs = 600) {
  try {
    const host = new URL(urlStr).host;
    const prev = lastRequestByHost.get(host) || 0;
    const wait = Math.max(0, prev + minGapMs - Date.now());
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastRequestByHost.set(host, Date.now());
  } catch {
    // ignore invalid URL
  }
}
