#!/usr/bin/env node
/**
 * Events Brief — Multi-Source Daily Ingestion Pipeline (Porto & Lisbon)
 *
 * Runs all open public connectors + any configured keyed connectors (Google Events,
 * Instagram, X), normalizes, classifies, deduplicates, preserves manually curated
 * events, and writes public/data/issues/YYYY-MM-DD.json + public/data/index.json.
 *
 * Usage:
 *   node scripts/fetch-events-brief.mjs [--date YYYY-MM-DD] [--dry-run]
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deduplicateEvents, normalizeRawEvent } from "./lib/normalize.mjs";
import { fetchViralAgenda } from "./connectors/viral-agenda.mjs";
import { fetchAgendaLisboa } from "./connectors/agenda-lx.mjs";
import { fetchAgendaPorto } from "./connectors/agenda-porto.mjs";
import { fetchXceed } from "./connectors/xceed.mjs";
import { fetchCasaDaMusica } from "./connectors/casa-da-musica.mjs";
import { fetchBol } from "./connectors/bol.mjs";
import { fetchSuperBockArena } from "./connectors/super-bock-arena.mjs";
import { fetchGulbenkian } from "./connectors/gulbenkian.mjs";
import { fetchMeoArena } from "./connectors/meo-arena.mjs";
import { fetchShotgun } from "./connectors/shotgun.mjs";
import { fetchGoogleEvents } from "./connectors/google-events.mjs";
import { fetchInstagram } from "./connectors/instagram.mjs";
import { fetchXTwitter } from "./connectors/x-twitter.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT_DIR, "public", "data");
const ISSUES_DIR = path.join(DATA_DIR, "issues");
const INDEX_PATH = path.join(DATA_DIR, "index.json");

const CONNECTORS = [
  fetchViralAgenda,
  fetchBol,
  fetchSuperBockArena,
  fetchMeoArena,
  fetchGulbenkian,
  fetchAgendaLisboa,
  fetchAgendaPorto,
  fetchXceed,
  fetchCasaDaMusica,
  fetchShotgun,
  fetchGoogleEvents,
  fetchInstagram,
  fetchXTwitter
];

function parseArgs(argv) {
  let date = new Date().toISOString().slice(0, 10);
  let dryRun = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--date" && argv[i + 1]) {
      date = argv[++i];
    } else if (argv[i] === "--dry-run") {
      dryRun = true;
    }
  }
  return { date, dryRun };
}

function pickLeadId(events) {
  const explicit = events.find((e) => e.featured);
  if (explicit) return explicit.id;
  // Prefer an event with an image from concerts/festivals/electronic
  const priorityCats = new Set(["festivals", "concerts", "electronic"]);
  const withImagePriority = events.find((e) => e.image && priorityCats.has(e.category));
  if (withImagePriority) return withImagePriority.id;
  const withImage = events.find((e) => e.image);
  if (withImage) return withImage.id;
  return events[0]?.id || "";
}

export async function rebuildIndex() {
  await fs.mkdir(ISSUES_DIR, { recursive: true });
  const files = (await fs.readdir(ISSUES_DIR))
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .sort(); // oldest first for sequential edition numbering

  const summaries = [];
  let editionNum = 1;

  for (const file of files) {
    const fullPath = path.join(ISSUES_DIR, file);
    const edition = JSON.parse(await fs.readFile(fullPath, "utf8"));

    if (edition.edition !== editionNum) {
      edition.edition = editionNum;
      await fs.writeFile(fullPath, JSON.stringify(edition, null, 2) + "\n", "utf8");
    }

    const list = edition.events || [];
    const lead = list.find((e) => e.id === edition.leadId) || list[0];
    const portoCount = list.filter((e) => e.city === "porto").length;
    const lisbonCount = list.filter((e) => e.city === "lisbon").length;
    const categories = [...new Set(list.map((e) => e.category))];

    summaries.push({
      date: edition.date,
      edition: editionNum,
      leadTitle: lead?.title || "Porto & Lisbon Cultural Radar",
      eventCount: list.length,
      portoCount,
      lisbonCount,
      categories
    });
    editionNum += 1;
  }

  summaries.reverse(); // newest first
  const index = {
    siteTitle: "Acontece",
    updatedAt: new Date().toISOString(),
    latestDate: summaries[0]?.date ?? null,
    issues: summaries
  };

  await fs.writeFile(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
  return index;
}

async function main() {
  const { date, dryRun } = parseArgs(process.argv.slice(2));
  console.log(`\nFetching Events Brief for ${date} (Porto & Lisbon)...\n`);

  const results = await Promise.all(
    CONNECTORS.map(async (fn) => {
      try {
        return await fn({ editionDate: date });
      } catch (err) {
        return {
          events: [],
          status: {
            id: fn.name,
            name: fn.name,
            kind: "open",
            cities: ["porto", "lisbon"],
            status: "error",
            count: 0,
            note: err.message
          }
        };
      }
    })
  );

  const sources = [];
  const rawEvents = [];

  for (const res of results) {
    sources.push(res.status);
    rawEvents.push(...res.events);
    console.log(
      `  [${res.status.status.padEnd(14)}] ${res.status.name.padEnd(28)} -> ${String(res.status.count).padStart(2)} events (${res.status.note || ""})`
    );
  }

  // Preserve manually curated and Google Search events from an existing edition for the same date
  let preservedEvents = [];
  const issuePath = path.join(ISSUES_DIR, `${date}.json`);
  try {
    const existing = JSON.parse(await fs.readFile(issuePath, "utf8"));
    preservedEvents = (existing.events || []).filter(
      (e) => e.manual || e.sourceId === "google-events"
    );
  } catch {
    // fresh edition
  }

  const normalized = rawEvents
    .map((r) => normalizeRawEvent(r, date))
    .filter(Boolean);

  // Filter out stale events older than 14 days before editionDate
  const cutoffMs = new Date(`${date}T00:00:00Z`).getTime() - 14 * 86400 * 1000;
  const fresh = normalized.filter((ev) => {
    const ms = new Date(ev.startAt).getTime();
    return Number.isNaN(ms) || ms >= cutoffMs;
  });

  const combined = deduplicateEvents([...preservedEvents, ...fresh]);

  // Sort upcoming events (>= editionDate) first chronologically, then recent/ongoing items newest-first
  const todayStartMs = new Date(`${date}T00:00:00Z`).getTime();
  combined.sort((a, b) => {
    const aMs = new Date(a.startAt).getTime();
    const bMs = new Date(b.startAt).getTime();
    const aUpcoming = aMs >= todayStartMs;
    const bUpcoming = bMs >= todayStartMs;
    if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
    return aUpcoming ? aMs - bMs : bMs - aMs;
  });

  const leadId = pickLeadId(combined);
  const edition = {
    date,
    edition: 1,
    generatedAt: new Date().toISOString(),
    leadId,
    cities: ["porto", "lisbon"],
    sources,
    events: combined
  };

  const portoTotal = combined.filter((e) => e.city === "porto").length;
  const lisbonTotal = combined.filter((e) => e.city === "lisbon").length;
  console.log(`\nTotal deduplicated events: ${combined.length} (Porto: ${portoTotal}, Lisbon: ${lisbonTotal})`);

  if (dryRun) {
    console.log("Dry run enabled — no files written.");
    return;
  }

  await fs.mkdir(ISSUES_DIR, { recursive: true });
  await fs.writeFile(issuePath, JSON.stringify(edition, null, 2) + "\n", "utf8");
  const index = await rebuildIndex();
  console.log(`Published Edition #${index.issues[0]?.edition} to ${issuePath}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
