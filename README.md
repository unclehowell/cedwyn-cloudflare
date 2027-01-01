# cloudflare v1.1.1 — hosted static preview (gh-pages)

Generated from branch `fix/v1.1.1-range-bars` (PR #7, draft, unmerged) by `node preview/build.mjs`. It is not production and not deployed to any Worker.

- `index.html`, `cloudflare.css`, `cloudflare.js`: copies of the branch page files. `cloudflare.js` differs only in the three shims in `preview/build.mjs`: relative API base, `/range?...` mapped to fixture files, and the weekly/monthly/yearly presets pinned to the fixture window ending 2026-12-31.
- `api/`: fixtures written by `preview/make-fixtures.mjs`: snapshot, range fixtures for the three presets, history, guestbook, mcp, llms.txt, index.
- Data: all values are test values for layout checks, marked "(fixture)"; they are not production data. Custom ranges and live WebMCP tool calls need the deployed Worker and are not available in this static preview. The yearly preset serves a 90-day fixture window (2026-10-03 to 2026-12-31) so the chart groups into 3 monthly bars.

Site URL: https://unclehowell.github.io/cedwyn-cloudflare/
