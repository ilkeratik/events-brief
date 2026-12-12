#!/usr/bin/env node
/**
 * Headless Playwright SPA Crawler for JS-rendered Portuguese event agendas.
 *
 * Designed to run free inside GitHub Actions (ubuntu-latest + Chromium) or locally:
 *   npx playwright install chromium
 *   node scripts/crawl-spa-events.mjs [--date YYYY-MM-DD]
 *
 * Strategy:
 * - Respects robots.txt and polite per-host delays.
 * - Uses network response interception + rendered DOM extraction to capture
 *   JS-hydrated events (Xceed full club/festival feed, Lux Frágil program)
 *   while always preserving canonical source links and attribution.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deduplicateEvents, normalizeRawEvent } from "./lib/normalize.mjs";
import { isAllowedByRobots, politeDelay } from "./lib/robots.mjs";
import { rebuildIndex } from "./fetch-events-brief.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ISSUES_DIR = path.resolve(__dirname, "..", "public", "data", "issues");

function parseDateArg(argv) {
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--date" && argv[i + 1]) return argv[i + 1];
  }
  return new Date().toISOString().slice(0, 10);
}

async function crawlXceedCity(page, city, url) {
  if (!(await isAllowedByRobots(url))) return [];
  await politeDelay(url, 1000);

  const intercepted = [];
  const onResponse = async (res) => {
    try {
      const ct = res.headers()["content-type"] || "";
      if (!ct.includes("application/json")) return;
      if (!/events|offer/i.test(res.url())) return;
      const json = await res.json();
      const rows = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
      for (const row of rows) {
        if (row?.name && (row?.startingTime || row?.startDate)) {
          const startIso =
            typeof row.startingTime === "number"
              ? new Date(row.startingTime * 1000).toISOString()
              : row.startDate;
          intercepted.push({
            city,
            title: row.name,
            description: row.about || `${row.name} — electronic & nightlife event in ${city === "porto" ? "Porto" : "Lisbon"}.`,
            venue: row.venue?.name || (city === "porto" ? "Porto" : "Lisbon"),
            startAt: startIso,
            image: row.coverUrl || row.image,
            tags: ["electronic", "club"],
            source: "Xceed",
            sourceId: "xceed-spa",
            url: row.slug ? `https://xceed.me/en/${city === "porto" ? "porto" : "lisboa"}/event/${row.slug}/${row.id}` : url
          });
        }
      }
    } catch {
      // ignore non-matching JSON payloads
    }
  };

  page.on("response", onResponse);
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(1800);
  } finally {
    page.off("response", onResponse);
  }
  return intercepted.slice(0, 25);
}

async function crawlLuxFragil(page, editionDate) {
  const url = "https://www.luxfragil.com/";
  if (!(await isAllowedByRobots(url))) return [];
  await politeDelay(url, 1000);

  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const text = await page.evaluate(() => document.body?.innerText || "");
    const lines = text
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean);

    const events = [];
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/(\d{2})\.(\d{2})\.(\d{4})/);
      if (!m) continue;
      const isoDate = `${m[3]}-${m[2]}-${m[1]}T23:00:00.000Z`;
      const snippet = lines.slice(i + 1, i + 5).join(" · ").slice(0, 120);
      if (!snippet || snippet.length < 4) continue;
      events.push({
        city: "lisbon",
        category: "electronic",
        title: `Lux Frágil: ${snippet}`,
        description: `Programação oficial no Lux Frágil (Santa Apolónia, Lisboa) em ${m[1]}.${m[2]}.${m[3]}: ${snippet}.`,
        venue: "Lux Frágil",
        neighborhood: "Santa Apolónia",
        startAt: isoDate || `${editionDate}T23:00:00.000Z`,
        tags: ["electronic", "club", "lux frágil"],
        source: "Lux Frágil",
        sourceId: "lux-fragil-spa",
        url
      });
    }
    return events.slice(0, 10);
  } catch {
    return [];
  }
}

async function main() {
  const date = parseDateArg(process.argv.slice(2));
  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    console.log("Playwright is not installed in this environment — skipping SPA crawl.");
    console.log("To enable locally: npm i -D playwright && npx playwright install chromium");
    return;
  }

  console.log(`\nRunning Playwright SPA crawler for ${date}...\n`);
  const browser = await playwright.chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    locale: "pt-PT"
  });
  const page = await context.newPage();

  const rawDiscovered = [];
  try {
    const xceedLisbon = await crawlXceedCity(page, "lisbon", "https://xceed.me/en/lisboa/events");
    const xceedPorto = await crawlXceedCity(page, "porto", "https://xceed.me/en/porto/events");
    const luxEvents = await crawlLuxFragil(page, date);
    rawDiscovered.push(...xceedLisbon, ...xceedPorto, ...luxEvents);
    console.log(`  Xceed SPA (Lisbon: ${xceedLisbon.length}, Porto: ${xceedPorto.length}) | Lux Frágil: ${luxEvents.length}`);
  } finally {
    await browser.close();
  }

  if (rawDiscovered.length === 0) {
    console.log("No new SPA events discovered.");
    return;
  }

  const issuePath = path.join(ISSUES_DIR, `${date}.json`);
  const edition = JSON.parse(await fs.readFile(issuePath, "utf8"));
  const normalized = rawDiscovered.map((r) => normalizeRawEvent(r, date)).filter(Boolean);
  const combined = deduplicateEvents([...(edition.events || []), ...normalized]);

  const todayStartMs = new Date(`${date}T00:00:00Z`).getTime();
  combined.sort((a, b) => {
    const aMs = new Date(a.startAt).getTime();
    const bMs = new Date(b.startAt).getTime();
    const aUpcoming = aMs >= todayStartMs;
    const bUpcoming = bMs >= todayStartMs;
    if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
    return aUpcoming ? aMs - bMs : bMs - aMs;
  });

  edition.events = combined;
  edition.generatedAt = new Date().toISOString();
  await fs.writeFile(issuePath, JSON.stringify(edition, null, 2) + "\n", "utf8");
  await rebuildIndex();
  console.log(`Merged ${normalized.length} SPA events into ${date} (total: ${combined.length}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
