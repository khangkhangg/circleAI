// Verify 3ee03b0 on the Pi. Run one case: ONLY=<id> sh e2e/playwright/run.sh owner zz-verify-3ee03b0.spec
const path = require('path'), fs = require('fs');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-31-pw-29532dc');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-31 ';
const rec = (id, r, note) => console.log('EA', id, r, typeof note === 'string' ? note : JSON.stringify(note).slice(0, 900));
const only = process.env.ONLY;
const run = (id, fn) => test('3ee ' + id, async ({ page }) => {
  if (only && only !== id) test.skip();
  test.setTimeout(300_000);
  page.setDefaultTimeout(20000);
  const shot = (n) => page.screenshot({ path: path.join(OUT, id + '-' + n + '.png') }).catch(() => {});
  const api = async (m, u, b) => page.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {}
    return { s: r.status, t: t.slice(0, 200), j };
  }, [m, u, b]);
  const go = async (u, w = 2500) => {
    await page.goto(BASE + u, { timeout: 120000 });
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(w);
    if (u === '/projects') await page.waitForSelector('[data-project-row]', { timeout: 90000 }).catch(() => {});
  };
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

const listRows = (page) => page.evaluate(() => [...document.querySelectorAll('[data-project-row]')]
  .map((r) => r.getAttribute('data-project-row')));
// Open Alignment and wait until the title or an empty state shows.
const alignment = async (c, q = '', w = 1440) => {
  await c.W(w);
  await c.go('/alignment' + q, 3500);
  await c.page.waitForSelector('h1', { timeout: 30000 }).catch(() => {});
};
const pick = async (page, label, re) => {
  await page.getByRole('combobox', { name: label }).first().click();
  await page.waitForTimeout(500);
  const o = page.getByRole('option', { name: re }).first();
  await o.click();
  await page.waitForTimeout(2000);
};

// 1 title and the four coverage cards
run('alignment-title-cards', async (c) => {
  await alignment(c);
  await c.shot('1');
  const r = await c.page.evaluate(() => {
    const h = document.querySelector('h1');
    const grid = h && [...document.querySelectorAll('div')].find((d) => /grid-cols-4/.test(d.className) && d.children.length === 4);
    return { title: h && h.innerText, heights: grid ? [...grid.children].map((x) => Math.round(x.getBoundingClientRect().height)) : [] };
  });
  c.rec(c.T(/projects serve an objective/i.test(r.title || '') && r.heights.length === 4 && r.heights.every((h) => h <= 80)), r);
});

// 2 tree levels and collapse
run('alignment-tree', async (c) => {
  await alignment(c);
  const levels = () => c.page.evaluate(() => [...new Set([...document.querySelectorAll('[role=treeitem]')].map((e) => +e.getAttribute('aria-level')))].sort());
  const lv = await levels();
  const na = () => c.page.locator('#not-aligned').isVisible().catch(() => false);
  const before = await c.page.locator('[role=treeitem]').count();
  const parent = c.page.locator('[role=treeitem][aria-expanded=true]').first();
  await parent.locator('button[aria-label^="Collapse"]').first().click().catch(() => {});
  await c.page.waitForTimeout(800);
  const after = await c.page.locator('[role=treeitem]').count();
  await c.shot('collapsed');
  const visible = await na();
  c.rec(c.T([1, 2, 3].every((l) => lv.includes(l)) && after < before && visible), { lv, before, after, notAligned: visible });
});

// 3 period dropdown
run('alignment-scope-period', async (c) => {
  await alignment(c);
  await c.page.getByRole('combobox', { name: /Period/i }).first().click();
  await c.page.waitForTimeout(600);
  await c.shot('menu');
  const opts = await c.page.getByRole('option').allInnerTexts();
  c.rec(c.T(opts.length >= 1 && opts.every((o) => /Q[1-4]|quarter/i.test(o)) && !opts.some((o) => /Month|Year|Table/i.test(o))), opts);
});

// 4 Objectives and Team filters narrow the tree and write the URL
run('alignment-filters', async (c) => {
  await alignment(c);
  const n0 = await c.page.locator('[role=treeitem]').count();
  const res = { n0 };
  await c.page.getByRole('button', { name: /^All objectives/ }).first().click().catch(() => {});
  await c.page.waitForTimeout(800);
  await c.page.locator('[role=option],[role=menuitem],[role=menuitemcheckbox],[role=checkbox]').first().click().catch(() => {});
  await c.page.keyboard.press('Escape');
  await c.page.waitForTimeout(2000);
  res.objUrl = /objective=/.test(c.page.url());
  res.n1 = await c.page.locator('[role=treeitem]').count();
  await c.shot('objective');
  await c.go('/alignment', 3000);
  await c.page.getByRole('combobox', { name: /Team/i }).first().click().catch(() => {});
  await c.page.waitForTimeout(500);
  const opts = c.page.getByRole('option');
  if (await opts.count() > 1) await opts.nth(1).click();
  await c.page.waitForTimeout(2000);
  res.teamUrl = /team=/.test(c.page.url());
  res.n2 = await c.page.locator('[role=treeitem]').count();
  await c.shot('team');
  c.rec(c.T(res.objUrl && res.teamUrl && res.n1 <= n0 && res.n2 <= n0 && (res.n1 < n0 || res.n2 < n0)), res);
});

