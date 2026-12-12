#!/usr/bin/env node
/**
 * Import events discovered via Google Search into a daily edition, deduplicating
 * against existing events and marking the Google Events source as live ("ok").
 *
 * Usage:
 *   node scripts/import-google-events.mjs [--date YYYY-MM-DD] --file events.json
 *   cat events.json | node scripts/import-google-events.mjs [--date YYYY-MM-DD]
 *
 * Input JSON format: Array of { city: "porto"|"lisbon", title, venue, startAt, url, summary?, category?, price?, isFree?, image?, source? }
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deduplicateEvents, normalizeRawEvent } from "./lib/normalize.mjs";
import { rebuildIndex } from "./fetch-events-brief.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ISSUES_DIR = path.resolve(__dirname, "..", "public", "data", "issues");

function parseArgs(argv) {
  let date = new Date().toISOString().slice(0, 10);
  let file = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--date" && argv[i + 1]) date = argv[++i];
    else if (argv[i] === "--file" && argv[i + 1]) file = argv[++i];
  }
  return { date, file };
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

export async function importGoogleEvents(rawItems, date) {
  const issuePath = path.join(ISSUES_DIR, `${date}.json`);
  let edition;
  try {
    edition = JSON.parse(await fs.readFile(issuePath, "utf8"));
  } catch {
    edition = {
      date,
      edition: 1,
      generatedAt: new Date().toISOString(),
      leadId: "",
      cities: ["porto", "lisbon"],
      sources: [],
      events: []
    };
  }

  const normalized = rawItems
    .map((item) =>
      normalizeRawEvent(
        {
          ...item,
          source: item.source || "Google Search",
          sourceId: "google-events"
        },
        date
      )
    )
    .filter(Boolean);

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

  // Update google-events source health badge
  const googleStatus = {
    id: "google-events",
    name: "Google Search Events",
    kind: "open",
    cities: ["porto", "lisbon"],
    status: normalized.length > 0 ? "ok" : "error",
    count: normalized.length,
    note: `Daily Google Search sweep (${normalized.length} events)`
  };

  const existingIdx = (edition.sources || []).findIndex((s) => s.id === "google-events");
  if (existingIdx !== -1) {
    edition.sources[existingIdx] = googleStatus;
  } else {
    edition.sources = [googleStatus, ...(edition.sources || [])];
  }

  await fs.mkdir(ISSUES_DIR, { recursive: true });
  await fs.writeFile(issuePath, JSON.stringify(edition, null, 2) + "\n", "utf8");
  await rebuildIndex();

  return { added: normalized.length, total: combined.length, issuePath };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { date, file } = parseArgs(process.argv.slice(2));
  const rawText = file ? await fs.readFile(file, "utf8") : await readStdin();
  const parsed = JSON.parse(rawText);
  if (!Array.isArray(parsed)) {
    console.error("Expected a JSON array of events.");
    process.exit(1);
  }
  const result = await importGoogleEvents(parsed, date);
  console.log(`Imported ${result.added} Google Search events into ${date} (total: ${result.total}).`);
}
