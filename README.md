# cloudflare v1.1.1 — hosted static preview (gh-pages)

This branch is a static GitHub Pages preview of branch `fix/v1.1.1-range-bars` (PR #7, draft, unmerged). It is not production and not deployed to any Worker.

- `index.html`, `cloudflare.css`, `cloudflare.js`: copies of the branch page files. `cloudflare.js` differs only in three places, all preview-only: the API base is relative (`api/`), `/range?...` maps to static fixture files, and the weekly/monthly/yearly presets are pinned to the fixture window ending 2026-12-31 (so the preview keeps resolving after that date; the note under the picker shows the real range drawn).
- `api/`: fixture JSON. `snapshot` (weekly view), `range-2026-12-25-2026-12-31` (weekly), `range-2026-12-02-2026-12-31` (monthly), `range-2026-01-01-2026-12-31` (yearly), `history`, `guestbook`, `mcp`, `llms.txt`.
- Data: zone days, hours, hosts, status codes and countries are real values from the public production `/analytics/api/snapshot` at 07:45 UTC, 31 Dec 2026. D1, Workers and KV values are test values, marked "(fixture)". Custom ranges are not available in this static preview. The yearly preset serves a 90-day fixture window (2026-10-03 to 2026-12-31) so the chart groups into 3 monthly bars; zone days are real for December 2026 only; D1/Workers values are test values.

Synced with branch `fix/v1.1.1-range-bars` at commit d2d5620 (cloudflare.js 1 Jan 2027).

Site URL: https://unclehowell.github.io/cedwyn-cloudflare/
