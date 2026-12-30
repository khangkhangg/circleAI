// Verify build e06e043 on the Pi. Run: sh e2e/playwright/run.sh owner zz-verify-e06e043-khang1.spec (ONLY=2..7)
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-30-verify12');
fs.mkdirSync(OUT, { recursive: true });
const GAPS = path.resolve(__dirname, '../../docs/build/GAPS.md');
const only = process.env.ONLY;
const WP = '/projects/01a2812a-17cd-7117-8fc1-08f4a8cfc58c/work';
const rec = (id, r, note) => {
  console.log('C1E', id, r, String(note).slice(0, 900));
  fs.appendFileSync(GAPS, `| ${id} | ${r} | ${String(note).replace(/\|/g, '/').slice(0, 900)} |\n`);
};
test('verify e06e043 khang1', async ({ page }) => {
  test.setTimeout(900_000);
  page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const go = async (u, q) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  const api = (m, u, b) => page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t: t.slice(0, 300) }; }, [m, u, b]);
  const step = async (n, fn) => { if (only && only !== String(n)) return; try { await fn(); } catch (e) { rec(n, 'NOT TESTED', 'ERROR ' + String(e.message).split('\n')[0]); } };
  const row = '[role="row"][data-task-id]';

  await step(2, async () => {
    await W(1024); await go(WP, 3000);
    await page.locator(row).first().click({ timeout: 6000 });
    await page.waitForTimeout(1500); await shot('02-work-panel-1024');
    const r = await page.evaluate(() => {
      const p = document.querySelector('aside');
      const pl = p ? Math.round(p.getBoundingClientRect().left) : null;
      const hs = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^(Due|Progress)$/.test(e.textContent.trim())).map((e) => ({ t: e.textContent.trim(), right: Math.round(e.getBoundingClientRect().right) }));
      return { pl, hs };
    });
    rec('2', !r.pl || !r.hs.length ? 'NOT TESTED' : r.hs.every((h) => h.right <= r.pl) ? 'PASS' : 'FAIL', JSON.stringify(r));
  });
  await step(3, async () => {
    await W(1440); await go(WP, 3000);
    await page.locator('body').click({ position: { x: 3, y: 3 } }).catch(() => {});
    await page.keyboard.press('c'); await page.waitForTimeout(1500); await shot('03-quick-create');
    const t = await page.evaluate(() => document.body.innerText);
    rec('3', /Enter to create more/i.test(t) ? 'PASS' : 'FAIL', (t.match(/.{0,30}Enter to.{0,30}/) || ['hint absent after C'])[0]);
  });
  await step(4, async () => {
    await W(390, 844); await go('/inbox', 3000);
    await page.getByRole('tab', { name: /tickets/i }).first().click();
    await page.waitForTimeout(2500); await shot('04-tickets-390');
    const rows = await page.locator('button[class*="min-h-row"]').evaluateAll((els) => els.slice(0, 12).map((e) => Math.round(e.getBoundingClientRect().height)));
    rec('4', !rows.length ? 'NOT TESTED' : rows.every((h) => h >= 44 && h <= 48) ? 'PASS' : 'FAIL', JSON.stringify(rows));
  });
  await step(5, async () => {
    await W(390, 844); await go('/projects', 3000);
    await page.locator('[data-project-row]').first().click();
    await page.waitForTimeout(1500); await shot('05-panel-390');
    const h = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /^Back$/.test(x.textContent.trim())); if (!b) return null; const bar = b.parentElement; return { bar: bar.textContent.trim().slice(0, 80), w: Math.round(bar.getBoundingClientRect().width) }; });
    rec('5', !h ? 'NOT TESTED' : h.bar.length > 4 ? 'PASS' : 'FAIL', JSON.stringify(h));
  });
  await step(6, async () => {
    await W(640, 900); await go('/projects', 3000);
    const ws = (await api('GET', '/api/v1/workspaces')).j; const wid = ((ws.items ?? ws).find((x) => x.name === 'Harbor & Finch') || (ws.items ?? ws)[0]).id;
    const pid = (await api('GET', `/api/v1/workspaces/${wid}/projects?limit=100`)).j.items.find((x) => /Meridian/.test(x.name)).id;
    const c = await api('POST', `/ai/workspaces/${wid}/projects/${pid}/releases`, { name: 'PW test 2026-12-30 rel', launch: '2027-03-01' });
    const rid = c.j && (c.j.id || (c.j.item && c.j.item.id));
    if (!rid) return rec('6', 'NOT TESTED', 'release create ' + c.s + ' ' + c.t);
    try {
      await go(`/projects/${pid}/release`, 3000);
      await page.getByRole('button', { name: 'Release', exact: true }).first().click({ timeout: 6000 });
      await page.waitForTimeout(800); await shot('06-release');
      const m = await page.evaluate(() => { const e = document.querySelector('[role="menu"]'); return e ? { w: Math.round(e.getBoundingClientRect().width), vw: innerWidth } : null; });
      rec('6', !m ? 'NOT TESTED' : m.w >= m.vw - 24 && m.w >= 640 - 24 ? 'PASS' : 'FAIL', JSON.stringify(m));
    } finally { await api('DELETE', `/ai/workspaces/${wid}/projects/${pid}/releases/${rid}`); }
  });
  await step(7, async () => {
    await W(390, 844); await go(WP, 3000);
    await page.locator(row).first().click({ timeout: 6000 });
    await page.waitForTimeout(1800); await shot('07-task-390');
    const lab = await page.evaluate(() => { const e = [...document.querySelectorAll('*')].find((x) => x.children.length === 0 && /^Last due/.test(x.textContent.trim())); return e ? { cut: e.scrollWidth > e.clientWidth, t: e.textContent.trim() } : null; });
    const f = await page.evaluate(() => { const e = [...document.querySelectorAll('textarea')].find((x) => x.getBoundingClientRect().width > 0); return e ? getComputedStyle(e).fontSize : null; });
    rec('7', !lab || !f ? 'NOT TESTED' : !lab.cut && f === '24px' ? 'PASS' : 'FAIL', JSON.stringify({ lab, f }));
  });
});
