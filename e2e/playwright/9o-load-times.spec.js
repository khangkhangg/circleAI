const { test } = require('./helpers');

// Read only: loads pages cold and logs every /api request with its time. Output goes to the console.
const PAGES = ['/tasks?view=mine', '/tasks', '/inbox', '/projects/01a2a18b-1066-71e0-8c1e-412c9e7c2dad/home', '/projects/01a2a18b-1066-71e0-8c1e-412c9e7c2dad/release'];
test('load times per page', async ({ page }) => {
  test.setTimeout(600000);
  for (const path of PAGES) {
    const t0 = Date.now();
    const rows = [];
    const starts = new Map();
    const onReq = (r) => { if (r.url().includes('/api/')) starts.set(r, Date.now() - t0) };
    const onDone = (r) => { const s = starts.get(r.request()); if (s === undefined) return; rows.push({ s, e: Date.now() - t0, m: r.request().method(), u: r.url().replace(/^.*\/api\/v1\/workspaces\/[^/]+/, '').slice(0, 120), st: r.status() }); };
    page.on('request', onReq); page.on('response', onDone);
    await page.goto('/', { waitUntil: 'commit' });
    await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear() } catch {} });
    await page.goto(path, { waitUntil: 'commit' });
    let content = -1;
    for (let i = 0; i < 1200; i++) {
      const loading = await page.getByText('Loading persisted workspace tasks').count() + await page.getByText('Loading tasks').count();
      const zero = await page.getByText(/^0 open, 0 overdue/).count();
      if (i > 5 && !loading && !zero) { content = Date.now() - t0; break; }
      await page.waitForTimeout(250);
    }
    page.off('request', onReq); page.off('response', onDone);
    const byKind = {};
    for (const r of rows) { const k = r.m + ' ' + r.u.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, ':id').replace(/cursor=[^&]*/, 'cursor=X'); const o = byKind[k] ||= { n: 0, max: 0, sum: 0 }; o.n++; const d = r.e - r.s; o.sum += d; o.max = Math.max(o.max, d); }
    console.log('PAGE ' + path + ' usable at ' + content + ' ms, api requests ' + rows.length);
    for (const [k, o] of Object.entries(byKind).sort((a, b) => b[1].sum - a[1].sum)) console.log('  ' + o.n + 'x ' + k + ' avg ' + Math.round(o.sum / o.n) + ' max ' + o.max);
    console.log('  last response at ' + Math.max(...rows.map((r) => r.e)) + ' ms');
  }
});
