// Deterministic preview fixtures for branch fix/v1.1.1-range-bars (PR #7, draft, unmerged).
// All values are test values for layout checks; they are not production data.
// The three range fixtures match the preset windows ending 2026-12-31 (see preview/build.mjs).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const LIM = { d1_rows_written_day: 100000, d1_rows_read_day: 5000000, d1_storage_total: 5e9, d1_db_size: 500e6, workers_requests_day: 100000, kv_reads_day: 100000, kv_writes_day: 1000, kv_deletes_day: 1000, kv_lists_day: 1000 };
const VERSION = '1.1.1';
const NOTE = 'HOSTED PREVIEW FIXTURE (GitHub Pages copy of branch fix/v1.1.1-range-bars). All values are test values for layout checks; not production data.';
const ymd = d => d.toISOString().slice(0, 10);
const w7 = [52000, 31000, 42000, 61000, 88000, 74000, 96500];
const wr7 = [44000, 22000, 51000, 63000, 82000, 84000, 97000];
const rep = (arr, n) => Array.from({ length: n }, (_, i) => arr[i % arr.length]);

export function writeFixtures(dir) {
  mkdirSync(dir, { recursive: true });
  const days = Array.from({ length: 8 }, (_, i) => ymd(new Date(Date.UTC(2026, 11, 31) - (7 - i) * 864e5)));   // 2026-12-24..31
  const hours = Array.from({ length: 8 }, (_, i) => '2026-12-30T' + String(16 + i) + ':00:00Z')
    .concat(Array.from({ length: 8 }, (_, i) => '2026-12-31T' + String(i).padStart(2, '0') + ':00:00Z'));
  const wd = [31000, 21000, 42000, 61000, 88000, 74000, 96500, 62000];
  const wreq = [44000, 84000, 51000, 63000, 82000, 84000, 97000, 60000];
  const zoneDays = days.map((d, i) => ({ date: d, requests: 100000 + i * 9000, bytes: 4e9 + i * 1e8, cached: 3e9, threats: 0, page_views: 30000 + i * 1000, uniques: 10000 + i * 300 }));
  const snap = {
    schema: 'cedwyn-cloudflare/1', webapp: 'cloudflare', slot: '43 of 59', version: VERSION, generated_at: '2026-12-31T07:45:20Z', source: NOTE,
    day_boundary: 'UTC midnight', scope: 'Hosted preview fixture: test values only.', today: '2026-12-31', yesterday: '2026-12-30', days, hours,
    allowances: LIM, allowances_source: 'Cloudflare free plan allowances (fixture copy).',
    d1: {
      databases: [{ name: 'cedwyn-apps (fixture)', size_bytes: 42e6, today: { rowsWritten: 62000, rowsRead: 1100000, readQueries: 5000, writeQueries: 800 }, yesterday: { rowsWritten: 21000, rowsRead: 700000, readQueries: 4000, writeQueries: 600 }, written_by_day: wd, read_by_day: wd.map(x => x * 20) }],
      totals: { today: { rowsWritten: 62000, rowsRead: 1100000 }, yesterday: { rowsWritten: 21000, rowsRead: 700000 } },
      written_by_day: wd, read_by_day: wd.map(x => x * 20), written_by_hour: hours.map((_, i) => 1000 + i * 500),
      peak_hour_48h: { hour: '2026-12-31T06:00:00Z', db: 'cedwyn-apps (fixture)', rows: 5200 }, storage_total_bytes: 42e6
    },
    workers: {
      scripts: [{ name: 'bfe-analytics (fixture)', today: { requests: 60000, errors: 0, subrequests: 100, cpu_p50_ms: 2.1, cpu_p99_ms: 8.4 }, yesterday: { requests: 84000, errors: 1, subrequests: 120, cpu_p50_ms: 2.2, cpu_p99_ms: 9.1 }, requests_by_day: wreq }],
      totals: { today: 60000, yesterday: 84000, errors_today: 0, errors_yesterday: 1 }, requests_by_day: wreq
    },
    kv: { today: { read: 700, write: 27, delete: 1, list: 6 }, yesterday: { read: 800, write: 30, delete: 2, list: 5 } }, r2: {},
    zone: { name: 'bucklerfamily.estate', days: zoneDays, yesterday_countries: [['GB', 9000], ['US', 2000]], yesterday_status: [[200, 95000], [404, 300]],
      last24h_hosts: [{ host: 'bucklerfamily.estate', requests: 50000, bytes: 1e9, visits: 12000 }, { host: 'cedwyn.bucklerfamily.estate', requests: 10000, bytes: 2e8, visits: 3000 }],
      last24h_top_pages: [{ host: 'bucklerfamily.estate', path: '/', views: 4000 }] },
    pages: []
  };
  writeFileSync(join(dir, 'snapshot'), JSON.stringify(snap));
  writeFileSync(join(dir, 'index'), JSON.stringify({ webapp: 'cloudflare', slot: '43 of 59', version: VERSION, hosted_preview: true, fixture: true }));
  writeFileSync(join(dir, 'history'), JSON.stringify({ hours: 48, fields: {}, points: [] }));
  writeFileSync(join(dir, 'guestbook'), JSON.stringify({ webapp: 'cloudflare', rows: [] }));
  writeFileSync(join(dir, 'mcp'), JSON.stringify({ name: 'cedwyn-cloudflare', hosted_preview: true, tools: [] }));
  writeFileSync(join(dir, 'llms.txt'), `Hosted preview fixture for cloudflare v${VERSION} (PR #7, draft). Page: ./  Snapshot: api/snapshot  Range presets: api/range-2026-12-25-2026-12-31 (weekly), api/range-2026-12-02-2026-12-31 (monthly), api/range-2026-01-01-2026-12-31 (yearly; 90-day fixture window 2026-10-03 to 2026-12-31). All values are test values for layout checks.\n`);
  function range(dataStart, reqEnd, written, workers) {
    const dates = written.map((_, i) => ymd(new Date(Date.parse(dataStart) + i * 864e5)));
    const sw = written.reduce((a, b) => a + b, 0), swr = workers.reduce((a, b) => a + b, 0);
    return {
      schema: 'cedwyn-cloudflare-range/1', version: VERSION, generated_at: '2026-12-31T07:45:20Z', start: dataStart, end: reqEnd, days: dates.length,
      returned_days: dates.length, first_returned: dates[0], last_returned: reqEnd,
      note: 'HOSTED PREVIEW FIXTURE: all values are test values for layout checks; not production data.',
      allowances: LIM,
      d1: { written_by_day: written, read_by_day: written.map(x => x * 20), totals: { rowsWritten: sw, rowsRead: sw * 20 }, databases: [{ name: 'cedwyn-apps (fixture)', rowsWritten: sw, rowsRead: sw * 20 }] },
      workers: { requests_by_day: workers, errors_by_day: written.map(() => 0), totals: { requests: swr, errors: 0 }, scripts: [{ name: 'bfe-analytics (fixture)', requests: swr, errors: 0, cpu_p99_ms: 8.4 }] },
      kv: { read: 700, write: 27, delete: 1, list: 6 },
      zone: { days: dates.map((d, i) => ({ date: d, requests: 100000 + i * 1000, bytes: 4e9 + i * 1e7, page_views: 30000 + i * 100, uniques: 10000 + i * 50 })) },
      dates
    };
  }
  writeFileSync(join(dir, 'range-2026-12-25-2026-12-31'), JSON.stringify(range('2026-12-25', '2026-12-31', w7, wr7)));
  writeFileSync(join(dir, 'range-2026-12-02-2026-12-31'), JSON.stringify(range('2026-12-02', '2026-12-31', rep(w7, 30), rep(wr7, 30))));
  writeFileSync(join(dir, 'range-2026-01-01-2026-12-31'), JSON.stringify(range('2026-10-03', '2026-12-31', Array(90).fill(1000), Array(90).fill(1200))));
}
