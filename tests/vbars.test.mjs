// Tests for the Cloudflare page bar renderer (cloudflare.js). Run: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const src = readFileSync(new URL('cloudflare.js', root), 'utf8');
const fixture = JSON.parse(readFileSync(new URL('tests/fixtures/range-weekly.json', root), 'utf8'));

// pull one function out of cloudflare.js by brace matching (the file is one IIFE)
function grab(name) {
  const m = 'function ' + name + '(';
  const i = src.indexOf(m);
  assert.ok(i >= 0, 'function ' + name + ' found in cloudflare.js');
  let depth = 0, j = i, prev = '';
  while (j < src.length) {
    const c = src[j], n = src[j + 1];
    if (c === '/' && n === '*') { const e = src.indexOf('*/', j + 2); j = e + 2; continue; }
    if (c === '"' || c === "'") {
      j++;
      while (j < src.length) { if (src[j] === '\\') { j += 2; continue; } if (src[j] === c) { j++; break; } j++; }
      prev = c; continue;
    }
    if (c === '/' && '([{,;=:!&|?'.includes(prev)) { // regex literal, e.g. esc()'s /[&<>"]/g
      j++;
      let inClass = false;
      while (j < src.length) {
        const ch = src[j];
        if (ch === '\\') { j += 2; continue; }
        if (ch === '[') inClass = true; else if (ch === ']') inClass = false;
        else if (ch === '/' && !inClass) { j++; break; }
        j++;
      }
      prev = '/'; continue;
    }
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) { j++; break; } }
    if (!/\s/.test(c)) prev = c;
    j++;
  }
  return src.slice(i, j);
}

const out = {};
const ctx = { W: 360, NS: 'http://www.w3.org/2000/svg', document: { getElementById(id) { return { set innerHTML(v) { out[id] = v; } }; } } };
vm.createContext(ctx);
const names = ['$', 'esc', 'k', 'cls', 'cut', 'svg', 'none', 'vbars', 'bucket'];
vm.runInContext(names.map(grab).join('\n'), ctx);

const rects = (svg) => [...svg.matchAll(/<rect class="([^"]+)"[^>]*>(?:<title>([^<]*)<\/title>)?/g)].map((m) => ({ cls: m[1], tip: m[2] || null }));
const limLines = (svg) => [...svg.matchAll(/<line class="lim"/g)];
const axisTop = (svg) => { const m = svg.match(/<text class="lab" x="31" y="18" text-anchor="end">([^<]*)<\/text>/); return m && m[1]; };
const day = (i) => new Date(Date.UTC(2026, 9, 3 + i)).toISOString().slice(0, 10); // 2026-10-03 + i days

test('weekly range bars use per-bar allowance: colours, ticks, tooltips', () => {
  const L = fixture.allowances.d1_rows_written_day; // 100000
  const b = ctx.bucket(fixture.dates, fixture.d1.written_by_day, L);
  assert.equal(b.per, 'per day');
  assert.equal(b.lims.length, 7);
  ctx.vbars('t', b.vals, b.labs, { lims: b.lims, short: b.short });
  const r = rects(out.t);
  assert.equal(r.length, 7);
  assert.deepEqual(r.map((x) => x.cls), ['ok', 'ok', 'ok', 'ok', 'warn', 'ok', 'bad']); // 52k 31k 42k 61k 88k 74k 96.5k of 100k
  assert.equal(limLines(out.t).length, 7);
  assert.equal(r[0].tip, '2026-12-25: 52,000 / 100,000');
  assert.equal(r[6].tip, '2026-12-31: 96,500 / 100,000');
  assert.equal(axisTop(out.t), '100k');
});

