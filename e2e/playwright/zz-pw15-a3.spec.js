// pw15 A3: how long the strip and lane take after a points edit in the peek, and pill dimming with a slowed load call
const { test, R, S, go, shot, as, seed, teardown, plan, stripText, laneText, watch, pts, T } = require('./zz-pw15-lib');
test.describe.configure({ mode: 'serial' });
test.setTimeout(1_200_000);
test.beforeAll(async ({ browser }) => { await seed(browser); });
test.afterAll(async ({ browser }) => { await teardown(browser, 'pw15-a3'); });
test('admin board 3', async ({ browser }) => {
  await as(browser, 'admin', async (p) => {
    await plan(p);
    const board = `/projects/${S.pid}/work?view=board`;
    await go(p, board + '&group=owner');
    const sb = await stripText(p, S.names.a); const lb = await laneText(p, S.full.m1);
    await p.getByText(T('m2'), { exact: true }).first().click(); await p.waitForTimeout(1500);
    await p.getByText('No points', { exact: true }).first().click(); await p.waitForTimeout(400);
    await p.keyboard.type('8'); await p.keyboard.press('Enter');
    const w = await watch(p, S.full.m1, sb, lb, 25000); await shot(p, '1440-13-points-25s');
    R('admin', 'N10-04 points edit in the peek, wait up to 25 s', w.ds !== null && w.ds <= 3000 && w.dl !== null && w.dl <= 3000 ? 'pass' : 'fail', `strip ${w.ds} ms, lane ${w.dl} ms (null = no change in 25 s)`);
    await p.keyboard.press('Escape');
    await go(p, board);
    const reqs = []; p.on('request', (r) => { if (r.url().includes('/api/')) reqs.push(r.method() + ' ' + r.url().replace(/^.*\/api\/v1/, '').slice(0, 90)); });
    await p.getByRole('button', { name: /All projects/i }).first().click(); await p.waitForTimeout(2500);
    const key = reqs.find((u) => /load|capacity/i.test(u));
    R('admin', 'N12-02 requests after toggle', 'info', reqs.join(' ; ').slice(0, 400));
    if (!key) return;
    await p.route(/load|capacity/i, async (route) => { await new Promise((r) => setTimeout(r, 2500)); await route.continue().catch(() => {}); });
    await p.evaluate((n) => {
      window.__min = 1;
      const box = () => { const e = [...document.querySelectorAll('main *')].find((x) => x.children.length === 0 && /load this week/i.test(x.textContent)); let a = e; for (let i = 0; i < 8 && a && !a.innerText.includes(n); i++) a = a.parentElement; return a; };
      const tick = () => { const c = box(); if (c) for (const e of c.querySelectorAll('*')) if (/\d+\s*\/\s*\d+|Free/.test(e.innerText || '') && (e.innerText || '').length < 40) for (let a = e; a && a !== c.parentElement; a = a.parentElement) window.__min = Math.min(window.__min, +getComputedStyle(a).opacity); window.__raf = requestAnimationFrame(tick); };
      tick();
    }, S.names.a);
    await p.getByRole('button', { name: /This project/i }).first().click();
    await p.waitForTimeout(900); await shot(p, '1440-14-toggle-slow-load'); await p.waitForTimeout(3500);
    const min = await p.evaluate(() => { cancelAnimationFrame(window.__raf); return window.__min; });
    R('admin', 'N12-02 pills dim during a slow load', min < 1 ? 'pass' : 'fail', `min pill opacity ${min} with the load call held 2.5 s`);
  });
});
