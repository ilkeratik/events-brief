# Domain Glossary & Compact ADRs — Agenda Brief (Porto & Lisbon)

## Ubiquitous Language

| Term | Definition |
| :--- | :--- |
| **Edition (`EventEdition`)** | A dated daily snapshot (`YYYY-MM-DD.json`) of curated upcoming events across Porto and Lisbon, numbered sequentially (`edition: 1, 2, ...`). |
| **Event Item (`EventItem`)** | A normalized event record with city (`porto` \| `lisbon`), category (`concerts` \| `electronic` \| `festivals` \| `arts` \| `markets` \| `talks`), venue, `startAt`/`endAt`, source attribution, optional image/price, and ticket/info URL. |
| **Time Window (`TimeWindow`)** | Relative horizon filter computed against the edition date: `all`, `tonight` (today), `weekend` (Fri–Sun of current week), `week` (next 7 days), `upcoming` (beyond 7 days / festivals). |
| **Connector (`SourceConnector`)** | A pluggable ingestion module (`scripts/connectors/*.mjs`) that fetches raw events from one source and returns `{ events, status }`. Never throws unhandled errors into the pipeline. |
| **Source Health (`SourceStatus`)** | Per-connector run telemetry stored in each edition (`ok`, `skipped_no_key`, `rate_limited`, `error`, `count`, `note`) so the UI transparently surfaces active vs. key-gated connectors. |
| **Brief View** | Editorial newspaper-style layout with Masthead, City & Time Window controls, Featured Spotlight, Category Sections, and Source Health strip. |
| **Fast Reels** | Full-screen keyboard/touch swipeable event deck (`All`, `Top Picks`, `Tonight & Weekend`, `Saved`) with Category Jump Dock and auto-advance. |
| **Bilingual UI (`Locale`)** | Runtime `en` \| `pt` toggle in the header translating all UI chrome, categories, time windows, and empty states while keeping original event titles/descriptions intact. |

## Compact Architecture Decision Records

### ADR-001: Static JSON Archive + GitHub Actions Cron (Mirroring `morning-brief`)
- **Decision**: Store daily editions in `public/data/issues/YYYY-MM-DD.json` with a manifest at `public/data/index.json`, refreshed daily by GitHub Actions and deployed statically on Vercel.
- **Why**: Zero backend ops, instant edge loads, permanent daily archive, and exact operational parity with `ilkeratik/morning-brief`.

### ADR-002: Open-First Connectors + Pluggable Keyed Connectors
- **Decision**: Ship working zero-key connectors (Viral Agenda, Agenda Cultural de Lisboa, Agenda Cultural do Porto, Xceed, Casa da Música, plus best-effort Shotgun) alongside cleanly abstracted keyed connectors (Google Events via `SERPAPI_KEY`, Instagram via `APIFY_TOKEN`, X via `X_BEARER_TOKEN`) that gracefully report `skipped_no_key` when secrets are absent.
- **Why**: X, Instagram, and Google Events enforce login/anti-bot walls in CI. Pluggable connectors ensure v1 delivers rich live Porto & Lisbon data today while turning on walled-garden sources with zero code changes once secrets are added.

### ADR-003: Cross-Source Deduplication & Category Classification
- **Decision**: Deduplicate events across sources by normalized `(city, date-day, title-tokens)` key, preferring richer records (with image, venue, and description) and merging secondary source badges (`alsoOn`). Classify into 6 canonical beats using Schema.org `@type` + EN/PT keyword heuristics.
- **Why**: Concerts like Casa da Música or 8Marvila appear on both venue sites and aggregators; merging preserves completeness without cluttering the brief.
