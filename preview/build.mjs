// Hosted preview build for branch fix/v1.1.1-range-bars (PR #7, draft, unmerged).
// Run: node preview/build.mjs [outDir]   (default: _preview)
// The GitHub Pages preview is generated from the branch page files plus the fixtures from preview/make-fixtures.mjs.
// The only changes made to the page files are the three PREVIEW_SHIMS below; everything else is a byte copy.
// tests/preview-build.test.mjs checks that the built cloudflare.js equals the branch file once the shims are removed.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writeFixtures } from './make-fixtures.mjs';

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

const BANNER = '<div id="lp-banner" class="cfw-preview-banner" role="note">HOSTED PREVIEW · branch fix/v1.1.1-range-bars (PR #7, draft, unmerged) · static fixture build by preview/build.mjs · all data is a test fixture, not production</div>';

const EARLY_THEME = '<script>(function(){try{var v=localStorage.getItem("ghf-theme")||localStorage.getItem("cedwyn-brand-theme");var t=(v==="day"||v==="light")?"light":(v==="night"||v==="dark")?"dark":null;if(!t)t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="dark";}})();</script>';

const BRAND_HEADER = `<a class="skip" href="#main">Skip to content</a>
<header class="ghf-v2 ghf-ui" data-no-translate translate="no">
  <div class="ghf-v2-top">
    <a class="ghf-v2-brand" href="https://bucklerfamily.estate/" aria-label="Cedwyn Estate home">
      <img src="brand-mark.svg" alt="" width="24" height="24">
      <span class="ghf-v2-word"><b>Cedwyn Estate</b><small>Great House Farm · Llandough</small></span>
    </a>
    <div class="ghf-v2-top-actions">
      <button class="ghf-v2-btn theme-btn" id="themeBtn" type="button" aria-label="Switch between day and night theme" title="Day / Night">
        <svg class="icon-sun" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"></circle><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"></path></svg>
        <svg class="icon-moon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5z"></path></svg>
      </button>
      <a class="ghf-v2-btn ghf-v2-srch" href="https://bucklerfamily.estate/catalogue/" aria-label="Search the catalogue" title="Search the catalogue">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"></circle><path d="M15 15l5 5"></path></svg>
      </a>
      <button class="ghf-v2-btn ghf-v2-bgr" id="menuBtn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="drawer" title="Menu">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6.5h16M4 12h16M4 17.5h16"></path></svg>
      </button>
    </div>
  </div>

  <nav class="ghf-v2-loc" aria-label="Location">
    <div class="ghf-v2-locs">
      <a data-loc="wales" href="https://bucklerfamily.estate/wales/">
        <span class="ghf-loc-ic" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 36" width="20" height="12"><rect width="60" height="18" fill="#fff"></rect><rect y="18" width="60" height="18" fill="#00B140"></rect><path fill="#D30731" d="M13 24c2-1 4-3 5-6-2 0-4-1-5-3 3 1 5 1 7 0l3-6c1-2 3-3 5-2l-2 2c1 1 3 1 4 0l3 1-3 2c-1 3-1 5 1 7 3-2 6-5 9-9 0 4-2 7-4 10 3 0 6-1 9-3-1 3-4 5-8 6l3 3-3 1-2-3c-3 1-6 1-9 0l-2 4-3-1 2-4c-3-1-5-1-7 1-1 1-2 2-4 2l1-2z"></path></svg></span>
        <span>Wales</span>
      </a>
      <a data-loc="patagonia" href="https://bucklerfamily.estate/argentina/">
        <span class="ghf-loc-ic" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 36" width="20" height="12"><rect width="60" height="36" fill="#74ACDF"></rect><rect y="12" width="60" height="12" fill="#fff"></rect><g fill="#F6B40E"><circle cx="30" cy="18" r="3.6"></circle><path d="M30 12.2l.9 2.4h-1.8zM30 23.8l.9-2.4h-1.8zM24.2 18l2.4.9v-1.8zM35.8 18l-2.4.9v-1.8zM25.9 13.9l2.3 1.1-1.2 1.2zM34.1 22.1l-2.3-1.1 1.2-1.2zM34.1 13.9l-1.1 2.3-1.2-1.2zM25.9 22.1l1.1-2.3 1.2 1.2z"></path></g></svg></span>
        <span>Patagonia</span>
      </a>
      <a data-loc="online" href="https://bucklerfamily.estate/cyberspace/">
        <span class="ghf-loc-ic ghf-loc-online" aria-hidden="true">◎</span>
        <span>Online</span>
      </a>
    </div>
    <span class="ghf-v2-lang" aria-label="Language: English">EN</span>
  </nav>

  <nav class="ghf-v2-chain" aria-label="Webapp chain">
    <a class="ghf-v2-arr ghf-v2-prev" href="https://bucklerfamily.estate/tithe-h3/" aria-label="Previous webapp: Tithe H3" title="Previous webapp: Tithe H3"><span>‹</span></a>
    <div class="ghf-v2-name"><b>Cloudflare</b><small>43 of 59</small></div>
    <a class="ghf-v2-arr ghf-v2-next" href="https://bucklerfamily.estate/spill/" aria-label="Next webapp: Spill" title="Next webapp: Spill"><span>›</span></a>
    <button class="ghf-v2-btn" id="fsBtn" type="button" aria-label="Full screen" title="Full screen">
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"></path></svg>
    </button>
  </nav>

  <aside class="ghf-v2-drawer" id="drawer" aria-label="Menu" hidden>
    <div class="ghf-v2-dhead">
      <b>Cloudflare</b>
      <button class="ghf-v2-btn" id="drawerClose" type="button" aria-label="Close menu" title="Close menu">×</button>
    </div>
    <p class="ghf-v2-dlabel">On this page</p>
    <ul class="ghf-v2-dlist">
      <li><a href="#main">Usage graphs</a></li>
      <li><a href="#h-allow">Free allowance used</a></li>
      <li><a href="#cfw-foot">Version and agent guest book</a></li>
    </ul>
    <p class="ghf-v2-dlabel">Cloudflare</p>
    <ul class="ghf-v2-dlist">
      <li><a href="api/snapshot">JSON snapshot</a></li>
      <li><a href="api/llms.txt">llms.txt</a></li>
      <li><a href="https://bucklerfamily.estate/cloudflare/">Live address</a></li>
    </ul>
    <p class="ghf-v2-dlabel">Estate</p>
    <ul class="ghf-v2-dlist">
      <li><a href="https://bucklerfamily.estate/">bucklerfamily.estate</a></li>
      <li><a href="https://bucklerfamily.estate/catalogue/">Catalogue</a></li>
      <li><a href="https://github.com/unclehowell/cedwyn-brand">Brand guideline v0.1.0</a></li>
    </ul>
  </aside>
</header>`;