// 5 map view
run('alignment-map', async (c) => {
  await alignment(c, '', 1280);
  const tog = () => c.page.getByRole('button', { name: /^Map$/ }).first();
  await tog().click().catch(() => {});
  await c.page.waitForTimeout(2000);
  await c.shot('1280');
  const cols = await c.page.evaluate(() => document.querySelectorAll('[aria-label="Alignment map"] section[aria-label]').length);
  const url = c.page.url();
  await alignment(c, '', 390);
  const present = await c.page.getByRole('button', { name: /^Map$/ }).count();
  await c.shot('390');
  c.rec(c.T(cols >= 3 && present === 0), { cols, url: url.replace(BASE, ''), toggleAt390: present });
});

// 6 node panel width
run('alignment-panel-widths', async (c) => {
  const res = {};
  for (const [w, k] of [[1440, 'w1440'], [1200, 'w1200'], [1150, 'w1150'], [1000, 'w1000']]) {
    await alignment(c, '', w);
    await c.page.locator('[role=treeitem] button').filter({ hasNotText: /^$/ }).nth(1).click().catch(() => {});
    await c.page.waitForTimeout(1200);
    res[k] = await c.page.evaluate(() => {
      const p = document.querySelector('aside[data-panel], aside[aria-label]');
      if (!p) return null;
      const r = p.getBoundingClientRect(), cs = getComputedStyle(p);
      return { width: Math.round(r.width), pos: cs.position };
    });
    await c.shot(String(w));
  }
  const a = res.w1440, b = res.w1200, o = res.w1000;
  c.rec(c.T(a && b && o && a.width === 440 && b.width === 440 && res.w1150.width === 400 && (o.pos === 'fixed' || o.pos === 'absolute')), res);
});

// 7 Projects sticky block height
run('sticky-height', async (c) => {
  const res = [];
  const h = () => c.page.evaluate(() => {
    const s = [...document.querySelectorAll('div,header')].filter((e) => getComputedStyle(e).position === 'sticky' && e.getBoundingClientRect().top <= 1 && e.getBoundingClientRect().height > 20 && e.querySelector('button'));
    return s.length ? Math.round(Math.max(...s.map((e) => e.getBoundingClientRect().height))) : null;
  });
  for (const w of [1440, 1280, 1024, 768]) {
    await c.W(w, 900);
    await c.go('/projects', 3000);
    const zero = await h();
    // one chip: pick the first objective in the menu
    await c.page.locator('button[aria-label*="objectives"]').first().click().catch(() => {});
    await c.page.waitForTimeout(600);
    await c.page.locator('[role=option],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox]').filter({ hasNotText: /No objective|All objectives/ }).first().click().catch(() => {});
    await c.page.keyboard.press('Escape');
    await c.page.waitForTimeout(2000);
    const one = await h();
    await c.shot('w' + w);
    res.push({ w, zero, one, chips: /objective=/.test(c.page.url()) });
  }
  c.rec(c.T(res.every((x) => x.zero && x.zero <= 120 && x.one && x.one <= 120)), res);
});

// 8 Choose triggers keep readable text
run('dropdown-labels', async (c) => {
  const res = [];
  for (const w of [1024, 768]) {
    await c.W(w, 900);
    await c.go('/projects', 3000);
    const r = await c.page.evaluate(() => [...document.querySelectorAll('[role=combobox]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => {
      const v = e.querySelector('[data-slot=select-value],span') || e;
      return { label: e.getAttribute('aria-label') || '', text: v.innerText.trim(), w: Math.round(e.getBoundingClientRect().width), clip: v.scrollWidth > v.clientWidth + 1 && v.innerText.length >= 1 };
    }));
    await c.shot('w' + w);
    res.push({ w, r });
  }
  c.rec(c.T(res.every((x) => x.r.length && x.r.every((t) => t.text.replace(/[^\p{L}\p{N}]/gu, '').length >= 6 && !t.clip))), res);
});

