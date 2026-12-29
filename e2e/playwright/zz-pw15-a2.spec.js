// pw15 A2: counting recheck, points edit through the peek, scope toggle dimming (N10-03, N10-04, N12-02)
const { test, R, S, go, shot, as, seed, teardown, plan, stripText, laneText, watch, pts, T } = require('./zz-pw15-lib');
test.describe.configure({ mode: 'serial' });
test.setTimeout(1_200_000);
test.beforeAll(async ({ browser }) => { await seed(browser); });
test.afterAll(async ({ browser }) => { await teardown(browser, 'pw15-a2'); });
test('admin board 2', async ({ browser }) => {
  await as(browser, 'admin', async (p) => {
    await plan(p);
    const board = `/projects/${S.pid}/work?view=board`;
    await go(p, board);
    const s0 = await stripText(p, S.names.a);
    const g = [pts(s0, S.names.a), pts(s0, S.names.m1), pts(s0, 'Maya'), pts(s0, S.names.m2)];
    R('admin', 'N10-03 counting recheck', g.join() === '4,3,12,0' ? 'pass' : 'fail', `Role A. ${g[0]} (exp 3+0+1=4), Role O. ${g[1]} (exp 2+1 overdue=3), Maya ${g[2]} (exp 12+0=12), Role T. ${g[3]} (exp 0); undated Todo 0, Backlog 0, In Progress 1, overdue no points 1 | ${s0.slice(0, 200)}`);
    await go(p, board + '&group=owner');
    const sb = await stripText(p, S.names.a); const lb = await laneText(p, S.full.m1);
    await p.getByText(T('m2'), { exact: true }).first().click(); await p.waitForTimeout(1500);
    await p.getByText('No points', { exact: true }).first().click(); await p.waitForTimeout(400);
    await p.keyboard.type('8'); const t0 = Date.now(); await p.keyboard.press('Enter');
    const w = await watch(p, S.full.m1, sb, lb); await p.waitForTimeout(500); await shot(p, '1440-11-after-points');
    const s2 = await stripText(p, S.names.a);
    R('admin', 'N10-04 points edit in the peek updates strip and lane within 3 s', w.ds !== null && w.ds <= 3000 && w.dl !== null && w.dl <= 3000 ? 'pass' : 'fail', `strip ${w.ds} ms, lane ${w.dl} ms; Role O. ${pts(sb, S.names.m1)}->${pts(s2, S.names.m1)} (exp 3->10); lane: ${lb} -> ${await laneText(p, S.full.m1)}`);
    await p.keyboard.press('Escape');
    // N12-02 dimming: sample opacity every frame around the toggle click
    await go(p, board);
    await p.evaluate((n) => {
      window.__min = 1; window.__busy = false;
      const box = () => { const e = [...document.querySelectorAll('main *')].find((x) => x.children.length === 0 && /load this week/i.test(x.textContent)); let a = e; for (let i = 0; i < 8 && a && !a.innerText.includes(n); i++) a = a.parentElement; return a; };
      const tick = () => { const c = box(); if (c) { if (c.getAttribute('aria-busy') === 'true' || c.querySelector('[aria-busy=true]')) window.__busy = true; for (const e of c.querySelectorAll('*')) if (/\d+\s*\/\s*\d+|Free/.test(e.innerText || '') && (e.innerText || '').length < 40) { for (let a = e; a && a !== c.parentElement; a = a.parentElement) window.__min = Math.min(window.__min, +getComputedStyle(a).opacity); } } window.__raf = requestAnimationFrame(tick); };
      tick();
    }, S.names.a);
    await p.getByRole('button', { name: /All projects/i }).first().click();
    await p.waitForTimeout(80); await shot(p, '1440-12-toggle-80ms'); await p.waitForTimeout(3000);
    const r = await p.evaluate(() => { cancelAnimationFrame(window.__raf); return { min: window.__min, busy: window.__busy }; });
    const l2 = await p.evaluate(() => { const e = [...document.querySelectorAll('main *')].find((x) => x.children.length === 0 && /load this week/i.test(x.textContent)); return e ? e.textContent.trim() : null; });
    R('admin', 'N12-02 label after toggle and pills dim during load', l2 === 'All projects, load this week' && (r.min < 1 || r.busy) ? 'pass' : 'fail', `label="${l2}" min pill opacity=${r.min} aria-busy=${r.busy}`);
  });
});
