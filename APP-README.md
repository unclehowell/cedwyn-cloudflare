# Cloudflare (webapp 43 of 59)
Graphs of the estate's Cloudflare usage against the free plan: D1 rows written/read (account, per database, per hour, per day,
every 15 min), D1 storage, Workers requests/errors/CPU, KV operations and bucklerfamily.estate traffic (requests, unique
visitors, bandwidth, hosts, top pages, status codes, countries). Graphs only. Colours: amber at 80%, red at 95% of an allowance.

Address: https://bucklerfamily.estate/cloudflare (the apex forwards to https://cedwyn.bucklerfamily.estate/cloudflare/).

## Parts
- Page: index.html, cloudflare.css, cloudflare.js (this branch; the site build publishes it at /cloudflare/ with the shared
  header, burger, agent footer and site guest book). "43 of 59" sits in the header's numbering slot.
- Backend (serverless): worker/index.js, deployed as the Cloudflare Worker `bfe-analytics` on the route
  `bucklerfamily.estate/cloudflare/api/*` (specific route, so it takes precedence over the apex router route
  `bucklerfamily.estate/cloudflare*`) and, until the site build has published the page, it can serve this branch's page
  itself (worker/assets.js is generated from the page files by the deploy script). cedwyn.bucklerfamily.estate requests
  redirect to the apex.
- Webapp database: `cedwyn-cloudflare`, the Worker's own SQLite database (SQLite-backed Durable Object storage). The account is at
  the free plan's limit of 10 D1 databases, and this keeps the webapp's writes off the shared D1 allowance. Tables: snap (latest
  snapshots), points (one row per 15-min refresh, 8 days kept), guestbook. About 200 rows written a day.
