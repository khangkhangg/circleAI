// Deletes only tasks named "PW test 2026-12-27 vfy ..." in every project, and archives vfy projects.
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
test('sweep vfy data', async ({ page }) => {
  test.setTimeout(300000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });
  const out = await page.evaluate(async () => {
    const j = async (m, u, b) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined }); let x = null; try { x = await r.json(); } catch {} return { s: r.status, x }; };
    const wl = (await j('GET', '/api/v1/workspaces')).x; const ws = (wl.items ?? wl).find((w) => w.name === 'Harbor & Finch').id;
    const S = `/api/v1/workspaces/${ws}`; const res = { tasks: 0, projects: 0, left: [] };
    const ps = (await j('GET', `${S}/projects?limit=500`)).x.items;
    for (const p of ps) {
      const ts = (await j('GET', `${S}/tasks?project_id=${p.id}&limit=200`)).x?.items ?? [];
      for (const t of ts.filter((t) => t.title.startsWith('PW test 2026-12-27 vfy'))) { const d = await j('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`); if (d.s < 300) res.tasks++; else res.left.push(t.title + d.s); }
      if (p.name.startsWith('PW test 2026-12-27 vfy') && !p.archived) { const a = await j('PATCH', `/ai/workspaces/${ws}/projects/${p.id}/archive`, {}); if (a.s < 300) res.projects++; else res.left.push(p.name + ' archive ' + a.s); }
    }
    return res;
  });
  console.log('SWEEP', JSON.stringify(out));
});
