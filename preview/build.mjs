// Hosted preview build for branch fix/v1.1.1-range-bars (PR #7, draft, unmerged).
// Run: node preview/build.mjs [outDir]   (default: _preview)
// The GitHub Pages preview is generated from the branch page files plus preview/fixtures.
// The only changes made to the page files are the three PREVIEW_SHIMS below; everything else is a byte copy.
// tests/preview-build.test.mjs checks that the built cloudflare.js equals the branch file once the shims are removed.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PREVIEW_END = '2026-12-31';   // fixtures end on this date, so the presets are pinned to it
export const PREVIEW_RANGES = ['2026-12-25..2026-12-31', '2026-12-02..2026-12-31', '2026-01-01..2026-12-31'];

// [branch text, preview text] – each anchor must occur exactly once in cloudflare.js
export const PREVIEW_SHIMS = [
  ['var BASE=location.origin+"/cloudflare/api",W=360,NS="http://www.w3.org/2000/svg";',
   'var BASE=location.pathname.replace(/\\/[^\\/]*$/,"/")+"api",W=360,NS="http://www.w3.org/2000/svg";'],
  ['function get(p){return fetch(BASE+p,{cache:"no-store"}).then(function(r){return r.json();});}',
   'function get(p){if(p.indexOf("/range?")===0){var q=new URLSearchParams(p.slice(p.indexOf("?")+1)),s=q.get("start"),e=q.get("end");if(["2026-12-25..2026-12-31","2026-12-02..2026-12-31","2026-01-01..2026-12-31"].indexOf(s+".."+e)<0)return Promise.resolve({error:"custom ranges need the live API; this static preview has weekly, monthly and yearly fixtures only"});p="/range-"+s+"-"+e;}return fetch(BASE+p,{cache:"no-store"}).then(function(r){return r.json();});}'],
  ['var end=new Date(),days=name==="yearly"?365:name==="monthly"?30:7;',
   'var end=new Date(Date.UTC(2026,11,31)),days=name==="yearly"?365:name==="monthly"?30:7;'],
];

const BANNER = '<div id="lp-banner" style="background:#7a1f1f;color:#fff;font:600 13px/1.4 system-ui,sans-serif;padding:8px 12px;text-align:center">HOSTED PREVIEW · branch fix/v1.1.1-range-bars (PR #7, draft, unmerged) · static GitHub Pages copy built by preview/build.mjs · data is a fixture: zone values from the production analytics snapshot, D1/Workers/KV are test values · not production</div>';

function once(text, anchor, label) {
  const n = text.split(anchor).length - 1;
  if (n !== 1) throw new Error('preview build: anchor for ' + label + ' occurs ' + n + ' times in branch file (expected 1)');
  return anchor;
}

export function buildPreview(outDir) {
  const version = readFileSync(join(root, 'VERSION'), 'utf8').trim();
  const js = readFileSync(join(root, 'cloudflare.js'), 'utf8');
  let html = readFileSync(join(root, 'index.html'), 'utf8');
  const css = readFileSync(join(root, 'cloudflare.css'), 'utf8');

  // cloudflare.js: the three documented shims, nothing else
  let pjs = js;
  for (const [from, to] of PREVIEW_SHIMS) {
    once(pjs, from, 'cloudflare.js shim');
    pjs = pjs.replace(from, to);
  }
  if (pjs.includes('location.origin') || pjs.includes('"/cloudflare/api')) throw new Error('preview build: absolute API path left in preview cloudflare.js');

  // index.html: relative API links, no site-build scripts, preview banner
  for (const s of ['<script src="/_cedwyn/parcel-modal.js?v=0.1.0" defer></script>', '<script src="/_cedwyn/ghf/ghf-boot.js?v=2.1.19"></script>']) {
    html = html.replace(once(html, s, 'index.html shared script'), '');
  }
  const meta = html.match(/<meta name="ai-agents" content="[^"]*">/);
  if (!meta) throw new Error('preview build: ai-agents meta not found in index.html');
  html = html.replace(meta[0], '<meta name="ai-agents" content="Hosted preview fixture: api/snapshot">');
  if (!html.includes('/cloudflare/api/')) throw new Error('preview build: no /cloudflare/api/ links found in index.html');
  html = html.split('/cloudflare/api/').join('api/');
  html = html.replace(once(html, '<body class="cfw">', 'index.html body'), '<body class="cfw">' + BANNER);
  if (html.includes('/cloudflare/api') || html.includes('/_cedwyn/')) throw new Error('preview build: absolute site path left in preview index.html');
  if (!html.includes('v<span id="cf-ver">' + version + '</span>')) throw new Error('preview build: footer version is not ' + version);

  mkdirSync(join(outDir, 'api'), { recursive: true });
  writeFileSync(join(outDir, 'cloudflare.js'), pjs);
  writeFileSync(join(outDir, 'index.html'), html);
  writeFileSync(join(outDir, 'cloudflare.css'), css);
  cpSync(join(root, 'preview', 'fixtures'), join(outDir, 'api'), { recursive: true });
  for (const r of PREVIEW_RANGES) {
    const name = 'range-' + r.replace('..', '-');
    const f = JSON.parse(readFileSync(join(outDir, 'api', name), 'utf8'));
    const [wantStart, wantEnd] = r.split('..');
    if (f.end !== wantEnd || f.start < wantStart || f.dates[0] !== f.start || f.dates[f.dates.length - 1] !== f.end) {
      throw new Error('preview build: fixture ' + name + ' covers ' + f.start + '..' + f.end + ', not ' + r);
    }
  }
  const snap = JSON.parse(readFileSync(join(outDir, 'api', 'snapshot'), 'utf8'));
  if (snap.version !== version) throw new Error('preview build: snapshot fixture version ' + snap.version + ' is not ' + version);
  writeFileSync(join(outDir, 'README.md'), `# cloudflare v${version} — hosted static preview (gh-pages)

Generated from branch \`fix/v1.1.1-range-bars\` (PR #7, draft, unmerged) by \`node preview/build.mjs\`. It is not production and not deployed to any Worker.

- \`index.html\`, \`cloudflare.css\`, \`cloudflare.js\`: copies of the branch page files. \`cloudflare.js\` differs only in the three shims in \`preview/build.mjs\`: relative API base, \`/range?...\` mapped to fixture files, and the weekly/monthly/yearly presets pinned to the fixture window ending ${PREVIEW_END}.
- \`api/\`: fixtures from \`preview/fixtures\`: snapshot, range fixtures for the three presets, history, guestbook, mcp, llms.txt, index.
- Data: zone days, hours, hosts, status codes and countries are real values from the public production \`/analytics/api/snapshot\` at 07:45 UTC, 31 Dec 2026. D1, Workers and KV values are test values, marked "(fixture)". Custom ranges and live WebMCP tool calls need the deployed Worker and are not available in this static preview. The yearly preset serves a 90-day fixture window (2026-10-03 to 2026-12-31) so the chart groups into 3 monthly bars.

Site URL: https://unclehowell.github.io/cedwyn-cloudflare/
`);
  return { version, files: ['index.html', 'cloudflare.css', 'cloudflare.js', 'README.md', 'api/*'] };
}

// remove the shims from a built cloudflare.js (used by the test to prove no other difference)
export function stripShims(built) {
  let s = built;
  for (const [from, to] of PREVIEW_SHIMS) s = s.replace(to, from);
  return s;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = join(root, process.argv[2] || '_preview');
  const r = buildPreview(out);
  console.log('preview build v' + r.version + ' -> ' + out);
}
