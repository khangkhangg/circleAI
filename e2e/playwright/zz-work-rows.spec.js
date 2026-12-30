// Measures Work list row heights on the Pi. Run: sh e2e/playwright/run.sh owner zz-work-rows.spec
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-30-rows'); fs.mkdirSync(OUT, { recursive: true });
test('work rows', async ({ page }) => {
  test.setTimeout(600000); page.setDefaultTimeout(20000);
  const api = (m, u) => page.evaluate(async ([m, u]) => { const r = await fetch(u, { method: m, credentials: 'same-origin' }); try { return await r.json(); } catch { return null; } }, [m, u]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/\/login/.test(page.url())) await signInAs(page, 'owner');
  const ws = await api('GET', '/api/v1/workspaces'); const wl = ws.items ?? ws;
  const wid = (wl.find((x) => x.name == 'Harbor & Finch') || wl[0]).id;
  const S = `/api/v1/workspaces/${wid}`;
  const ps = (await api('GET', `${S}/projects?limit=100`)).items; let best = null;
  for (const p of ps) { const t = await api('GET', `${S}/tasks?project_id=${p.id}&limit=100`); const n = (t.items || []).length; if (!best || n > best.n) best = { id: p.id, n, name: p.name }; }
  console.log('M30 best', JSON.stringify(best));
  for (const [w, h] of [[1440, 900], [1024, 800], [768, 900], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(`${BASE}/projects/${best.id}/work`, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(3500);
    const r = await page.evaluate(() => [...document.querySelectorAll('[role=row][data-task-id]')].slice(0, 15).map((row) => {
      const rb = row.getBoundingClientRect(); const kids = [];
      row.querySelectorAll('*').forEach((e) => { const b = e.getBoundingClientRect(); if (b.height > 0 && b.height >= rb.height - 2 && e !== row && e.children.length === 0 || (b.height > 28 && e.children.length === 0)) kids.push(`${e.tagName}.${String(e.className).slice(0, 50)} h${Math.round(b.height)} w${Math.round(b.width)} "${(e.textContent || '').trim().slice(0, 18)}"`); });
      return { h: Math.round(rb.height), title: (row.textContent || '').slice(0, 20), kids: kids.slice(0, 3) };
    }));
    console.log('M30', w, JSON.stringify(r.map((x) => x.h)));
    for (const x of r.filter((x) => x.h !== r[0].h || x.h > 44)) console.log('M30 tall', w, JSON.stringify(x));
    await page.screenshot({ path: path.join(OUT, `rows-${w}.png`) }).catch(() => {});
  }
});
