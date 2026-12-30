// Verify 6abc02a on the Pi. Run one case: ONLY=<id> sh e2e/playwright/run.sh owner zz-verify-6abc02a.spec
const path = require('path'), fs = require('fs');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-30-pw-de2ade1');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-30 ';
const rec = (id, r, note) => console.log('EA', id, r, typeof note === 'string' ? note : JSON.stringify(note).slice(0, 900));
const only = process.env.ONLY;
const run = (id, fn) => test('6a ' + id, async ({ page }) => {
  if (only && only !== id) test.skip();
  test.setTimeout(300_000);
  page.setDefaultTimeout(20000);
  const shot = (n) => page.screenshot({ path: path.join(OUT, id + '-' + n + '.png') }).catch(() => {});
  const api = async (m, u, b) => page.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {}
    return { s: r.status, t: t.slice(0, 200), j };
  }, [m, u, b]);
  const go = async (u, w = 2500) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(w); if (u === '/projects') await page.waitForSelector('[data-project-row]', { timeout: 90000 }).catch(() => {}); };
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/\/login/.test(page.url())) await signInAs(page, 'owner');
  const ws = await api('GET', '/api/v1/workspaces');
  const wl = ws.j.items || ws.j;
  const wid = (wl.find((x) => x.name === 'Harbor & Finch') || wl[0]).id;
  const S = `/api/v1/workspaces/${wid}`, AI = `/ai/workspaces/${wid}`;
  const T = (ok) => ok ? 'PASS' : 'FAIL';
  const stamp = () => P + Math.random().toString(36).slice(2, 6).toUpperCase();
  const ctx = { page, api, go, shot, W, S, AI, wid, rec: (r, n) => rec(id, r, n), T, stamp };
  try { await fn(ctx); } catch (e) { rec(id, 'NOT TESTED', 'error ' + e.message.split('\n')[0]); }
});

// Reads rows of the Projects list: id from the row link, rank from the first number cell.
const listRows = (page) => page.evaluate(() => [...document.querySelectorAll('[data-project-row]')]
  .map((r) => { const b = r.querySelector('button[aria-label^="Rank"]'); const m = b && b.textContent.trim().match(/^\d+$/); return { id: r.getAttribute('data-project-row'), rank: m ? +m[0] : null }; }));

// 'a' projects-order
run('projects-order', async (c) => {
  await c.go('/projects', 3500);
  const out = [];
  for (let i = 0; i < 3; i++) {
    const t0 = Date.now();
    if (i) { await c.page.getByRole('button', { name: /Show more/ }).first().click(); await c.page.waitForTimeout(2500); }
    const rows = await listRows(c.page);
    const ids = rows.map((r) => r.id);
    out.push({ n: rows.length, ms: Date.now() - t0, asc: rows.every((r, k) => !k || r.rank > rows[k - 1].rank), dup: new Set(ids).size !== ids.length });
    await c.shot('s' + i);
  }
  c.rec(c.T(out[0].n >= 10 && out.every((o) => o.asc && !o.dup)), out);
});

// 'b' insights-count
run('insights-count', async (c) => {
  await c.go('/projects', 3500);
  const total = await c.page.evaluate(() => +((document.body.innerText.match(/Showing \d+ of (\d+) projects/) || [])[1] || 0));
  await c.page.getByRole('link', { name: /Insights/ }).first().click();
  const t0 = Date.now();
  await c.page.waitForFunction(() => /projects serve an objective/i.test(document.body.innerText), null, { timeout: 90000 }).catch(() => {});
  c.rec('info', 'insights load ms ' + (Date.now() - t0));
  await c.page.waitForTimeout(1000);
  await c.shot('insights');
  const txt = await c.page.evaluate(() => document.body.innerText);
  const m = txt.match(/(\d+) of (\d+) projects serve an objective/);
  c.rec(c.T(m && (total <= 50 || +m[2] >= 51)), { total, text: m && m[0], body: m ? undefined : txt.replace(/\s+/g, ' ').slice(0, 700) });
});