// 9 'No objective' counts agree
run('no-objective-counts', async (c) => {
  await c.W(1440);
  await c.go('/projects', 3500);
  const t = await c.page.evaluate(() => document.body.innerText);
  const m = t.match(/Showing[^\n]*?(\d+) of (\d+) projects/i) || t.match(/(\d+) of (\d+) projects/i);
  const total = m ? +m[2] : null;
  const head = (t.match(/(\d+) of (\d+) projects serve an objective/i) || [])[2];
  await c.page.locator('button[aria-label*="objectives"]').first().click().catch(() => {});
  await c.page.waitForTimeout(800);
  await c.shot('menu');
  const no = await c.page.locator('[role=option],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox]').filter({ hasText: /No objective/ }).first().innerText().catch(() => '');
  const nc = +(no.match(/(\d+)/) || [])[1];
  // the no-objective count must not exceed the total and the count line must match the headline total
  c.rec(c.T(total && (!head || +head === total) && nc >= 0 && nc <= total), { total, head: head ? +head : null, noObjective: nc, menuText: no.replace(/\s+/g, ' ') });
});

// 10 click under the last block of a doc
run('docs-click-below', async (c) => {
  const title = c.stamp();
  await c.go('/docs', 2500);
  await c.page.getByRole('button', { name: /New (doc|page)|Create/i }).first().click();
  await c.page.waitForTimeout(2000);
  await c.page.getByPlaceholder(/Untitled|Title/i).first().fill(title);
  await c.page.keyboard.press('Enter');
  await c.page.keyboard.type('Intro line');
  await c.page.keyboard.press('Escape');
  await c.page.waitForTimeout(800);
  // Click the scroller, just below the editor
  const pos = await c.page.evaluate(() => {
    const ed = document.querySelector('.ProseMirror');
    let sc = ed && ed.parentElement;
    while (sc && sc !== document.body && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
    if (!sc) return null;
    const e = ed.getBoundingClientRect(), s = sc.getBoundingClientRect();
    return { x: Math.round(s.left + s.width / 2), y: Math.min(Math.round(e.bottom + 40), Math.round(s.bottom - 5)) };
  });
  if (pos) await c.page.mouse.click(pos.x, pos.y);
  await c.page.waitForTimeout(600);
  const inside = await c.page.evaluate(() => !!document.activeElement && !!document.activeElement.closest('.ProseMirror'));
  await c.page.keyboard.press('c');
  await c.page.keyboard.type('Dependencies');
  await c.page.waitForTimeout(800);
  const dialog = await c.page.getByRole('dialog', { name: /New task/i }).count();
  const text = await c.page.locator('.ProseMirror').first().innerText();
  await c.shot('typed');
  c.rec(c.T(inside && dialog === 0 && /cDependencies|Dependencies/.test(text)), { inside, dialog, text: text.slice(0, 80), pos });
  // cleanup: trash, then delete forever
  await c.page.getByRole('button', { name: /More|Actions|\u2026/ }).first().click().catch(() => {});
  await c.page.getByRole('menuitem', { name: /Move to trash/ }).first().click().catch(() => {});
  await c.go('/docs/trash', 2000).catch(() => {});
  await c.page.getByText(title).first().hover().catch(() => {});
  await c.page.getByRole('button', { name: /Delete forever/ }).first().click().catch(() => {});
  await c.page.getByRole('button', { name: /Delete forever/ }).last().click().catch(() => {});
  await c.page.waitForTimeout(1500);
  c.rec('info', 'trash left: ' + (await c.page.getByText(title).count()));
});

const firstProject = async (c) => {
  const r = await c.api('GET', c.S + '/projects?limit=50');
  const items = (r.j && r.j.items) || [];
  return items[0];
};

// 11 Work toolbar has no sideways clip at 390
run('work-toolbar-390', async (c) => {
  const p = await firstProject(c);
  if (!p) return c.rec('NOT TESTED', 'no project');
  const res = [];
  for (const w of [390, 360]) {
    await c.W(w, 844);
    await c.go(`/projects/${p.id}/work`, 3000);
    const r = await c.page.evaluate(() => {
      const tb = document.querySelector('[role=toolbar]') || [...document.querySelectorAll('button')].find((b) => /Filter|Group|Sort|View/.test(b.innerText))?.parentElement;
      if (!tb) return null;
      return { sw: tb.scrollWidth, cw: tb.clientWidth, page: document.documentElement.scrollWidth <= window.innerWidth };
    });
    await c.shot('w' + w);
    res.push({ w, r });
  }
  c.rec(c.T(res.every((x) => x.r && x.r.sw <= x.r.cw && x.r.page)), res);
});

// 12 Chat menu rows are touch size
run('chat-menu-390', async (c) => {
  await c.W(390, 844);
  await c.go('/chat', 3000);
  const trig = c.page.getByRole('button', { name: /More|Actions|Menu|Options|\u2026/ }).first();
  await trig.click().catch(() => {});
  await c.page.waitForTimeout(800);
  await c.shot('menu');
  const hs = await c.page.evaluate(() => [...document.querySelectorAll('[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => Math.round(e.getBoundingClientRect().height)));
  c.rec(c.T(hs.length >= 1 && hs.every((h) => h >= 44)), hs);
});

// 13 Project Home must not say 'No key results' while it is loading
run('home-empty-while-loading', async (c) => {
  const p = await firstProject(c);
  if (!p) return c.rec('NOT TESTED', 'no project');
  await c.W(1440);
  // slow the API so the loading state lasts
  await c.page.route('**/api/v1/**', async (r) => { await new Promise((f) => setTimeout(f, 1500)); r.continue(); });
  const bad = [];
  const sample = async () => {
    const x = await c.page.evaluate(() => ({ t: document.body.innerText, sk: !!document.querySelector('[class*=skeleton],[aria-busy=true],[data-skeleton]') }));
    if (/No key results to look back on yet/.test(x.t) && x.sk) bad.push(Date.now());
    return x;
  };
  await c.page.goto(BASE + `/projects/${p.id}`, { timeout: 120000, waitUntil: 'commit' });
  let seenSkeleton = false;
  for (let i = 0; i < 20; i++) { const x = await sample(); seenSkeleton = seenSkeleton || x.sk; await c.page.waitForTimeout(250); }
  await c.shot('during');
  await c.page.unroute('**/api/v1/**');
  await c.page.waitForTimeout(4000);
  await c.shot('after');
  c.rec(c.T(bad.length === 0), { badSamples: bad.length, seenSkeleton });
});

// 14 Insights cold load time and row cap
run('insights-load', async (c) => {
  await c.W(1440);
  const t0 = Date.now();
  await c.page.goto(BASE + '/insights', { timeout: 120000 });
  await c.page.waitForFunction(() => /\d+ of \d+ projects serve an objective/i.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
  const secs = Math.round((Date.now() - t0) / 100) / 10;
  await c.page.waitForTimeout(1000);
  await c.shot('summary');
  const rows = await c.page.evaluate(() => document.querySelectorAll('tbody tr, [role=row], [data-project-row]').length);
  const more = await c.page.getByRole('button', { name: /Show more/ }).count();
  const txt = await c.page.evaluate(() => (document.body.innerText.match(/\d+ of \d+ projects serve an objective/i) || [])[0]);
  c.rec(c.T(!!txt && secs <= 25 && rows <= 50), { seconds: secs, summary: txt, rows, showMore: more });
});

// 15 Board add form lines up with the cards (creates nothing, closes with Esc)
run('work-board-add-form', async (c) => {
  const res = [];
  for (const w of [1440, 390]) {
    await c.W(w, 900);
    await c.go('/projects/01a2701f-b15d-7290-bedb-e53ebc9fc08b/work?view=board', 3500);
    await c.page.locator('[data-board-column]').first().waitFor({ timeout: 30000 }).catch(() => {});
    await c.page.locator('[data-board-column]').first().getByRole('button', { name: /^New task in/ }).click().catch(() => {});
    await c.page.waitForTimeout(800);
    const r = await c.page.evaluate(() => {
      const col = document.querySelector('[data-board-column]');
      const form = col && col.querySelector('form');
      if (!form) return null;
      const L = (e) => e && Math.round(e.getBoundingClientRect().left);
      const Wd = (e) => e && Math.round(e.getBoundingClientRect().width);
      const input = form.querySelector('input[name=title]');
      const tpl = [...form.querySelectorAll('button')].find((b) => /Template/.test(b.getAttribute('aria-label') || b.textContent));
      const add = [...form.querySelectorAll('button')].find((b) => /^Add$/.test(b.textContent.trim()));
      const card = col.querySelector('[data-board-card]') || form;
      return { cardLeft: L(card), cardW: Wd(card), colW: Wd(col.querySelector('[data-board-list]')), formLeft: L(form), inputLeft: L(input), inputW: Wd(input), tplLeft: L(tpl), addLeft: L(add), hasCard: !!col.querySelector('[data-board-card]') };
    });
    await c.shot('w' + w);
    await c.page.keyboard.press('Escape');
    await c.page.waitForTimeout(400);
    res.push({ w, r });
  }
  c.rec(c.T(res.every((x) => x.r && [x.r.inputLeft, x.r.tplLeft, x.r.addLeft].every((l) => Math.abs(l - x.r.cardLeft) <= 2) && Math.abs(x.r.inputW - x.r.cardW) <= 2)), res);
});