const BRAND_FOOTER = `<footer class="ghf-lf ghf-ui" data-ghf-legal-foot="1">
  <p><b>© Williams–Buckler Family Estate and Trust. All rights reserved. Licence terms apply.</b></p>
  <p>All Family intellectual-property rights and licensing authority are reserved to the Williams–Buckler Family Estate and Trust, acting through its trustees.</p>
  <p role="navigation" aria-label="Legal">
    <a href="https://bucklerfamily.estate/values/">Values and Standards</a>
    <a href="https://bucklerfamily.estate/licence/">Licence</a>
    <a href="https://bucklerfamily.estate/privacy/">Privacy</a>
    <a href="https://bucklerfamily.estate/cookies/">Cookies</a>
    <a href="https://bucklerfamily.estate/terms/">Terms</a>
    <a href="https://bucklerfamily.estate/settings/">Display settings</a>
    <a href="https://bucklerfamily.estate/accessibility/">Accessibility</a>
    <a href="https://bucklerfamily.estate/enquire/">Enquire</a>
  </p>
</footer>`;

export function once(text, anchor, label) {
  const n = text.split(anchor).length - 1;
  if (n !== 1) throw new Error('preview build: anchor for ' + label + ' occurs ' + n + ' times in branch file (expected 1)');
  return anchor;
}