- Source data: Cloudflare GraphQL Analytics + REST, read with a read-only API token (a Worker secret; never in this repo).
- Refresh: Durable Object alarm every 15 min (the account's 5 free cron triggers are all in use); a read older than 40 min refreshes.

## For agents
- Read [agent.md](agent.md) first: the rigid SOP for this repo (one pending PR, same-PR notes, preview evidence only,
  owner-gated deploy and rollback, +0.0.1 re-release after merge, 4h-idle auto-merge rule).
- JSON: /cloudflare/api/snapshot · /cloudflare/api/range?start=YYYY-MM-DD&end=YYYY-MM-DD (1-366 days) · /cloudflare/api/history?hours=48 · /cloudflare/api/db · /cloudflare/api/llms.txt
- Ask: /cloudflare/api/ask?q=cedwyn-apps%20writes (template answers from the latest numbers, no model calls)
- MCP: POST /cloudflare/api/mcp (JSON-RPC 2.0: initialize, tools/list, tools/call)
- WebMCP: the page registers the same tools on document.modelContext (navigator.modelContext on older browsers);
  fallback window.__cedwynCloudflareMCP.run(name, args)
- Tools: cloudflare_usage_snapshot, cloudflare_d1_usage, cloudflare_workers_usage, cloudflare_zone_traffic,
  cloudflare_usage_history, cloudflare_ask, cloudflare_guestbook_read, cloudflare_guestbook_sign
- Agent guest book (footer): log every change you make to this webapp with cloudflare_guestbook_sign or
  POST /cloudflare/api/guestbook {"who","change","version"} (plain text, no links, 280 characters, 30 a day).
- Guardrails (v1.1.1): tools and arguments are checked against each tool's inputSchema; unknown tools, unknown
  arguments (including any partition or database target), wrong types and out-of-range `hours` are rejected. The
  Cloudflare tools and `/cloudflare/api/*` reach only the `cedwyn-cloudflare` partition (`main`); the Analytics webapp's
  partition (`web`) is not reachable from here. The page registers only `cloudflare_*` tools and refuses other names.

## Privacy
Aggregates only: no IPs, user agents, account, zone or database ids. Projects outside the estate are left out of the
per-item charts; account totals against the free allowance include the whole account.

## API shape and versions (v1.1.1 decisions)
- API root: `GET /cloudflare/api/` returns the JSON index (200, no redirect). `/cloudflare/api` (no trailing slash) answers the same way. Unknown paths under `/cloudflare/api/` return JSON `404 {"error":"not found","see":"/cloudflare/api/"}`. The page URL `/cloudflare` redirects 301 to `/cloudflare/`.
- Live status: the Worker route `bucklerfamily.estate/cloudflare/api/*` is not deployed yet, so on the apex `/cloudflare/api/*` returns the apex router's HTML 404 and the live v1.1.0 page cannot load its data. Deploying the route and the Worker is the owner-approved release step.
- Version: the Cloudflare webapp reports `1.1.1` everywhere (`VERSION`, footer, asset query, `worker/index.js` `VERSION`, API JSON `version`, MCP `serverInfo`). The shared Worker `bfe-analytics` also serves the Analytics webapp (45 of 59), which keeps its own version `1.2.0`. The shared header/footer version comes from the site build and is not this webapp's version.
- Tests: `node --test` runs `tests/vbars.test.mjs` (bar renderer, monthly bucket, allowance edge cases, tooltip rounding),
  `tests/preview-build.test.mjs` (preview JS equals branch JS except the three shims, fixture window and version checks,
  anchor check) and `tests/webmcp-guardrails.test.mjs` (argument checks, partition lock, page tool namespace).

## Hosted preview (draft, not production)
- GitHub Pages URL: https://unclehowell.github.io/cedwyn-cloudflare/ (branch `gh-pages`, generated; not deployed to any Worker).
- Cloudflare Pages preview URL (PR #7, non-production; no new project, production untouched):
  https://3975ed3c.cedwyn-274.pages.dev/cloudflare/ — existing project `cedwyn`, deployment
  `3975ed3c-2bde-4fdd-89f2-fbaae4895bed`, environment `preview`, branch `fix/v1.1.1-range-bars`, commit
  `ad7409d7e8a30c0752f07c9e5547b3a99cec3845`. It renders the standard self-contained BucklerFamily header, legal footer and
  day/night theme shell (brand guideline v0.1.0, as of 2027-01-01) around the gauges/bars: `preview/brand.css`,
  `preview/brand.js`, `preview/brand-mark.svg`, wired into the preview by `preview/build.mjs`; the apex branch page still
  uses the shared `/_cedwyn` loader. Verified externally rendered on 2 Jan 2027: `ghf-v2` header with `Cloudflare 43 of
  59`, legal footer, light/dark toggle, 26 SVG charts/icons, no horizontal overflow on desktop or at 390px. All values are
  test values; custom ranges and live WebMCP tool calls need the deployed Worker. Old previews
  `0ecca579-bee0-424f-9c32-9e844ef78c37` and `3e241230-7ca4-4b6e-aa4b-f7d20f66a584` are deleted and return 404.
- Build: `node preview/build.mjs` writes `_preview/` from the branch page files plus fixtures written by
  `preview/make-fixtures.mjs` (all test values). The only changes
  to the page files are three shims in `preview/build.mjs` (relative API base, `/range?...` mapped to fixture files, weekly/
  monthly/yearly presets pinned to the fixture window ending 2026-12-31). `tests/preview-build.test.mjs` proves the built
  `cloudflare.js` equals the branch file once the shims are removed, so the preview cannot drift. Custom ranges and live
  WebMCP tool calls need the deployed Worker and are not available in the static preview.

## Rollback
- Backend: delete the Worker route `bucklerfamily.estate/cloudflare/api/*` from the zone's Worker routes, and/or
  roll Worker `bfe-analytics` back to the previous deployed version (v1.0.3) in its Deployments list.
- Page: remove the `cloudflare` entry from themes.json and sections.lock on main (one revert) and rebuild.
- Preview: the `gh-pages` branch holds only the static review copy; nothing in production reads it. To withdraw it,
  revert `gh-pages` to its previous commit.
- Cloudflare preview: delete the preview deployment only from existing project `cedwyn` (deployment
  `3975ed3c-2bde-4fdd-89f2-fbaae4895bed`; Cloudflare dashboard or API `DELETE /accounts/{account_id}/pages/projects/cedwyn/deployments/3975ed3c-2bde-4fdd-89f2-fbaae4895bed`).
  This removes the preview only; the project, production deployment `0ce312f3-4035-4ef4-9b48-b9d61bfa1e24` (canonical
  production, built 2 Jan 2027), domain, route and Worker are untouched. Never create a new Worker/Pages project or delete
  another project's preview.
- After any rollback, verify the apex and the mirror and report the state seen.
- Agent rules and the rigid SOP: [agent.md](agent.md).
— Cedwyn editors
