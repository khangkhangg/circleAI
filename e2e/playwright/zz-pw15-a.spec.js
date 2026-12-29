// pw15 A: counting, edit timing, Group by menu, scope toggle (N10-03, N10-04, N12-01, N12-02) as admin at 1440
const { test, R, S, go, shot, as, seed, teardown, plan, stripText, laneText, watch, pts, card, avatar, T } = require('./zz-pw15-lib');
test.describe.configure({ mode: 'serial' });
test.setTimeout(1_200_000);
test.beforeAll(async ({ browser }) => { await seed(browser); });
test.afterAll(async ({ browser }) => { await teardown(browser, 'pw15-a'); });
test('admin board', async ({ browser }) => {
  await as(browser, 'admin', async (p) => {
    await plan(p);
    const board = `/projects/${S.pid}/work?view=board`;
    await go(p, board); await shot(p, '1440-1-board');
    const s0 = await stripText(p, S.names.a);
    const g = { a: pts(s0, S.names.a), m1: pts(s0, S.names.m1), y: pts(s0, S.names.y), m2: pts(s0, S.names.m2) };
    R('admin', 'N10-03 counting', g.a === 4 && g.m1 === 3 && g.y === 12 && g.m2 === null && /Free/i.test(s0) ? 'pass' : 'fail', `strip a=${g.a} (exp 3+0+1=4) m1=${g.m1} (exp 2+1=3) Maya=${g.y} (exp 12+0=12) m2=${g.m2} (exp none, Free) strip=${s0.slice(0, 300)}`);
    const label = await p.evaluate(() => { const e = [...document.querySelectorAll('main *')].find((x) => x.children.length === 0 && /load this week/i.test(x.textContent)); return e ? e.textContent.trim() : null; });
    R('admin', 'N12-02 label before toggle', label === 'This project, load this week' ? 'pass' : 'fail', String(label));
    // N10-04 reassign a1 (3 pts) admin -> m2
    await go(p, board + '&group=owner'); await shot(p, '1440-2-lanes-before');
    const sb = await stripText(p, S.names.a); const lb = await laneText(p, S.full.m2); const la = await laneText(p, S.full.a);
    await avatar(p, 'a1').click(); await p.waitForTimeout(700);
    const t0 = Date.now(); await p.locator('[role=option]').filter({ hasText: S.full.m2 }).first().click().catch(() => {});
    const w1 = await watch(p, S.full.m2, sb, lb); await p.waitForTimeout(500);
    await shot(p, '1440-3-after-reassign');
    const s1 = await stripText(p, S.names.a);
    R('admin', 'N10-04 reassign updates strip and lane within 3 s', w1.ds !== null && w1.ds <= 3000 && w1.dl !== null && w1.dl <= 3000 ? 'pass' : 'fail', `strip ${w1.ds} ms, lane ${w1.dl} ms (click+${Date.now() - t0 - 0} total); admin ${pts(sb, S.names.a)}->${pts(s1, S.names.a)} (exp 4->1) m2 ${pts(sb, S.names.m2)}->${pts(s1, S.names.m2)} (exp none->3); lane m2: ${lb} -> ${await laneText(p, S.full.m2)}`);
    // points in the peek: m2 (overdue, no points) -> 8, m1 should go 3 -> 10
    const sb2 = await stripText(p, S.names.a); const lb2 = await laneText(p, S.full.m1);
    await p.getByText(T('m2'), { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(1500);
    const pin = p.locator('[role=dialog] input[aria-label*="oint" i], [role=dialog] input[aria-label*="stimate" i], aside input[aria-label*="oint" i], aside input[aria-label*="stimate" i]').first();
    await shot(p, '1440-4-peek');
    if (await pin.count()) {
      await pin.fill('8'); await pin.press('Enter'); await p.keyboard.press('Tab');
      const w2 = await watch(p, S.full.m1, sb2, lb2);
      await p.waitForTimeout(500); await shot(p, '1440-5-after-points');
      const s2 = await stripText(p, S.names.a);
      R('admin', 'N10-04 points edit updates strip and lane within 3 s', w2.ds !== null && w2.ds <= 3000 && w2.dl !== null && w2.dl <= 3000 ? 'pass' : 'fail', `strip ${w2.ds} ms, lane ${w2.dl} ms; m1 ${pts(sb2, S.names.m1)}->${pts(s2, S.names.m1)} (exp 3->10)`);
    } else R('admin', 'N10-04 points edit updates strip and lane within 3 s', 'not tested', 'no points input in the peek');
    await p.keyboard.press('Escape'); await p.waitForTimeout(600);
    // N12-01 Group by
    await go(p, board);
    const gb = p.getByRole('button', { name: /Group by/i }).first();
    await gb.click(); await p.waitForTimeout(500); await shot(p, '1440-6-groupby-open');
    await p.getByRole('menuitem', { name: /Owner/i }).or(p.getByRole('option', { name: /Owner/i })).or(p.getByRole('menuitemradio', { name: /Owner/i })).first().click().catch(() => {});
    await p.waitForTimeout(900);
    const open = await p.locator('[role=menu], [role=listbox]').filter({ hasText: /Owner/ }).count();
    await shot(p, '1440-7-groupby-after-owner');
    await p.getByText(T('a2'), { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(1200);
    const peek = await p.locator('[role=dialog], aside[aria-label]').count(); const url = p.url();
    await shot(p, '1440-8-click-after-menu');
    R('admin', 'N12-01 Group by closes after Owner and next click works', open === 0 && (peek > 0 || /task=/.test(url)) ? 'pass' : 'fail', `menus open=${open} peek=${peek} url=${url.slice(-60)} grouped=${/group=owner/.test(url)}`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(500);
    // N12-02 toggle
    await go(p, board);
    const tg = p.getByRole('button', { name: /All projects/i }).or(p.getByRole('switch', { name: /All projects/i })).or(p.getByRole('checkbox', { name: /All projects/i })).first();
    const have = await tg.count();
    if (!have) R('admin', 'N12-02 All projects toggle', 'fail', 'toggle not found');
    else {
      await tg.click(); let dim = null; const pillOp = () => p.evaluate((n) => { const e = [...document.querySelectorAll('main *')].filter((x) => x.children.length < 4 && x.innerText && x.innerText.includes(n) && x.innerText.length < 80)[0]; let m = 1; for (let a = e, i = 0; a && i < 6; a = a.parentElement, i++) m = Math.min(m, +getComputedStyle(a).opacity); return m; }, S.names.a);
      for (let i = 0; i < 15 && dim === null; i++) { const o = await pillOp(); if (o < 1) dim = o; await p.waitForTimeout(80); }
      await shot(p, '1440-9-toggle-loading'); await p.waitForTimeout(3500); await shot(p, '1440-10-all-projects');
      const l2 = await p.evaluate(() => { const e = [...document.querySelectorAll('main *')].find((x) => x.children.length === 0 && /load this week/i.test(x.textContent)); return e ? e.textContent.trim() : null; });
      R('admin', 'N12-02 label after toggle and pills dim', l2 === 'All projects, load this week' && dim !== null ? 'pass' : 'fail', `label="${l2}" dim opacity=${dim}`);
      await p.getByRole('button', { name: /This project/i }).or(p.getByRole('switch')).first().click().catch(() => {}); await p.waitForTimeout(1500);
    }
  });
});
