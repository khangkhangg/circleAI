// Logs every request while the project panel of a NEW project opens. Run: sh e2e/playwright/run.sh owner zz-panel-net.spec.js
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const P = 'PW test 2026-12-28 net';

test('panel net', async ({ page }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const api = async (m, u, b) => page.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {}
    return { s: r.status, j };
  }, [m, u, b]);
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });
  const ws = (await api('GET', '/api/v1/workspaces')).j;
  const w = (ws.items ?? ws).find((w) => w.name === 'Harbor & Finch').id;
  const AI = `/ai/workspaces/${w}`;
  const r = await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name: P, key: 'NT' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-18', access: 'workspace', guests: false, ai: 'off' });
  const id = r.j?.project?.id ?? r.j?.id;
  console.log('NET created', r.s, id);
  try {
    await page.goto(BASE + '/projects', { timeout: 120000 });
    await page.waitForTimeout(3000);
    const t0 = Date.now(), log = [], open = new Map();
    page.on('request', (q) => open.set(q, (Date.now() - t0) / 1000));
    page.on('response', (s) => log.push(`${open.get(s.request())?.toFixed(1)}s +${((Date.now() - t0) / 1000 - open.get(s.request())).toFixed(1)}s ${s.status()} ${s.url().replace(BASE, '').slice(0, 140)}`));
    page.on('requestfailed', (q) => log.push(`${open.get(q)?.toFixed(1)}s FAILED ${q.url().replace(BASE, '').slice(0, 140)}`));
    await page.goto(`${BASE}/projects?project=${id}`, { timeout: 120000 });
    let s = null;
    for (let i = 0; i < 240; i++) {
      if (/Milestones/.test(await page.evaluate(() => document.body.innerText))) { s = (Date.now() - t0) / 1000; break; }
      await page.waitForTimeout(250);
    }
    await page.waitForTimeout(3000);
    console.log('NET milestones at', s);
    console.log('NET ' + log.filter((l) => !/\/assets\//.test(l)).join('\nNET '));
  } finally {
    console.log('NET archive', (await api('PATCH', `${AI}/projects/${id}/archive`, {})).s);
  }
});
