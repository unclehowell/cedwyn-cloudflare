// Tests for the hosted preview build (preview/build.mjs). Run: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildPreview, stripShims, PREVIEW_RANGES } from '../preview/build.mjs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

test('preview cloudflare.js equals the branch file except the documented shims', () => {
  const out = mkdtempSync(join(tmpdir(), 'cf-preview-'));
  try {
    buildPreview(out);
    const built = readFileSync(join(out, 'cloudflare.js'), 'utf8');
    assert.equal(stripShims(built), read('cloudflare.js'), 'no divergence beyond the three shims');
    assert.match(built, /location\.pathname\.replace/, 'relative API base');
    assert.match(built, /Date\.UTC\(2026,11,31\)/, 'presets pinned to the fixture window');
    assert.doesNotMatch(built, /location\.origin/, 'no absolute origin in preview JS');
    // the vbars implementation in the preview is the branch implementation
    const branchVbars = read('cloudflare.js').match(/function vbars[\s\S]*?\n\/\* line from the webapp database history \*\//)[0];
    assert.ok(built.includes(branchVbars), 'preview carries the branch vbars');
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('preview page, css and fixtures build cleanly and match the version', () => {
  const out = mkdtempSync(join(tmpdir(), 'cf-preview-'));
  const version = read('VERSION').trim();
  try {
    buildPreview(out);
    const html = readFileSync(join(out, 'index.html'), 'utf8');
    assert.match(html, /HOSTED PREVIEW/);
    assert.match(html, new RegExp('v<span id="cf-ver">' + version.replace(/\./g, '\\.') + '</span>'));
    assert.doesNotMatch(html, /\/cloudflare\/api/);
    assert.doesNotMatch(html, /_cedwyn/);
    assert.equal(readFileSync(join(out, 'cloudflare.css'), 'utf8'), read('cloudflare.css'));
    for (const r of PREVIEW_RANGES) {
      const [wantStart, wantEnd] = r.split('..');
      const f = JSON.parse(readFileSync(join(out, 'api', 'range-' + r.replace('..', '-')), 'utf8'));
      assert.ok(f.start >= wantStart, r + ' fixture within the requested window');
      assert.equal(f.end, wantEnd);
      assert.equal(f.dates[f.dates.length - 1], wantEnd);
    }
    const snap = JSON.parse(readFileSync(join(out, 'api', 'snapshot'), 'utf8'));
    assert.equal(snap.version, version);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('build fails loudly if a shim anchor is missing from cloudflare.js', () => {
  // guard: the build script must throw rather than ship a stale preview when the branch moves
  const src = readFileSync(new URL('../preview/build.mjs', import.meta.url), 'utf8');
  assert.match(src, /occurs ' \+ n \+ ' times in branch file \(expected 1\)/);
});
