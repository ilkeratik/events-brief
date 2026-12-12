import assert from "node:assert/strict";
import test from "node:test";
import {
  classifyCategory,
  deduplicateEvents,
  extractJsonLdEvents,
  extractRssItems,
  normalizeRawEvent
} from "../scripts/lib/normalize.mjs";
import { parseAgendaPortoHtml } from "../scripts/connectors/agenda-porto.mjs";
import { parseShotgunHtml } from "../scripts/connectors/shotgun.mjs";
import { fetchGoogleEvents, parseSerpApiEvents } from "../scripts/connectors/google-events.mjs";
import { fetchInstagram, parseInstagramPosts } from "../scripts/connectors/instagram.mjs";
import { fetchXTwitter, parseXSearchResponse } from "../scripts/connectors/x-twitter.mjs";

test("extractJsonLdEvents parses array and @graph Event blocks", () => {
  const html = `
    <html><head>
      <script type="application/ld+json">
        [{"@type":"MusicEvent","name":"Worakls","startDate":"2026-12-12T21:00:00Z","location":{"name":"Casa da Música"},"url":"https://example.com/worakls"}]
      </script>
    </head></html>
  `;
  const events = extractJsonLdEvents(html);
  assert.equal(events.length, 1);
  assert.equal(events[0].name, "Worakls");
});

test("extractRssItems parses CDATA titles, links, and categories", () => {
  const xml = `
    <rss><channel>
      <item>
        <title><![CDATA[Concerto de Natal]]></title>
        <link>https://www.agendalx.pt/evento/1</link>
        <category><![CDATA[música]]></category>
        <pubDate>Thu, 10 Dec 2026 19:00:00 +0000</pubDate>
        <description><![CDATA[Entrada livre no jardim.]]></description>
      </item>
    </channel></rss>
  `;
  const items = extractRssItems(xml);
  assert.equal(items.length, 1);
  assert.equal(items[0].title, "Concerto de Natal");
  assert.deepEqual(items[0].categories, ["música"]);
});

test("classifyCategory detects festivals, electronic, concerts, markets, talks, and arts", () => {
  assert.equal(classifyCategory({ title: "NEOPOP Festival 2027" }), "festivals");
  assert.equal(classifyCategory({ title: "Techno Night", venue: "Lux Frágil" }), "electronic");
  assert.equal(classifyCategory({ title: "Orquestra Sinfónica", schemaType: "MusicEvent" }), "concerts");
  assert.equal(classifyCategory({ title: "Mercado de Natal do Porto" }), "markets");
  assert.equal(classifyCategory({ title: "Stand-Up Comedy Night" }), "talks");
  assert.equal(classifyCategory({ title: "Exposição Serralves", schemaType: "ExhibitionEvent" }), "arts");
});

test("deduplicateEvents merges cross-source duplicates and keeps richer record", () => {
  const a = normalizeRawEvent(
    {
      city: "porto",
      title: "Worakls",
      venue: "Casa da Música",
      startAt: "2026-12-12T21:00:00Z",
      source: "Casa da Música",
      sourceId: "casa-da-musica",
      url: "https://casadamusica.com/event/worakls"
    },
    "2026-12-12"
  );
  const b = normalizeRawEvent(
    {
      city: "porto",
      title: "Worakls",
      venue: "Casa da Música",
      startAt: "2026-12-12T21:00:00Z",
      image: "https://cdn.example.com/worakls.jpg",
      description: "Live orchestral electronic concert at Casa da Música in Porto with full band.",
      source: "Viral Agenda",
      sourceId: "viral-agenda",
      url: "https://viralagenda.com/pt/events/worakls"
    },
    "2026-12-12"
  );

  const merged = deduplicateEvents([a, b]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].source, "Viral Agenda");
  assert.deepEqual(merged[0].alsoOn, ["Casa da Música"]);
  assert.equal(merged[0].image, "https://cdn.example.com/worakls.jpg");
});

test("parseAgendaPortoHtml extracts Bondlayer event cards", () => {
  const html = `<img data-content-id="abc123" src="https://img.bndlyr.com/natal.jpg" alt="Natal 2026 no Porto" />`;
  const events = parseAgendaPortoHtml(html, "2026-12-12");
  assert.equal(events.length, 1);
  assert.equal(events[0].city, "porto");
  assert.equal(events[0].title, "Natal 2026 no Porto");
});

