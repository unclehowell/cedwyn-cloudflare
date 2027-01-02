# Agent rules for cedwyn-cloudflare (Cloudflare, webapp 43 of 59)

Rigid SOP. An agent may bypass a rule only on the owner's express instruction.
Read this file before any change to this repo.

## Clock-in and reporting
- Open every report with `seen - Freebuff-cloudflare accept` or `incapable` plus the reason and a named onward pass.
- State facts as seen. Never guess. Suspected is not alleged.
- Report: draft PR number, branch, version, preview link or exact blocker, blockers, questions, work for Muse.
- Do not repeat a prompt the owner or Muse already answered.

## One PR at a time
- Work through one PR only. Update the pending PR; do not open a parallel PR.
- Do not redeploy or rebuild the preview while a PR is pending, except to keep the PR's own preview equal to its build.
- No draft merge, deploy, route change, email or payment without owner approval.

## Same PR: code, notes, preview, rollback
Every change goes in the same PR with all of these:
- the code change and its tests (`node --test` passes on the branch tree);
- `CHANGELOG.md` entry, `APP-README.md`, and this `agent.md` when a rule or scope changes;
- preview: `node preview/build.mjs` must still produce `cloudflare.js` equal to the branch file except the
  three documented shims in `preview/build.mjs`; `tests/preview-build.test.mjs` enforces this;
- rollback steps in the PR body (see Rollback below).

## Preview and deploy
- The GitHub Pages mirror (https://unclehowell.github.io/cedwyn-cloudflare/) is review evidence only,
  built from test fixtures; it is not production.
- The Cloudflare preview uses the existing Cloudflare Pages project that already serves `/cloudflare/`
  (`cedwyn`, production branch `site`) for a non-production Direct Upload preview deployment of the pending PR.
  Do not create a new Worker/Pages project or free account slots. The preview lives on `*.pages.dev` only, with no
  route, no custom domain and no production bindings changed. Production deployment `0ce312f3-4035-4ef4-9b48-b9d61bfa1e24`
  (canonical production, built 2 Jan 2027) stays untouched.
- Never show a webapp without the proper `bucklerfamily.estate` header, legal footer and day/night theme. Visual desktop
  and mobile check is required before a preview URL is relayed.
- Current PR #7 preview (verified externally rendered, 2 Jan 2027):
  https://3975ed3c.cedwyn-274.pages.dev/cloudflare/ — deployment `3975ed3c-2bde-4fdd-89f2-fbaae4895bed`,
  branch `fix/v1.1.1-range-bars`, commit `ad7409d7e8a30c0752f07c9e5547b3a99cec3845`, environment `preview`.
  It renders v1.1.1 with the self-contained BucklerFamily header, legal footer and day/night theme shell (brand
  guideline v0.1.0, as of 2027-01-01) around the range bars and the weekly/monthly/yearly static fixtures; all data is a
  test fixture. Old previews `0ecca579-bee0-424f-9c32-9e844ef78c37` and `3e241230-7ca4-4b6e-aa4b-f7d20f66a584` are
  deleted.
- Design standardisation (2 Jan 2027): check the central brand guideline (`unclehowell/cedwyn-brand`, `GUIDELINE.md`
  v0.1.0, as of 2027-01-01) before changing any webapp. Daily flywheel: Better Design and Superdesign Skill were considered
  for this round; glass/liquid-glass remains queued.
- If no existing Pages project serves `/cloudflare/`, state the exact project evidence and wait for the owner decision.
  Never delete another project's preview.
- The Cloudflare preview goes to the owner before deploy. The apex deploy is owner-gated.
- One owner bundle, presented through the collaboration channel: deploy Worker `bfe-analytics`, add route
  `bucklerfamily.estate/cloudflare/api/*`, publish the page, verify on the apex and on the mirror.
- No URL is reported as live until it is live and rendered on the apex and the mirror. A preview URL is relayed only
  after external rendered verification on its pages.dev host; it is not live production.
- The mirror preview may meet gate 1 for review while the apex is blocked; it does not replace the apex gate.

## Release and merge
- After merge, re-release with a semver patch bump of +0.0.1. The staged version is `1.1.1`; do not add another
  bump unless the scope changes.
- Auto-merge only after 4 hours idle with no activity. Any activity resets the 4-hour wait.
- Never merge, push to main or deploy without owner approval, even when the idle wait has passed.

## Rollback (kept in this PR)
- Backend: delete the Worker route `bucklerfamily.estate/cloudflare/api/*` from the zone's Worker routes, and/or
  roll Worker `bfe-analytics` back to the previous deployed version (v1.0.3) in its Deployments list.
- Page: revert the page publish / remove the `cloudflare` entry from themes.json and sections.lock on main (one
  revert), then rebuild.
- Preview: the gh-pages branch holds only the static review copy; nothing in production reads it, so it needs no
  rollback. To withdraw it, revert the `gh-pages` branch to its previous commit.
- Cloudflare preview: delete the preview deployment only, from existing project `cedwyn` (Cloudflare dashboard
  Workers & Pages → cedwyn → Deployments → delete deployment `3975ed3c-2bde-4fdd-89f2-fbaae4895bed`, or API
  `DELETE /accounts/{account_id}/pages/projects/cedwyn/deployments/3975ed3c-2bde-4fdd-89f2-fbaae4895bed`). This removes
  the preview only; the project, production deployment `0ce312f3-4035-4ef4-9b48-b9d61bfa1e24`, domain, route and
  Worker are untouched.
- After rollback, report to Muse with the exact state seen on the apex and the mirror.

## Collaboration channel
- Primary: watch MCP at `watch.bucklerfamily.estate/mcp`, pair-by-pair with the paired Muse Cloudflare seat. Send
  clock-in, questions, decisions, progress and preview links there. Do not publish a Space for this.
- Fallback: GitHub issue/comments on the pending PR and hive.
- `WATCH_SEAT_TOKEN` arrives privately via hive/FAO. Never put it in a file, a command, a public comment or a reply.
  If it is not available, use the GitHub fallback on the pending PR and state that the token is missing.
- Do not assume a Muse Chats API endpoint or tool list. If the owner later publishes one and asks for adoption,
  record that instruction first.

## Existing rules
- Graphs only on the page: gauges and bars, text in headings and hover tooltips.
- Catalogue evidence only Parcel A/B/A1/C plus root-title links; everything else is Kissed Frogs quarantine.
- Never publish Proton Mail material. Aggregates only; no IPs, account, zone or database ids.
- Repo README forbids adding tokens or a Wrangler workflow. Never put a key in a file, a command or a reply.
- The Analytics webapp (45 of 59) keeps its own version `1.2.0` and its own MCP tool list; this repo locks only
  the Cloudflare side (`cedwyn-cloudflare` partition, `main`).
