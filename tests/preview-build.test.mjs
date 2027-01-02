// Tests for the hosted preview build (preview/build.mjs). Run: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildPreview, stripShims, once, PREVIEW_RANGES } from '../preview/build.mjs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

function withPreview(fn) {
  const out = mkdtempSync(join(tmpdir(), 'cf-preview-'));
  try {
    buildPreview(out);
    return fn(out);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
}

test('preview cloudflare.js equals the branch file except the documented shims', () => {
  withPreview((out) => {
    const built = readFileSync(join(out, 'cloudflare.js'), 'utf8');
    assert.equal(stripShims(built), read('cloudflare.js'), 'no divergence beyond the three shims');
    assert.match(built, /location\.pathname\.replace/, 'relative API base');
    assert.match(built, /Date\.UTC\(2026,11,31\)/, 'presets pinned to the fixture window');
    assert.doesNotMatch(built, /location\.origin/, 'no absolute origin in preview JS');
  });
});

test('preview page, css and fixtures build cleanly and match the version', () => {
  const version = read('VERSION').trim();
  withPreview((out) => {
    const html = readFileSync(join(out, 'index.html'), 'utf8');
    assert.match(html, /HOSTED PREVIEW/);
    assert.ok(html.includes('v<span id="cf-ver">' + version + '</span>'), 'footer shows version ' + version);
    assert.doesNotMatch(html, /\/cloudflare\/api/);
    assert.doesNotMatch(html, /_cedwyn/);
    assert.equal(readFileSync(join(out, 'cloudflare.css'), 'utf8'), read('cloudflare.css'));
    assert.match(html, /class="ghf-v2 ghf-ui"/, 'BucklerFamily header present');
    assert.match(html, /class="ghf-lf ghf-ui"/, 'BucklerFamily legal footer present');
    assert.match(html, /<b>Cloudflare<\/b><small>43 of 59<\/small>/, 'webapp counter in header');
    assert.match(html, /href="brand.css"/, 'brand tokens/css linked');
    assert.match(html, /src="brand.js"/, 'theme/drawer script linked');
    assert.match(html, /ghf-theme/, 'day/night theme script present');
    assert.equal(readFileSync(join(out, 'brand.css'), 'utf8'), read('preview/brand.css'));
    assert.equal(readFileSync(join(out, 'brand.js'), 'utf8'), read('preview/brand.js'));
    assert.equal(readFileSync(join(out, 'brand-mark.svg'), 'utf8'), read('preview/brand-mark.svg'));
    for (const r of PREVIEW_RANGES) {
      const [wantStart, wantEnd] = r.split('..');
      const f = JSON.parse(readFileSync(join(out, 'api', 'range-' + r.replace('..', '-')), 'utf8'));
      assert.ok(f.start >= wantStart, r + ' fixture within the requested window');
      assert.equal(f.end, wantEnd);
      assert.equal(f.dates[f.dates.length - 1], wantEnd);
    }
    const snap = JSON.parse(readFileSync(join(out, 'api', 'snapshot'), 'utf8'));
    assert.equal(snap.version, version);
  });
});

test('anchor check accepts one match and throws on zero or several', () => {
  assert.equal(once('aXb', 'X', 'x'), 'X');
  assert.throws(() => once('ab', 'X', 'x'), /anchor for x occurs 0 times/);
  assert.throws(() => once('aXbXc', 'X', 'x'), /anchor for x occurs 2 times/);
});
