// Guardrail tests for the MCP tool argument checker (worker/index.js) and page tool call (cloudflare.js). Run: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const worker = readFileSync(new URL('worker/index.js', root), 'utf8');
const page = readFileSync(new URL('cloudflare.js', root), 'utf8');

function grabFn(src, name) {
  const m = 'function ' + name + '(';
  const i = src.indexOf(m);
  assert.ok(i >= 0, 'function ' + name + ' found');
  let depth = 0, j = i, prev = '';
  while (j < src.length) {
    const c = src[j], n = src[j + 1];
    if (c === '/' && n === '*') { j = src.indexOf('*/', j + 2) + 2; continue; }
    if (c === '"' || c === "'") { j++; while (j < src.length) { if (src[j] === '\\') { j += 2; continue; } if (src[j] === c) { j++; break; } j++; } prev = c; continue; }
    if (c === '/' && '([{,;=:!&|?'.includes(prev)) { j++; let cls = false; while (j < src.length) { const ch = src[j]; if (ch === '\\') { j += 2; continue; } if (ch === '[') cls = true; else if (ch === ']') cls = false; else if (ch === '/' && !cls) { j++; break; } j++; } prev = '/'; continue; }
    if (c === '{') depth++; else if (c === '}') { depth--; if (depth === 0) { j++; break; } }
    if (!/\s/.test(c)) prev = c;
    j++;
  }
  return src.slice(i, j);
}

const toolsSrc = worker.match(/const TOOLS = \[[\s\S]*?\n\];/)[0].replace('const TOOLS =', 'var TOOLS =');
const wctx = {};
vm.createContext(wctx);
vm.runInContext(toolsSrc + '\n' + grabFn(worker, 'toolArgs'), wctx);

test('toolArgs rejects tools outside the cloudflare_ namespace and unknown tools', () => {
  assert.throws(() => wctx.toolArgs('analytics_usage', {}), /unknown tool/);
  assert.throws(() => wctx.toolArgs('cloudflare_nope', {}), /unknown tool/);
  assert.throws(() => wctx.toolArgs('__proto__', {}), /unknown tool/);
});

test('toolArgs rejects partition/database-target and other unknown arguments', () => {
  assert.throws(() => wctx.toolArgs('cloudflare_d1_usage', { partition: 'web' }), /unknown argument: partition/);
  assert.throws(() => wctx.toolArgs('cloudflare_usage_snapshot', { db: 'cedwyn-analytics' }), /unknown argument: db/);
  assert.throws(() => wctx.toolArgs('cloudflare_d1_usage', { 'constructor': 'x' }), /unknown argument/);
});

test('toolArgs checks required, types and the hours range', () => {
  assert.throws(() => wctx.toolArgs('cloudflare_ask', {}), /missing required argument: question/);
  assert.throws(() => wctx.toolArgs('cloudflare_ask', { question: 5 }), /question must be a string/);
  assert.throws(() => wctx.toolArgs('cloudflare_usage_history', { hours: '48' }), /hours must be an integer/);
  assert.throws(() => wctx.toolArgs('cloudflare_usage_history', { hours: 4.5 }), /hours must be an integer/);
  assert.equal(wctx.toolArgs('cloudflare_usage_history', { hours: 9999 }).hours, 192);
  assert.equal(wctx.toolArgs('cloudflare_usage_history', { hours: 0 }).hours, 1);
  assert.equal(wctx.toolArgs('cloudflare_ask', { question: '  d1 writes  ' }).question, 'd1 writes');
  assert.equal(wctx.toolArgs('cloudflare_ask', { question: 'x'.repeat(400) }).question.length, 280);
  assert.deepEqual(Object.keys(wctx.toolArgs('cloudflare_usage_snapshot', null)), []);
});

test('page WebMCP call refuses names outside its own tool list', async () => {
  const pctx = { TOOLS: ['cloudflare_ask'], BASE: 'https://example.invalid/cloudflare/api', NS_PREFIX: 'cloudflare_' };
  vm.createContext(pctx);
  vm.runInContext(grabFn(page, 'call'), pctx);
  await assert.rejects(() => pctx.call('analytics_usage', {}), /unknown tool/);
  await assert.rejects(() => pctx.call('cloudflare_usage_snapshot', {}), /unknown tool/); // not in this page's list
  await assert.rejects(() => pctx.call('cloudflare_ask', [1]), /arguments must be an object/);
  assert.match(page, /t\.name\.indexOf\(NS_PREFIX\)===0/);
});