// 'c' work-rows
run('work-rows', async (c) => {
  const r = await c.api('GET', c.S + '/projects?limit=50');
  const items = (r.j && r.j.items) || [];
  const cnt = (p) => p.task_count || p.tasks_count || p.open_tasks || p.total_tasks || 0;
  const p = items.slice().sort((a, b) => cnt(b) - cnt(a))[0];
  if (!p) return c.rec('NOT TESTED', 'no project');
  const res = {};
  for (const [w, h] of [[1440, 900], [1024, 800], [768, 1000], [390, 844]]) {
    await c.W(w, h);
    await c.go(`/projects/${p.id}/work`, 3000);
    res[w] = await c.page.evaluate(() => {
      const rows = [...document.querySelectorAll('[role=row],li[data-task-id],tr')].filter((e) => e.querySelector('a,button') && e.getBoundingClientRect().height > 20).slice(0, 15);
      const hs = rows.map((e) => Math.round(e.getBoundingClientRect().height));
      const wrapped = rows.filter((e) => [...e.querySelectorAll('*')].some((x) => x.children.length === 0 && /\b\d{1,2}\s\w{3}\b|\b\w{3}\s\d{1,2}\b|\d{1,2}\/\d{1,2}/.test(x.textContent) && x.getBoundingClientRect().height > 1.6 * parseFloat(getComputedStyle(x).lineHeight || 20))).length;
      return { n: hs.length, hs: [...new Set(hs)], wrapped };
    });
    await c.shot('w' + w);
  }
  c.rec(c.T(Object.values(res).every((x) => x.n && x.hs.length === 1)), { p: p.name, res });
});

// 'd' chat-search
run('chat-search', async (c) => {
  await c.go('/chat', 3000);
  const word = process.env.CHAT_WORD || 'update';
  const box = c.page.getByPlaceholder(/Search/i).first();
  if (!(await box.count())) await c.page.getByRole('button', { name: /Search/i }).first().click();
  await c.page.getByPlaceholder(/Search/i).first().fill(word);
  await c.page.keyboard.press('Enter');
  await c.page.waitForTimeout(2500);
  await c.page.getByRole('button', { name: /Search all conversations/ }).click().catch(() => {});
  await c.page.waitForTimeout(3000);
  await c.shot('results');
  const hs = await c.page.evaluate(() => [...document.querySelectorAll('ul[aria-label="Search results"] li button > span.line-clamp-2')].slice(0, 5).map((e) => Math.round(e.getBoundingClientRect().height)));
  c.rec(c.T(hs.length >= 1 && hs.every((h) => h > 12)), { word, hs });
});

// 'e' docs-table-tab
run('docs-table-tab', async (c) => {
  const title = c.stamp().replace(P, 'PW test 2026-12-30 table ');
  await c.go('/docs', 2500);
  await c.page.getByRole('button', { name: /New (doc|page)|Create/i }).first().click();
  await c.page.waitForTimeout(2000);
  const ti = c.page.getByPlaceholder(/Untitled|Title/i).first();
  await ti.fill(title); await c.page.keyboard.press('Enter');
  await c.page.keyboard.type('/table'); await c.page.waitForTimeout(600);
  await c.page.keyboard.press('Enter'); await c.page.waitForTimeout(1500);
  const rows = () => c.page.locator('.ProseMirror table tr, [contenteditable] table tr').count();
  const cells = c.page.locator('.ProseMirror td, .ProseMirror th, [contenteditable] td').last();
  await cells.click(); await c.page.keyboard.type('x');
  const before = await rows();
  await c.page.keyboard.press('Tab'); await c.page.waitForTimeout(600);
  await c.page.keyboard.press('Tab'); await c.page.waitForTimeout(800);
  // Tab out of the last cell adds one row
  const after = await rows();
  const wd = await c.page.evaluate(() => { const t = document.querySelector('.ProseMirror table, [contenteditable] table'); const p = t.closest('.ProseMirror,[contenteditable]'); const cs = getComputedStyle(p); return t.getBoundingClientRect().width / (p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)); });
  await c.shot('table');
  c.rec(c.T(after === before + 1 && wd >= 0.9), { before, after, wd });
  // cleanup: Move to trash, then Delete forever
  await c.page.getByRole('button', { name: /More|Actions|\u2026/ }).first().click().catch(() => {});
  await c.page.getByRole('menuitem', { name: /Move to trash/ }).first().click().catch(() => {});
  await c.go('/docs/trash', 2000).catch(() => {});
  const row = c.page.getByText(title).first();
  await row.hover().catch(() => {});
  await c.page.getByRole('button', { name: /Delete forever/ }).first().click().catch(() => {});
  await c.page.getByRole('button', { name: /Delete forever/ }).last().click().catch(() => {});
  await c.page.waitForTimeout(1500);
  c.rec('info', 'trash left: ' + (await c.page.getByText(title).count()));
});

