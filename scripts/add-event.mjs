#!/usr/bin/env node
/**
 * Manual Event Curation CLI — add or feature any event (e.g. from Instagram, X, or Shotgun)
 * directly into a daily edition.
 *
 * Example:
 *   node scripts/add-event.mjs \
 *     --city porto --category electronic \
 *     --title "Ben UFO at Gare Porto" \
 *     --venue "Gare Porto" \
 *     --start "2026-12-18T23:59:00Z" \
 *     --source "Instagram (@gareporto)" \
 *     --url "https://instagram.com/gareporto" \
 *     --summary "Extended 4-hour set in Porto's underground techno tunnel." \
 *     --featured
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeRawEvent } from "./lib/normalize.mjs";
import { rebuildIndex } from "./fetch-events-brief.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ISSUES_DIR = path.resolve(__dirname, "..", "public", "data", "issues");

function parseCli(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key.startsWith("--")) {
      const name = key.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        args[name] = true;
      } else {
        args[name] = next;
        i++;
      }
    }
  }
  return args;
}

async function main() {
  const args = parseCli(process.argv.slice(2));
  if (!args.title || !args.url || !args.city) {
    console.error("Usage: node scripts/add-event.mjs --city porto|lisbon --title '...' --url 'https://...' [--venue '...'] [--category concerts|electronic|festivals|arts|markets|talks] [--start ISO] [--source '...'] [--summary '...'] [--image URL] [--featured]");
    process.exit(1);
  }

  const date = args.date || new Date().toISOString().slice(0, 10);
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

  const event = normalizeRawEvent(
    {
      city: args.city,
      category: args.category,
      title: args.title,
      venue: args.venue,
      startAt: args.start,
      description: args.summary || "",
      source: args.source || "Curated Desk",
      sourceId: "manual",
      url: args.url,
      image: args.image,
      price: args.price,
      featured: Boolean(args.featured),
      manual: true
    },
    date
  );

  if (!event) {
    console.error("Invalid event input.");
    process.exit(1);
  }

  edition.events = [event, ...(edition.events || []).filter((e) => e.id !== event.id)];
  if (event.featured || !edition.leadId) {
    edition.leadId = event.id;
  }

  await fs.mkdir(ISSUES_DIR, { recursive: true });
  await fs.writeFile(issuePath, JSON.stringify(edition, null, 2) + "\n", "utf8");
  await rebuildIndex();
  console.log(`Added manual event "${event.title}" (${event.city}) to ${date}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
