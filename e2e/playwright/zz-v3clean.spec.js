// Archives leftover "PW test 2026-12-2x" projects (not other runs of 28 Dec except 2d1). Run: sh e2e/playwright/run.sh owner zz-v3clean
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
test('v3 clean', async ({ page }) => {
  test.setTimeout(600000);
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });
  const api = (m, u, b) => page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {} return { s: r.status, j }; }, [m, u, b]);
  const ws = (await api('GET', '/api/v1/workspaces')).j;
  const w = (ws.items ?? ws).find((x) => x.name === 'Harbor & Finch').id;
  const S = `/api/v1/workspaces/${w}`, AI = `/ai/workspaces/${w}`;
  const ps = (await api('GET', `${S}/projects?limit=500`)).j.items;
  const mine = ps.filter((p) => !p.archived && (/^PW test 2026-12-(1\d|2[0-7]) /.test(p.name) || /^PW test 2026-12-28 2d1 /.test(p.name)));
  let ok = 0, bad = 0;
  for (const p of mine) { const r = await api('PATCH', `${AI}/projects/${p.id}/archive`, { archived: true }); if (r.s < 300) ok++; else bad++; }
  console.log('V3CLEANUP found', mine.length, 'archived', ok, 'failed', bad, 'of', ps.length, 'listed');
});
