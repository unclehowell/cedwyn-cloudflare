# Changelog

## v1.1.1 (31 Dec 2026)
Range bar charts use their own allowance again: per-bar allowance ticks and the amber/red colours at 80% and 95%
are drawn for weekly, monthly, yearly and custom ranges. Before this fix the range pass passed `lims` to the bar
renderer, which ignored it, so range bars were always plain blue with no allowance mark. Single-day bars and meters
are unchanged.

Edge cases settled and covered by `node --test` (`tests/vbars.test.mjs`, fixture `tests/fixtures/range-weekly.json`):
- a bar with no allowance (missing `lims` entry, or allowance 0) stays plain blue, has no tick, and its tooltip has no allowance;
- an allowance larger than the data expands the axis only when its tick is drawn (per-bar `lims`, or scalar `lim` with `showLim`); a scalar `lim` alone colours bars but keeps the axis data-sized;
- range tooltips show the rounded value and the rounded allowance in the same full number format with thousands separators (`12,345 / 100,000`); single-day tooltips carry no allowance, as before.

Version: the Cloudflare webapp is `1.1.1` everywhere (`VERSION`, footer, asset query strings, `worker/index.js` `VERSION`,
API JSON `version`, MCP `serverInfo`, `llms.txt`). The shared Worker `bfe-analytics` also serves the Analytics webapp (45 of 59),
which keeps its own version `1.2.0`; nothing under `/cloudflare/` reports the Analytics version. Deploying the backend
(Worker `bfe-analytics` from this release plus route `bucklerfamily.estate/cloudflare/api/*`) is part of the owner-approved
release bundle and has not been done yet.

WebMCP and MCP guardrails (no change to tool names or results):
- tools are locked to this webapp's database: every `/cloudflare/api/*` call and every `cloudflare_*` tool reaches only the
  `cedwyn-cloudflare` partition (`main`); the Analytics webapp's partition (`web`) is never reachable from here;
- a tool call takes arguments only from that tool's `inputSchema` (`additionalProperties: false`): unknown tools, unknown
  arguments (including any partition or database target), wrong types, missing required arguments and out-of-range `hours`
  are rejected before any data is read;
- the page registers only tools with the `cloudflare_` prefix, refuses any other tool name, and marks every tool except
  `cloudflare_guestbook_sign` as read-only, non-destructive and not open-world.

Hosted preview (draft, not production): the GitHub Pages copy is now built from the branch page files by
`node preview/build.mjs` (`preview/build.mjs` + `preview/make-fixtures.mjs`), with three documented shims only (relative API base,
`/range?...` to fixture files, presets pinned to the fixture window ending 2026-12-31). No hand-edited preview copy.
`tests/preview-build.test.mjs` fails the build if the preview JS differs from the branch JS by anything other than those
three shims; the anchor check is unit-tested directly.

Cloudflare Pages preview (2 Jan 2027, draft PR #7, non-production): the existing Pages project `cedwyn` (which serves
`/cloudflare/`, production branch `site`) holds a Direct Upload preview deployment rebuilt with the standard self-contained
BucklerFamily header, legal footer and day/night theme shell around the gauges/bars, with no new project and no change to
production deployment `0ce312f3-4035-4ef4-9b48-b9d61bfa1e24`. Preview URL:
https://3975ed3c.cedwyn-274.pages.dev/cloudflare/ (deployment `3975ed3c-2bde-4fdd-89f2-fbaae4895bed`, environment
`preview`, branch `fix/v1.1.1-range-bars`, commit `ad7409d7e8a30c0752f07c9e5547b3a99cec3845`). The shell comes from brand
guideline v0.1.0 (as of 2027-01-01): `preview/brand.css`, `preview/brand.js`, `preview/brand-mark.svg`, wired into the
preview by `preview/build.mjs`; the apex branch page still uses the shared `/_cedwyn` loader. Verified externally rendered
on 2 Jan 2027: `ghf-v2` header with `Cloudflare 43 of 59`, legal footer `ghf-lf`, light/dark toggle stored as `ghf-theme`,
26 SVG charts/icons, weekly range note, no horizontal overflow on desktop or at 390px. The preview JS loader now decodes
UTF-8 so text shows `·` correctly. Old previews `0ecca579-bee0-424f-9c32-9e844ef78c37` and
`3e241230-7ca4-4b6e-aa4b-f7d20f66a584` were deleted after verification and return 404. Rollback: delete that preview
deployment only; project, production deployment, domain, route and Worker stay untouched. Design flywheel (2 Jan 2027):
checked the central guideline version/as-of; Better Design and Superdesign Skill were considered for this round.

Repo notes: `agent.md` added with the agent SOP (one pending PR, same-PR changelog/readme/agent.md/rollback, preview as
review evidence only, owner-gated apex deploy and rollback, +0.0.1 re-release after merge); `README.md` points to it.
Owner correction (1 Jan 2027): watch MCP at `watch.bucklerfamily.estate/mcp` is the primary collaboration channel,
pair-by-pair with the paired Muse Cloudflare seat; GitHub issue/comments on the pending PR and hive are fallback. Do not
publish a Space. `WATCH_SEAT_TOKEN` stays private; if it is missing, use the GitHub fallback and state that it is
missing. The Cloudflare preview reuses the existing Pages project that serves `/cloudflare/` for a non-production
preview deployment (`pages.dev` only; rollback deletes that deployment only; no new project or account slot). If no
such project exists, state exact project evidence and wait for the owner decision; never delete another project's preview.

## v1.1.0 (27 Dec 2026)
Date picker at the top: Weekly (last 7 days), Monthly (last 30 days), Yearly (last 365 days) and Custom start/end.
Range charts and allowance meters use /cloudflare/api/range (1-366 days, cached 15 min); ranges over 62 days bucket
per month. The note under the picker states how many days Cloudflare analytics returned data for. Hourly, hosts,
top pages, status codes and countries stay latest 48 h / 24 h / yesterday and are labelled as such.

## v1.0.3 (2 Nov 2026)
Backend only: the shared Worker hands the Analytics webapp (45 of 59) its own database, so it can keep per-day traffic-class
totals for its class colours. This page and its data are unchanged.

## v1.0.2 (2 Nov 2026)
Backend only: the same Worker now also answers the new Analytics webapp (45 of 59) at /analytics/ from its own database.
The old analytics.bucklerfamily.estate address is removed. This page and its data are unchanged.

## v1.0.1 (2 Nov 2026)
The agent guest book in the footer is collapsed by default: one line, "Agent guest book (N)", opens on tap (a closed <details>, works without JS).

## v1.0.0 (2 Nov 2026)
First version as a standard webapp (43 of 59): graphs only, the shared header with the slot number, its own SQLite database,
WebMCP and MCP tools, and the agent guest book in the footer. Replaces analytics.bucklerfamily.estate, which now forwards here.
