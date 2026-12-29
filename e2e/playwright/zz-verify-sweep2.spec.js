// Deletes "PW test 2026-12-28 " tasks, docs, archives projects. Run: sh e2e/playwright/run.sh owner zz-verify-sweep2
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
test('sweep 28 dec', async ({ page }) => {
  test.setTimeout(300000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });
  const out = await page.evaluate(async () => {
    const j = async (m, u, b) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); let x = null; try { x = await r.json(); } catch {} return { s: r.status, x }; };
    const ws = (await j('GET', '/api/v1/workspaces')).x; const w = (ws.items ?? ws).find((w) => w.name === 'Harbor & Finch').id;
    const S = `/api/v1/workspaces/${w}`, AI = `/ai/workspaces/${w}`; const K = 'PW test 2026-12-28 ';
    const res = { tasks: 0, projects: 0, pages: 0, left: [] };
    const ps = (await j('GET', `${S}/projects?limit=500`)).x.items;
    for (const p of ps) {
      if (!p.name.startsWith(K)) continue;
      const ts = (await j('GET', `${S}/tasks?project_id=${p.id}&limit=200`)).x?.items ?? [];
      for (const t of ts) { const d = await j('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`); if (d.s < 300) res.tasks++; }
      if (!p.archived) { const a = await j('PATCH', `${AI}/projects/${p.id}/archive`, {}); if (a.s < 300) res.projects++; else res.left.push(p.name + ' ' + a.s); }
    }
    const pg = (await j('GET', `${S}/pages?limit=200`)).x?.items ?? [];
    for (const d of pg.filter((d) => (d.title || '').startsWith(K))) { const r = await j('DELETE', `${S}/pages/${d.id}?expected_version=${d.version}`); if (r.s < 300) res.pages++; else res.left.push("page " + d.title.slice(0, 30) + " " + r.s + " " + JSON.stringify(r.x).slice(0, 120)); }
    return res;
  });
  console.log('SWEEP2', JSON.stringify(out));
});
