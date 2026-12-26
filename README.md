# Events Brief — Porto & Lisbon

An editorial daily digest of concerts, electronic nights, festivals, theatre, exhibitions, markets, and cultural events in **Porto & Lisbon** — built with **React + TypeScript + Vite**, featuring a **Fast Reels** swipe view, **bilingual EN/PT toggle**, persistent daily archive, and a pluggable multi-source ingestion pipeline.

Inspired by [`morning-brief`](https://github.com/ilkeratik/morning-brief).

## Features

- **Editorial Brief + Fast Reels**: Newspaper-inspired warm paper layout alongside a full-screen keyboard/touch swipeable Reels deck (`All`, `Top Picks`, `Tonight & Weekend`, `Saved`).
- **Porto & Lisbon Radar**: Filter by city (`Porto & Lisbon`, `Porto`, `Lisbon`), time window (`All Upcoming`, `Tonight`, `This Weekend`, `Next 7 Days`, `Festivals & Ahead`), 6 cultural beats (`Concerts`, `Electronic & Club`, `Festivals`, `Arts`, `Markets`, `Talks`), and instant search.
- **Bilingual EN / PT**: One-click language switcher in the header (or press `L`) while preserving original event titles and descriptions.
- **Multi-Source Ingestion & Deduplication**: Zero-dependency Node 22 ESM pipeline merging overlapping listings across venues and aggregators with secondary source attribution (`Also on …`) and a transparent **Sources** health panel.

## Sources & Connectors

### Open Public Sources (Active out of the box)
| Source | Cities | Method |
| :--- | :--- | :--- |
| **Viral Agenda** | Porto, Lisbon | Schema.org JSON-LD (`MusicEvent`, `Event`, `ExhibitionEvent`, etc.) |
| **Agenda Cultural de Lisboa (CML)** | Lisbon | Official Lisbon Municipality RSS feed |
| **Agenda Cultural do Porto (CMP)** | Porto | Official Porto Municipality Agenda |
| **Xceed** | Porto, Lisbon | Nightlife, clubs & festivals JSON-LD |
| **Casa da Música** | Porto | Flagship concert hall RSS feed |
| **Shotgun Live** | Porto, Lisbon | Public city pages (supports optional `SHOTGUN_PROXY_URL` when CI IPs hit HTTP 429) |

### Pluggable API Connectors (Auto-activate via GitHub Secrets / Env Vars)
| Source | Secret / Env Var | What It Adds |
| :--- | :--- | :--- |
| **Google Events** | `SERPAPI_KEY` | SerpAPI `google_events` results for Porto & Lisbon |
| **Instagram Venues & Promoters** | `APIFY_TOKEN` | Monitors curated handles (`@casadamusica`, `@luxfragil`, `@planobporto`, `@maushabitos`, `@musicboxlisboa`, `@primaverasound_porto`, `@nos_alive`, `@agendaculturallisboa`) |
| **X (Twitter)** | `X_BEARER_TOKEN` | X API v2 recent concert & festival announcements for Porto & Lisbon |

## Local Development

```bash
npm install
npm run test          # Run connector & deduplication unit tests
npm run fetch:events  # Fetch today's live Porto & Lisbon edition into public/data/
npm run dev           # Start Vite dev server
npm run build         # Type-check and build production bundle to dist/
```

### Manually Curate / Feature an Event

```bash
node scripts/add-event.mjs \
  --city porto \
  --category electronic \
  --title "Ben UFO at Gare Porto" \
  --venue "Gare Porto" \
  --start "2026-12-18T23:59:00Z" \
  --source "Instagram (@gareporto)" \
  --url "https://instagram.com/gareporto" \
  --featured
```

## Keyboard Shortcuts

- **Brief View**: `R` Reels · `A` Archive · `L` Switch EN/PT · `T` Dark/Light Theme · `/` Focus Search
- **Reels View**: `↓` / `J` / `Space` Next · `↑` / `K` Previous · `N` Next Beat · `S` Save · `O` / `Enter` Open Tickets · `Esc` Return to Brief

---

Built by [İlker Atik](https://ilkeratik.com).
