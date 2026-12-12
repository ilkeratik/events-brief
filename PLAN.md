# Plan: Events Brief — Porto & Lisbon Daily Events Digest

## Goal & Why (Goal Ancestry)
- **User Outcome**: Create `ilkeratik/events-brief`, a daily editorial events/concerts/festivals app for Porto & Lisbon modeled on `morning-brief` (Editorial Brief + Fast Reels + Archive + Dark/Light + Bilingual EN/PT), powered by automated multi-source ingestion (open Portuguese sources + pluggable Shotgun/Google/Instagram/X connectors).
- **Non-Goals / Skipped**: No user accounts/auth backend, no paid database, no CAPTCHA/login-wall bypassing for X/Instagram/Google, no interactive map tile server in v1.
- **Constraints & Blast Radius**: Greenfield repo (`ilkeratik/events-brief`). Must build cleanly with `tsc -b && vite build`, pass Node built-in test runner (`node --test`), and run `npm run fetch:events` cleanly in CI without requiring paid API keys.

## Auto-Decided Defaults & Resolved Forks
- **Repo**: New GitHub repo `ilkeratik/events-brief`, React 19 + TypeScript + Vite 6 + Vercel + GitHub Actions cron (06:30 UTC daily).
- **UX**: Daily Events Edition + Upcoming Radar (Porto / Lisbon / Both switcher, Tonight / This Weekend / This Week / Festivals filters, 6 category beats, Save/Going, Fast Reels swipe mode, Archive Drawer, Source Health modal/strip).
- **Language**: Bilingual EN/PT toggle in header (persisted in `localStorage`).
- **Sources**: Open connectors (Viral Agenda Porto/Lisbon, Agenda Cultural de Lisboa RSS, Agenda Cultural do Porto, Xceed Porto/Lisbon, Casa da Música, best-effort Shotgun) + pluggable keyed connectors (Google Events via `SERPAPI_KEY`, Instagram via `APIFY_TOKEN`, X via `X_BEARER_TOKEN`) + manual CLI `scripts/add-event.mjs`.

## Slice DAG (Vertical Tracer Bullets)

### [ ] Slice 1: App Scaffold, Types, Bilingual i18n, and Editorial Design System
- **Depends on**: none
- **Owned Files**: `package.json`, `tsconfig.json`, `vite.config.ts`, `vercel.json`, `index.html`, `.gitignore`, `src/types/events.ts`, `src/i18n/translations.ts`, `src/utils/format.ts`, `src/hooks/useTheme.ts`, `src/hooks/useLocale.ts`, `src/hooks/useEventsBrief.ts`, `src/styles/index.css`
- **Seam & Contract**: Canonical `EventItem`, `EventEdition`, `ArchiveIndex`, `SourceStatus`, `CityFilter`, `TimeWindow`, `CategoryId`, and bilingual `t(locale, key)` dictionary.
- **Red → Green Check**: `npm install && npx tsc --noEmit`

### [ ] Slice 2: Multi-Source Connector Pipeline, Deduplication, CLI & Unit Tests
- **Depends on**: Slice 1
- **Owned Files**: `scripts/lib/normalize.mjs`, `scripts/connectors/viral-agenda.mjs`, `scripts/connectors/agenda-lx.mjs`, `scripts/connectors/agenda-porto.mjs`, `scripts/connectors/xceed.mjs`, `scripts/connectors/casa-da-musica.mjs`, `scripts/connectors/shotgun.mjs`, `scripts/connectors/google-events.mjs`, `scripts/connectors/instagram.mjs`, `scripts/connectors/x-twitter.mjs`, `scripts/fetch-events-brief.mjs`, `scripts/add-event.mjs`, `tests/pipeline.test.mjs`
- **Seam & Contract**: Every connector implements `fetchEvents({ editionDate }) => Promise<{ events: RawEvent[], status: SourceStatus }>`. Pipeline normalizes, classifies, deduplicates, preserves manual events, writes `public/data/issues/YYYY-MM-DD.json` and `public/data/index.json`.
- **Red → Green Check**: `node --test tests/pipeline.test.mjs && npm run fetch:events`

### [ ] Slice 3: Editorial Brief UI, Fast Reels, Filters, Source Health & Archive
- **Depends on**: Slice 1, Slice 2
- **Owned Files**: `src/main.tsx`, `src/App.tsx`, `src/components/Header.tsx`, `src/components/Masthead.tsx`, `src/components/FilterBar.tsx`, `src/components/FeaturedEvent.tsx`, `src/components/CategorySection.tsx`, `src/components/EventCard.tsx`, `src/components/ReelsView.tsx`, `src/components/ArchiveDrawer.tsx`, `src/components/SourcesModal.tsx`
- **Seam & Contract**: Full responsive Brief + Reels + Archive + Bilingual EN/PT + City/Time/Category/Search filtering + Save/Going persistence + keyboard shortcuts.
- **Red → Green Check**: `npm run build`

### [ ] Slice 4: GitHub Actions Automation, README, Live Verification & Vercel Deploy
- **Depends on**: Slice 2, Slice 3
- **Owned Files**: `.github/workflows/daily-events.yml`, `README.md`
- **Seam & Contract**: Daily cron fetches events and commits `public/data/`, `npm run build` and `node --test` pass, repo pushed to `ilkeratik/events-brief` and deployed to Vercel.
- **Red → Green Check**: `node --test tests/pipeline.test.mjs && npm run build && git status`

## Dead Ends (Do Not Retry)
- `agendalx.pt/wp-json/wp/v2/event` returns HTTP 403; use `https://www.agendalx.pt/feed/` (HTTP 200 RSS, 50 items).
- `smartboard-api.shotgun.live` returns HTTP 410; `shotgun.live` returns HTTP 429 on datacenter IPs (keep connector with polite fallback + `SHOTGUN_PROXY_URL` / `APIFY_TOKEN` support).
- `eventbrite.pt` (405), `ra.co` (403), `songkick.com` (406) block datacenter requests without proxy/API keys.

## Final Completion Gate
- [ ] All slice checks green (`node --test`, `tsc -b && vite build`)
- [ ] Live `npm run fetch:events` produces a real Porto & Lisbon edition in `public/data/`
- [ ] Pushed to `https://github.com/ilkeratik/events-brief` and deployed to Vercel