test('monthly bucket gives each month its own allowance', () => {
  const dates = [], vals = [];
  for (let i = 0; i < 90; i++) { dates.push(day(i)); vals.push(1000); }
  const b = ctx.bucket(dates, vals, 100000);
  assert.equal(b.per, 'per month');
  assert.deepEqual(Array.from(b.labs), ['2026-10', '2026-11', '2026-12']);
  assert.deepEqual(Array.from(b.vals), [29000, 30000, 31000]);
  assert.deepEqual(Array.from(b.lims), [2900000, 3000000, 3100000]);
  ctx.vbars('t', b.vals, b.labs, { lims: b.lims, short: b.short });
  assert.equal(rects(out.t).length, 3);
  assert.equal(limLines(out.t).length, 3);
  assert.equal(rects(out.t)[0].tip, '2026-10: 29,000 / 2,900,000');
});

test('single-day bars with scalar lim + showLim are unchanged', () => {
  ctx.vbars('t', [20000, 85000, 96000, 0, 50000], ['d1', 'd2', 'd3', 'd4', 'd5'], { lim: 100000, showLim: true });
  const r = rects(out.t);
  assert.deepEqual(r.map((x) => x.cls), ['ok', 'warn', 'bad', 'ok', 'ok']);
  assert.equal(r[0].tip, 'd1: 20,000');
  assert.equal(limLines(out.t).length, 1);
});

test('bars without an allowance stay plain blue', () => {
  ctx.vbars('t', [1, 2, 3], ['a', 'b', 'c'], {});
  assert.deepEqual(rects(out.t).map((x) => x.cls), ['b1', 'b1', 'b1']);
  assert.equal(limLines(out.t).length, 0);
});

test('edge: lims shorter than vals -> leftover bars have no allowance', () => {
  ctx.vbars('t', [1000, 2000, 3000], ['a', 'b', 'c'], { lims: [1000, 10000] });
  const r = rects(out.t);
  assert.deepEqual(r.map((x) => x.cls), ['bad', 'ok', 'b1']);
  assert.equal(limLines(out.t).length, 2);
  assert.equal(r[1].tip, 'b: 2,000 / 10,000');
  assert.equal(r[2].tip, 'c: 3,000');
});

test('edge: allowance larger than the data', () => {
  // scalar lim without a drawn tick: bars are coloured by the allowance, axis stays data-sized
  ctx.vbars('t', [10, 20], ['a', 'b'], { lim: 1000000 });
  assert.deepEqual(rects(out.t).map((x) => x.cls), ['ok', 'ok']);
  assert.equal(limLines(out.t).length, 0);
  assert.equal(axisTop(out.t), '20');
  // per-bar allowance is drawn, so the axis expands to hold the tick
  ctx.vbars('t', [10, 20], ['a', 'b'], { lims: [1000000, 1000000] });
  assert.deepEqual(rects(out.t).map((x) => x.cls), ['ok', 'ok']);
  assert.equal(limLines(out.t).length, 2);
  assert.equal(axisTop(out.t), '1.0M');
  assert.equal(rects(out.t)[0].tip, 'a: 10 / 1,000,000');
});

test('edge: allowance 0 or missing entry -> plain bar, no tick, no tooltip allowance', () => {
  ctx.vbars('t', [5, 6], ['a', 'b'], { lims: [0] });
  const r = rects(out.t);
  assert.deepEqual(r.map((x) => x.cls), ['b1', 'b1']);
  assert.equal(limLines(out.t).length, 0);
  assert.equal(r[0].tip, 'a: 5');
});

test('edge: tooltips round the same way for value and allowance', () => {
  ctx.vbars('t', [1234.6], ['2026-12-25'], { lims: [100000] });
  assert.equal(rects(out.t)[0].tip, '2026-12-25: 1,235 / 100,000');
  ctx.vbars('t', [0.4], ['x'], { lims: [1000000] });
  assert.equal(rects(out.t)[0].tip, 'x: 0 / 1,000,000');
});

test('no bars -> empty state', () => {
  ctx.vbars('t', [], [], {});
  assert.match(out.t, /no data/);
});