test("parseShotgunHtml parses JSON-LD events", () => {
  const html = `<script type="application/ld+json">{"@type":"MusicEvent","name":"Shotgun Rave","startDate":"2026-12-19T23:00:00Z","url":"https://shotgun.live/events/rave"}</script>`;
  const events = parseShotgunHtml(html, "lisbon", "https://shotgun.live/en/cities/lisbon");
  assert.equal(events.length, 1);
  assert.equal(events[0].sourceId, "shotgun");
});

test("keyed connectors gracefully skip when API keys are unset and parse payloads correctly", async () => {
  const savedSerp = process.env.SERPAPI_KEY;
  const savedApify = process.env.APIFY_TOKEN;
  const savedX = process.env.X_BEARER_TOKEN;
  delete process.env.SERPAPI_KEY;
  delete process.env.APIFY_TOKEN;
  delete process.env.X_BEARER_TOKEN;

  try {
    const g = await fetchGoogleEvents();
    assert.equal(g.status.status, "skipped_no_key");

    const ig = await fetchInstagram({ editionDate: "2026-12-12" });
    assert.equal(ig.status.status, "skipped_no_key");

    const x = await fetchXTwitter({ editionDate: "2026-12-12" });
    assert.equal(x.status.status, "skipped_no_key");
  } finally {
    if (savedSerp) process.env.SERPAPI_KEY = savedSerp;
    if (savedApify) process.env.APIFY_TOKEN = savedApify;
    if (savedX) process.env.X_BEARER_TOKEN = savedX;
  }

  const serpParsed = parseSerpApiEvents(
    { events_results: [{ title: "NOS Alive 2027", link: "https://nosalive.com", venue: { name: "Algés" } }] },
    "lisbon"
  );
  assert.equal(serpParsed.length, 1);

  const igParsed = parseInstagramPosts(
    [{ ownerUsername: "luxfragil", caption: "Tonight DJ Set at Lux Frágil! Tickets at door.", url: "https://instagram.com/p/1" }],
    "2026-12-12"
  );
  assert.equal(igParsed.length, 1);
  assert.equal(igParsed[0].city, "lisbon");

  const xParsed = parseXSearchResponse(
    { data: [{ id: "99", author_id: "1", text: "Primavera Sound Porto lineup announced!" }], includes: { users: [{ id: "1", username: "psporto" }] } },
    "porto",
    "2026-12-12"
  );
  assert.equal(xParsed.length, 1);
  assert.equal(xParsed[0].url, "https://x.com/psporto/status/99");
});

test("new Portuguese venue connectors parse BOL, Gulbenkian, and MEO Arena cleanly", async () => {
  const { detectBolCity } = await import("../scripts/connectors/bol.mjs");
  const { parseGulbenkianHtml } = await import("../scripts/connectors/gulbenkian.mjs");
  const { parseMeoArenaHtml } = await import("../scripts/connectors/meo-arena.mjs");

  assert.equal(detectBolCity({ name: "Show", location: { name: "Coliseu do Porto" } }), "porto");
  assert.equal(detectBolCity({ name: "Show", location: { name: "Teatro Tivoli Lisboa" } }), "lisbon");
  assert.equal(detectBolCity({ name: "Show", location: { name: "Faro" } }), null);

  const gEvents = parseGulbenkianHtml(
    `<article class="fcg-card"><a href="https://gulbenkian.pt/evento/1"><img src="https://gulbenkian.pt/a.jpg"/></a><li class="fcg-card__meta-item">Música</li><h3 class="fcg-card__title">Orquestra Gulbenkian</h3><time>18 dez 2026</time></article>`,
    "2026-12-12"
  );
  assert.equal(gEvents.length, 1);
  assert.equal(gEvents[0].startAt, "2026-12-18T18:00:00.000Z");

  const mEvents = parseMeoArenaHtml(
    `<div class="agendaDestaquesUn"><a href="/en/agenda/muse-tour_en/16648"><img src="https://arena.wntech.com/1.jpg"/></a><h3>MUSE — Europa Tour</h3><span>19 DEC 2026</span></div>`,
    "2026-12-12"
  );
  assert.equal(mEvents.length, 1);
  assert.equal(mEvents[0].city, "lisbon");
  assert.equal(mEvents[0].startAt, "2026-12-19T21:00:00.000Z");
});
