// Verify ee0cf23 project panel (objective chip, key results fit, one Open objectives link) at 1440 and 390.
// Run: sh e2e/playwright/run.sh owner zz-verify-panel2. Own data PW test 2026-12-28 vfy ...
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-28 vfy ';
test('verify panel', async ({ page }) => {
  test.setTimeout(900_000); page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t: t.slice(0, 200) }; }, [m, u, b]); } catch (e) { await page.waitForTimeout(3000); } } return { s: 0 }; };
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });
  const wl = (await api('GET', '/api/v1/workspaces')).j; const ws = (wl.items ?? wl).find((w) => w.name === 'Harbor & Finch').id;
  const AI = `/ai/workspaces/${ws}`;
  const obj = (await api('POST', `${AI}/objectives`, { period: '2026-Q4', name: P + 'objective with a rather long name to test wrapping', visible: 'everyone' })).j;
  for (const [n, t] of [['Partly met long key result name that must wrap not clip', 10], ['Second KR', 5]]) await api('POST', `${AI}/objectives/${obj.id}/key-results`, { name: P + n, unit: 'number', how: 'typed', start: 0, target: t });
  const mkp = async (n) => (await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name: P + n, key: 'VQ' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-18', access: 'workspace', guests: false, ai: 'off' })).j?.id;
  const pids = [await mkp('panel a'), await mkp('panel b')];
  try {
    let i = 0;
    for (const w of [1440, 390]) {
      const pid = pids[i++];
      await page.setViewportSize({ width: w, height: 900 });
      await page.evaluate(() => localStorage.setItem('circleai.portfolio-layout', 'list')).catch(() => {});
      await page.goto(`${BASE}/projects?project=${pid}`, { timeout: 120000 });
      await page.getByText('Add an objective').first().waitFor({ state: 'visible', timeout: 150000 });
      await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(OUT, `60-panel-before-${w}.png`) });
      await page.getByText('Add an objective').first().click(); await page.waitForTimeout(500);
      await page.locator('[role=option]').filter({ hasText: 'objective with a rather long name' }).first().click();
      const t0 = Date.now(); let chipMs = null;
      for (let k = 0; k < 160; k++) { const txt = await page.evaluate(() => { const l = [...document.querySelectorAll('span,div,p')].filter((e) => e.children.length === 0 && e.textContent.trim() === 'Serves').pop(); return l ? l.closest('[class*="min-h"], div').parentElement.innerText : ''; }); if (/PW test 2026-12-28 vfy objective/.test(txt)) { chipMs = Date.now() - t0; break; } await page.waitForTimeout(250); }
      await page.screenshot({ path: path.join(OUT, `61-panel-picked-menu-open-${w}.png`) });
      await page.keyboard.press('Escape'); const t1 = Date.now(); await page.getByRole('heading', { name: 'Key results' }).first().waitFor({ timeout: 60000 }).catch(() => {}); console.log('PNL krMs', w, Date.now() - t1); await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(OUT, `62-panel-picked-${w}.png`) });
      const geo = await page.evaluate(() => {
        const lab = [...document.querySelectorAll('span,div,p,h3')].filter((e) => e.children.length === 0 && e.textContent.trim() === 'Serves').pop();
        let sc = lab; while (sc && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
        const pr = (sc || document.body).getBoundingClientRect();
        const kr = [...document.querySelectorAll('h3')].find((e) => /Key results/.test(e.textContent));
        const sec = kr ? kr.parentElement : null;
        const cut = sec ? [...sec.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > pr.right + 1 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible' && !/truncate/.test(e.className)); }).map((e) => e.tagName + ' ' + (e.textContent || '').slice(0, 25) + ' r=' + Math.round(e.getBoundingClientRect().right)) : ['no key results section'];
        const rows = sec ? [...sec.querySelectorAll('p,div')].filter((e) => /Partly met|Second KR/.test(e.textContent) && e.children.length <= 3).map((e) => Math.round(e.getBoundingClientRect().right)) : [];
        return { panelW: Math.round(pr.width), panelRight: Math.round(pr.right), chipText: lab ? lab.parentElement.innerText.slice(0, 120) : null, cut: cut.slice(0, 6), rowRights: rows.slice(0, 6), hasKR: !!kr };
      });
      const links = await page.getByRole('link', { name: 'Open objectives' }).count();
      console.log('PNL', w, JSON.stringify({ chipMs, links, geo }));
    }
  } finally {
    for (const p of pids.filter(Boolean)) console.log('DEL', (await api('PATCH', `${AI}/projects/${p}/archive`, {})).s, (await api('DELETE', `/api/v1/workspaces/${ws}/projects/${p}`)).s);
    console.log('DELOBJ', (await api('DELETE', `${AI}/objectives/${obj.id}`)).s);
  }
});
