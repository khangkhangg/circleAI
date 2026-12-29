// Verify build 31eda0b on the Pi. Run: sh e2e/playwright/run.sh owner zz-verify-31eda0b.spec  (ONLY=1|2|3|4|5|6|7|8)
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-29-verify10');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-29 ';
const rec = (id, r, note) => console.log('C1E', id, r, String(note).slice(0, 1200));

test('verify 31eda0b', async ({ page }) => {
  test.setTimeout(900_000);
  page.setDefaultTimeout(20000);
  const only = process.env.ONLY;
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b === undefined ? undefined : JSON.stringify(b) }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t: t.slice(0, 300) }; }, [m, u, b]); } catch { await page.waitForTimeout(3000); } } return { s: 0 }; };
  const go = async (u, q) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });
  const ws = (await api('GET', '/api/v1/workspaces')).j;
  const w = ws.items ?? ws; const wid = (w.find((x) => x.name === 'Harbor & Finch') || w[0]).id;
  const S = `/api/v1/workspaces/${wid}`, AI = `/ai/workspaces/${wid}`;
  await W(1440);

  if (only === '1') {
    await go('/projects', 2500);
    const info = await page.evaluate(() => { const rows = [...document.querySelectorAll('[data-project-row]')]; return rows.length; });
    rec('1-rows', 'INFO', info);
    await page.locator('[data-project-row]').nth(5).click({ position: { x: 250, y: 12 } });
    await page.waitForTimeout(2500);
    await shot('01-panel-sixth');
    const t = await page.evaluate(() => { const b = document.body.innerText; return { head: (b.match(/Project\s+\d+\s+of\s+\d+/g) || []), rank: (b.match(/Rank\s+\d+\s+of\s+\d+/g) || []), url: location.href }; });
    rec('1-sixth', /Project \d+ of 374/.test(t.head.join()) ? 'PASS' : 'FAIL', JSON.stringify(t));
    // beyond 50
    const list = (await api('GET', `${S}/projects?limit=500`)).j.items || [];
    const m = list.find((x) => /Meridian patient portal/.test(x.name));
    rec('1-meridian-id', 'INFO', m && m.id);
    await go(`/projects?project=${m.id}`, 3500);
    await shot('01-panel-meridian');
    const t2 = await page.evaluate(() => { const b = document.body.innerText; return { head: (b.match(/Project\s+\d+\s+of\s+\d+/g) || []), rank: (b.match(/Rank\s+\d+\s+of\s+\d+/g) || []) }; });
    rec('1-meridian', t2.head.length && t2.rank.length && /of 374/.test(t2.head[0]) && t2.rank.every((x) => /of 374/.test(x)) ? 'PASS' : 'FAIL', JSON.stringify(t2));
    await go(`/projects/${m.id}/home`, 3500);
    await shot('02-home-meridian');
    const t3 = await page.evaluate(() => (document.body.innerText.match(/Rank\s+\d+\s+of\s+\d+/g) || []));
    rec('2-home', t3.length && t3.every((x) => /of 374/.test(x)) ? 'PASS' : 'FAIL', JSON.stringify(t3));
  }

  if (only === '3') {
    await go('/chat', 3500);
    const link = page.getByText(/^ux-test-intake-12-17-14-17/).first();
    await link.waitFor({ timeout: 30000 }).catch(() => {});
    await link.click({ force: true }).catch(() => {});
    await page.waitForTimeout(3000);
    for (const vw of [1200, 1440, 1024, 390]) {
      await W(vw, vw === 390 ? 844 : 900); await page.waitForTimeout(1200);
      await shot('03-chat-' + vw);
      const r = await page.evaluate(() => {
        const h = document.querySelector('[data-slot="conversation-header"]'); if (!h) return null;
        const t = h.querySelector('h1'); const hb = h.getBoundingClientRect();
        const s = h.querySelector('input[type="search"],input[placeholder*="earch" i],[role="search"],[role="searchbox"]');
        const sb = s && s.getBoundingClientRect();
        return { hdr: Math.round(hb.width), title: t && t.textContent.trim().slice(0, 40), titleW: t && Math.round(t.getBoundingClientRect().width), sw: t && t.scrollWidth, cw: t && t.clientWidth, cut: t && t.scrollWidth > t.clientWidth, search: sb && Math.round(sb.width), doc: document.documentElement.scrollWidth + '/' + innerWidth };
      });
      rec('3-chat-' + vw, r ? 'INFO' : 'FAIL', JSON.stringify(r));
    }
  }

  const probe = () => page.evaluate(() => ({ url: location.pathname + location.search, btns: [...document.querySelectorAll('button[aria-label]')].map((b) => b.getAttribute('aria-label')).slice(0, 40), h: [...document.querySelectorAll('h1,h2,h3')].map((e) => e.textContent.trim().slice(0, 40)).slice(0, 20) }));
  const panelW = () => page.evaluate(() => { const p = [...document.querySelectorAll('[role="complementary"],[data-slot="panel"],aside')].map((e) => Math.round(e.getBoundingClientRect().width)); return p; });
  if (only === '4' || only === '5') {
    const list = (await api('GET', `${S}/projects?limit=500`)).j.items || [];
    let found = null;
    for (const pr of list.slice(0, 12)) {
      await go(`/projects/${pr.id}/context`, 2500);
      const n = await page.locator('[data-context-row]').count();
      if (n) { found = pr; rec('4-project', 'INFO', pr.name + ' rows=' + n); break; }
    }
    if (only === '5') {
      for (const pr of found ? [found] : []) {
        const r = await page.evaluate(() => ({ nothing: [...document.querySelectorAll('div')].filter((e) => !e.children.length && /^Nothing in .* yet$/.test(e.textContent.trim())).map((e) => e.textContent.trim()), adds: [...document.querySelectorAll('button[aria-label^="Add to "]')].map((b) => b.getAttribute('aria-label')) }));
        await shot('05-empty-section');
        rec('5-empty', r.nothing.length && r.adds.length ? 'PASS' : 'FAIL', JSON.stringify(r));
      }
    } else if (found) {
      await page.locator('[data-context-row]').first().click();
      await page.waitForTimeout(1500);
      const meas = () => page.evaluate(() => { const b = [...document.querySelectorAll('button[aria-label="Expand panel"],button[aria-label="Collapse panel"]')]; const lab = document.body.innerText.match(/Context entry/); const p = b[0] && b[0].closest('div[class*="flex-col"]'); return { btns: b.map((x) => x.getAttribute('aria-label')), w: p && Math.round(p.getBoundingClientRect().width), vw: innerWidth }; });
      const a = await meas(); await shot('04-context-panel');
      await page.locator('button[aria-label="Expand panel"]').first().click().catch(() => {});
      await page.waitForTimeout(800);
      const b = await meas(); await shot('04-context-panel-expanded');
      rec('4-context', a.btns.includes('Expand panel') && b.w > a.w ? 'PASS' : 'FAIL', JSON.stringify({ a, b }));
    } else rec('4-context', 'FAIL', 'no project with context rows in first 12');
  }
  if (only === '4t') {
    await go('/inbox', 3000);
    await page.getByRole('tab', { name: /tickets/i }).first().click().catch(() => {});
    await page.waitForTimeout(2000);
    await shot('04-tickets-list');
    rec('4t-probe', 'INFO', JSON.stringify(await probe()));
  }
  if (only === '4t') {
    const row = page.locator('button,[role="row"],a').filter({ hasText: /REQ-\d+/ }).first();
    await row.click().catch(() => {}); await page.waitForTimeout(1500);
    const meas = () => page.evaluate(() => { const b = document.querySelector('button[aria-label="Expand panel"]'); let p = b; for (let i = 0; i < 8 && p; i++) { p = p.parentElement; if (p && p.getBoundingClientRect().width > 300) break; } return { has: !!b, w: p && Math.round(p.getBoundingClientRect().width), vw: innerWidth }; });
    const a = await meas(); await shot('04-ticket-panel');
    await page.locator('button[aria-label="Expand panel"]').first().click().catch(() => {}); await page.waitForTimeout(800);
    const b = await meas(); await shot('04-ticket-panel-expanded');
    rec('4-ticket', a.has && b.w > a.w ? 'PASS' : 'FAIL', JSON.stringify({ a, b }));
  }
  if (only === '6') {
    await go('/decisions', 3000);
    const rowBtn = page.locator('[data-decision-row] ').first();
    const n = await rowBtn.count();
    rec('6-rows', 'INFO', n + ' url ' + page.url().replace(BASE, ''));
    await rowBtn.click(); await page.waitForTimeout(1500);
    const u1 = page.url().replace(BASE, ''); await shot('06-peek-open');
    const id = (u1.match(/decision=([^&]+)/) || [])[1];
    const peek = await page.evaluate(() => !!document.querySelector('[aria-label="Decision"],[data-slot="panel"]') || /Decision/.test(document.body.innerText));
    rec('6-open-adds-param', id ? 'PASS' : 'FAIL', u1);
    await page.reload(); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(2500);
    const u2 = page.url().replace(BASE, ''); await shot('06-peek-after-reload');
    const shown = await page.evaluate(() => [...document.querySelectorAll('button[aria-label]')].map((b) => b.getAttribute('aria-label')).filter((x) => /close/i.test(x)));
    rec('6-reload-keeps', /decision=/.test(u2) && shown.length ? 'PASS' : 'FAIL', JSON.stringify({ u2, shown }));
    await page.locator('button[aria-label="Close"]').first().click().catch(() => page.keyboard.press('Escape')); await page.waitForTimeout(1200);
    const u3 = page.url().replace(BASE, ''); await shot('06-peek-closed');
    rec('6-close-removes', !/decision=/.test(u3) ? 'PASS' : 'FAIL', u3);
    // direct deep link
    if (id) { await go('/decisions?decision=' + id, 3000); await shot('06-deeplink'); const ok = await page.evaluate(() => [...document.querySelectorAll('button[aria-label]')].some((b) => /close/i.test(b.getAttribute('aria-label')))); rec('6-deeplink-opens', ok ? 'PASS' : 'FAIL', page.url().replace(BASE, '')); }
  }
  if (only === '7') {
    await go('/settings/members', 3000);
    const name = P + 'team';
    await page.getByLabel('New team name').fill(name);
    await page.getByRole('button', { name: /^Add team$/ }).click();
    await page.waitForTimeout(2000);
    await shot('07-team-created');
    const has = () => page.locator('input[aria-label="Team name"]').evaluateAll((els, n) => els.filter((e) => e.value === n).length, name);
    rec('7-created', (await has()) === 1 ? 'PASS' : 'FAIL', await has());
    const rowOf = () => page.locator('div').filter({ has: page.locator(`input[aria-label="Team name"][value="${name}"]`) }).last();
    const del = rowOf().getByRole('button', { name: 'Delete team' });
    await del.click(); await page.waitForTimeout(800);
    const dlg = await page.getByRole('alertdialog').or(page.getByRole('dialog')).first().innerText().catch(() => 'NONE');
    await shot('07-confirm-dialog');
    rec('7-asks', /Delete/.test(dlg) && (await has()) === 1 ? 'PASS' : 'FAIL', dlg.replace(/\n/g, ' | '));
    await page.getByRole('button', { name: /cancel/i }).first().click().catch(() => page.keyboard.press('Escape')); await page.waitForTimeout(1000);
    rec('7-cancel-keeps', (await has()) === 1 ? 'PASS' : 'FAIL', await has());
    await rowOf().getByRole('button', { name: 'Delete team' }).click(); await page.waitForTimeout(800);
    await page.getByRole('dialog').or(page.getByRole('alertdialog')).first().getByRole('button', { name: /^Delete team$/ }).click(); await page.waitForTimeout(2000);
    await shot('07-after-delete');
    rec('7-confirm-gone', (await has()) === 0 ? 'PASS' : 'FAIL', await has());
  }
  if (only === '8') {
    await go('/settings/members', 3000);
    await page.getByText('Role Member One', { exact: true }).first().click(); await page.waitForTimeout(1500);
    await shot('08-member-panel');
    const r = await page.evaluate(() => { const tx = (re) => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (re.test(n.textContent.trim()) && n.parentElement.getBoundingClientRect().x > 1000) { const g = document.createRange(); g.selectNodeContents(n); return Math.round(g.getBoundingClientRect().x * 10) / 10; } } return null; }; return { title: tx(/^Role Member One$/), email: tx(/^circleai.member1/), role: tx(/^Role$/), workload: tx(/^Open workload$/), remove: tx(/^Remove member$/) }; });
    const ok = r.remove != null && Math.abs(r.remove - r.workload) < 1 && Math.abs(r.remove - r.title) < 1;
    rec('8-remove-x', ok ? 'PASS' : 'FAIL', JSON.stringify(r));
  }
});