export function buildPreview(outDir) {
  const version = readFileSync(join(root, 'VERSION'), 'utf8').trim();
  const js = readFileSync(join(root, 'cloudflare.js'), 'utf8');
  let html = readFileSync(join(root, 'index.html'), 'utf8');
  const css = readFileSync(join(root, 'cloudflare.css'), 'utf8');
  const brandCss = readFileSync(join(root, 'preview', 'brand.css'), 'utf8');
  const brandJs = readFileSync(join(root, 'preview', 'brand.js'), 'utf8');
  const brandMark = readFileSync(join(root, 'preview', 'brand-mark.svg'), 'utf8');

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

  // index.html: self-contained BucklerFamily header, legal footer, day/night theme and brand tokens
  html = html.replace(once(html, '<html lang="en" data-cw-noclip data-cw-nolevels>', 'index.html html tag'),
    '<html lang="en-GB" data-theme="dark" data-cw-noclip data-cw-nolevels>');
  html = html.replace(once(html, '<meta name="color-scheme" content="light">', 'index.html color-scheme'),
    '<meta name="color-scheme" content="light dark">');
  html = html.replace(once(html, '<meta name="theme-color" content="#1f3b57">', 'index.html theme-color'),
    '<meta name="theme-color" content="#0b0d12" id="themeColor">');
  html = html.replace(once(html, '<link rel="stylesheet" href="cloudflare.css?v=1.1.1">', 'index.html stylesheet'),
    '<link rel="icon" type="image/svg+xml" href="brand-mark.svg">' + EARLY_THEME +
    '<link rel="stylesheet" href="cloudflare.css?v=1.1.1"><link rel="stylesheet" href="brand.css">');
  html = html.replace(once(html, '<body class="cfw">', 'index.html body'), '<body class="cfw">' + BRAND_HEADER);
  html = html.replace(once(html, '<main class="cfw-w" data-scope="online">', 'index.html main'),
    '<main class="cfw-w" id="main" data-scope="online">' + BANNER);
  html = html.replace(once(html, '</main>\n<script src="cloudflare.js?v=1.1.1" defer></script>', 'index.html closing'),
    '</main>\n' + BRAND_FOOTER + '\n<script src="brand.js" defer></script>\n<script src="cloudflare.js?v=1.1.1" defer></script>');

  if (html.includes('/cloudflare/api') || html.includes('/_cedwyn/')) throw new Error('preview build: absolute site path left in preview index.html');
  if (!html.includes('v<span id="cf-ver">' + version + '</span>')) throw new Error('preview build: footer version is not ' + version);
  if (!html.includes('class="ghf-v2 ghf-ui"') || !html.includes('class="ghf-lf ghf-ui"')) throw new Error('preview build: BucklerFamily header/footer missing');
  if (!html.includes('href="brand.css"') || !html.includes('src="brand.js"') || !html.includes('ghf-theme')) throw new Error('preview build: theme/brand assets missing');

  mkdirSync(join(outDir, 'api'), { recursive: true });
  writeFileSync(join(outDir, 'cloudflare.js'), pjs);
  writeFileSync(join(outDir, 'index.html'), html);
  writeFileSync(join(outDir, 'cloudflare.css'), css);
  writeFileSync(join(outDir, 'brand.css'), brandCss);
  writeFileSync(join(outDir, 'brand.js'), brandJs);
  writeFileSync(join(outDir, 'brand-mark.svg'), brandMark);
  writeFixtures(join(outDir, 'api'));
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

- \`index.html\`, \`cloudflare.css\`, \`cloudflare.js\`: copies of the branch page files. \`cloudflare.js\` differs only in the three shims in \`preview/build.mjs\`: relative API base, \`/range?...\` mapped to fixture files, and the weekly/monthly/yearly presets pinned to the fixture window ending ${PREVIEW_END}. \`index.html\` adds the self-contained BucklerFamily header, legal footer and day/night theme shell (brand guideline v0.1.0, as of 2027-01-01).
- \`brand.css\`, \`brand.js\`, \`brand-mark.svg\`: self-contained brand shell assets copied from the Cedwyn Estate reference chrome so the preview renders with the proper header/footer/theme without the apex \`/_cedwyn\` loader. The branch page on the apex still uses the shared loader.
- \`api/\`: fixtures written by \`preview/make-fixtures.mjs\`: snapshot, range fixtures for the three presets, history, guestbook, mcp, llms.txt, index.
- Data: all values are test values for layout checks, marked "(fixture)"; they are not production data. Custom ranges and live WebMCP tool calls need the deployed Worker and are not available in this static preview. The yearly preset serves a 90-day fixture window (2026-10-03 to 2026-12-31) so the chart groups into 3 monthly bars.

Site URL: https://unclehowell.github.io/cedwyn-cloudflare/
`);
  return { version, files: ['index.html', 'cloudflare.css', 'cloudflare.js', 'brand.css', 'brand.js', 'brand-mark.svg', 'README.md', 'api/*'] };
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
