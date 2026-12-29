// Verify 2d12960 follow-up 2. Run: sh e2e/playwright/run.sh owner zz-v3fix4
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify3');
const P = 'PW test 2026-12-28 2d1 ';
const res = [];
const rec = (id, r, note) => { res.push([id, r, String(note).slice(0, 700)]); console.log('V3F', id, r, String(note).slice(0, 700)); };
test('verify 2d12960 D', async ({ page }) => {
  test.setTimeout(900_000); page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {} return { s: r.status, j, t: t.slice(0, 900) }; }, [m, u, b]); } catch (e) { await page.waitForTimeout(3000); } } return { s: 0, j: null, t: 'fail' }; };
  const go = async (u, q) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const step = async (n, fn) => { try { await fn(); } catch (e) { rec(n, 'FAIL', 'ERROR ' + String(e.message).split('\n')[0]); } };
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  const cleanP = [];
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });
  const ws = (await api('GET', '/api/v1/workspaces')).j;
  const w = (ws.items ?? ws).find((w) => w.name === 'Harbor & Finch').id;
  const S = `/api/v1/workspaces/${w}`, AI = `/ai/workspaces/${w}`;
  const me = (await api('GET', '/api/v1/auth/me')).j; const meId = me.id ?? me.user?.id;
  const mk = async (n) => { const r = await api('POST', `${AI}/projects`, { preset: 'Blank', start: '2026-12-18', access: 'workspace', guests: false, ai: 'off', project: { name: P + n, key: 'VD' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' } }); const id = r.j?.project?.id ?? r.j?.id; if (id) cleanP.push(id); return id; };
  try {
    await step('2', async () => { const np = await mk('probe'); const bodies = [{ project_id: np, title: P + 'a' }, { project_id: np, title: P + 'b', assignee_ids: [meId] }, { project_id: np, title: P + 'c', assignee_ids: [meId], status_id: undefined }]; console.log('V3F me', JSON.stringify(me).slice(0, 200), meId); for (const b of bodies) { const r = await api('POST', S + '/tasks', b); console.log('V3F', JSON.stringify(b), r.s, r.t); } });
    } finally {
    await W(1440).catch(() => {});
    const del = [];
    for (const pid of cleanP) { const l = (await api('GET', `${S}/tasks?project_id=${pid}&limit=200`)).j?.items ?? []; for (const t of l.filter((t) => t.title.startsWith(P))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`); del.push((await api('PATCH', `${AI}/projects/${pid}/archive`, { archived: true })).s); }
    const all = (await api('GET', `${S}/tasks?limit=300`)).j?.items ?? [];
    for (const t of all.filter((t) => t.title?.startsWith(P))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`);
    console.log('V3CLEAN', JSON.stringify(del));
    fs.writeFileSync(path.join(OUT, 'results-F.json'), JSON.stringify(res, null, 1));
  }
});