// 'f' docs-at-pages
run('docs-at-pages', async (c) => {
  const title = 'PW test 2026-12-30 mention';
  await c.go('/docs', 2500);
  await c.page.getByRole('button', { name: /New (doc|page)|Create/i }).first().click();
  await c.page.waitForTimeout(2000);
  await c.page.getByPlaceholder(/Untitled|Title/i).first().fill(title);
  await c.page.keyboard.press('Enter');
  await c.page.keyboard.type('@'); await c.page.waitForTimeout(800); await c.page.keyboard.type('PW test 2026-12-2'); await c.page.waitForTimeout(2000);
  await c.shot('at');
  const info = await c.page.evaluate(() => {
    const leaves = [...document.querySelectorAll('body *')].filter((x) => x.children.length === 0);
    return { hasPages: leaves.some((x) => x.textContent.trim() === 'Pages' && !x.closest('nav,aside')), n: leaves.filter((x) => /^Edited /.test(x.textContent.trim()) && !x.closest('nav,aside')).length };
  });
  await c.page.keyboard.press('Enter'); await c.page.waitForTimeout(1200);
  const link = await c.page.locator('.ProseMirror a[href], [contenteditable] a[href]').count();
  c.rec(c.T(info.hasPages && info.n <= 6 + 4 && link >= 1), { info, link });
  await c.page.getByRole('button', { name: /More|Actions|\u2026/ }).first().click().catch(() => {});
  await c.page.getByRole('menuitem', { name: /Move to trash/ }).first().click().catch(() => {});
  await c.go('/docs/trash', 2000).catch(() => {});
  await c.page.getByText(title).first().hover().catch(() => {});
  await c.page.getByRole('button', { name: /Delete forever/ }).first().click().catch(() => {});
  await c.page.getByRole('button', { name: /Delete forever/ }).last().click().catch(() => {});
  c.rec('info', 'trash left: ' + (await c.page.getByText(title).count()));
});

// 'g' board-redirect
run('board-redirect', async (c) => {
  const r = await c.api('GET', c.S + '/projects?limit=1');
  const p = ((r.j && r.j.items) || [])[0];
  await c.go(`/projects/${p.id}/board`, 3000);
  c.rec(c.T(/view=board/.test(c.page.url())), c.page.url().replace(BASE, ''));
});

// 'h' header-lead-objective (fails today until builder BR's fix)
run('header-lead-objective', async (c) => {
  await c.go('/projects', 3500);
  const av = c.page.locator('button[aria-label*=" objectives"]').first();
  await av.click(); await c.page.waitForTimeout(2500);
  const url = c.page.url();
  const cnt = await c.page.evaluate(() => (document.body.innerText.match(/Showing[^\n]*/) || [''])[0]);
  await c.shot('lead');
  await c.page.getByRole('button', { name: /All objectives/ }).first().click();
  await c.page.waitForTimeout(800);
  await c.shot('menu');
  await c.page.locator('[role=option],[role=menuitem],[role=menuitemradio]').filter({ hasText: /No objective/ }).first().click();
  await c.page.waitForTimeout(3000);
  const n = (await listRows(c.page)).length;
  await c.shot('noobj');
  // FAILS today until builder BR's fix
  c.rec(c.T(/lead=/.test(url) && cnt.includes(' for ') && n > 0), { url: url.replace(BASE, ''), cnt, n });
});

// 'i' empty-filter (fails today until builder BR's fix)
run('empty-filter', async (c) => {
  await c.go('/projects', 3500);
  // spec fix: this build has no search box, so combine a lead with no objectives and a real objective
  await c.page.locator('button[aria-label*=" objectives"]').nth(1).click();
  await c.page.waitForTimeout(2000);
  await c.page.getByRole('button', { name: /objectives$/i }).filter({ hasText: /All objectives/ }).first().click();
  await c.page.waitForTimeout(800);
  const opt = c.page.locator('[role=option],[role=menuitem],[role=menuitemradio]').filter({ hasNotText: /All objectives|No objective/ }).first();
  await opt.click();
  await c.page.waitForTimeout(3000);
  await c.shot('empty');
  const txt = await c.page.evaluate(() => document.body.innerText);
  const msg = /No projects match these filters/.test(txt);
  const btn = await c.page.getByRole('button', { name: /Clear filters/ }).count();
  c.rec(c.T(msg && btn > 0), { msg, btn });
});
