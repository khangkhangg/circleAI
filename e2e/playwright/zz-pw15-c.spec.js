// pw15 C: Who picker scope, Timeline chips, List headers, strip above List and Timeline, Home Most loaded, drag caption (N10-08, N12-03, N12-07, N11-07)
const { test, R, S, go, shot, as, seed, teardown, plan, stripText, pts, card, T, body } = require('./zz-pw15-lib');
test.describe.configure({ mode: 'serial' });
test.setTimeout(1_200_000);
test.beforeAll(async ({ browser }) => { await seed(browser); });
test.afterAll(async ({ browser }) => { await teardown(browser, 'pw15-c'); });
const labelY = (p) => p.evaluate(() => { const e = [...document.querySelectorAll('main *')].find((x) => x.children.length === 0 && /load this week/i.test(x.textContent)); return e ? Math.round(e.getBoundingClientRect().top) : null; });
test('admin views', async ({ browser }) => {
  await as(browser, 'admin', async (p) => {
    await plan(p);
    const w = `/projects/${S.pid}/work`;
    // N10-08 Who picker
    await go(p, w + '?view=board');
    await p.getByRole('button', { name: /^Who/i }).first().click(); await p.waitForTimeout(800); await shot(p, '1440-20-who-picker');
    const rows = await p.evaluate(() => [...document.querySelectorAll('[role=menuitemcheckbox],[role=menuitem],[role=option],[role=checkbox],[role=listbox] label,[role=menu] label')].map((e) => (e.textContent + ' | ' + (e.getAttribute('aria-label') || '') + ' | ' + (e.getAttribute('title') || '')).replace(/\s+/g, ' ').slice(0, 110)));
    R('admin', 'N10-08 Who picker rows carry the scope', rows.length && rows.every((r) => /this project|all projects|in this project|project/i.test(r)) ? 'pass' : 'fail', `rows=${rows.length} ${rows.join(' ## ').slice(0, 450)}`);
    await p.keyboard.press('Escape');
    // N12-03 Timeline
    await go(p, w + '?view=timeline'); await shot(p, '1440-21-timeline');
    const ty = await labelY(p);
    const chips = await p.evaluate((y) => [...document.querySelectorAll('main *')].filter((e) => e.children.length === 0 && e.getBoundingClientRect().top > y + 40 && /^((Role|Maya) \w\.?|Maya|[A-Z]{2})$/.test(e.textContent.trim())).map((e) => e.textContent.trim()), ty || 0);
    const firstTask = await p.evaluate(() => { const e = [...document.querySelectorAll('main *')].find((x) => x.children.length === 0 && /PW test 2026-12-27/.test(x.textContent)); return e ? Math.round(e.getBoundingClientRect().top) : null; });
    R('admin', 'N12-03 Timeline owner chips', chips.length && chips.every((c) => /^(Role [A-Z]\.|Maya O?\.?|Maya)$/.test(c)) ? 'pass' : 'fail', `chips=${[...new Set(chips)].join('|')} (n=${chips.length})`);
    R('admin', 'N12-03 strip above Timeline', ty !== null && (firstTask === null || ty < firstTask) ? 'pass' : 'fail', `strip label y=${ty} first task y=${firstTask}`);
    // List
    await go(p, w + '?view=list&group=owner'); await shot(p, '1440-22-list-owner');
    const ly = await labelY(p); const lt = await body(p);
    const hdr = lt.match(/\d+ open, \d+ overdue, \d+ pts/g) || [];
    const first = await p.evaluate(() => { const e = [...document.querySelectorAll('main *')].find((x) => x.children.length === 0 && /PW test 2026-12-27/.test(x.textContent)); return e ? Math.round(e.getBoundingClientRect().top) : null; });
    R('admin', 'N12-03 List group header', hdr.length >= 2 ? 'pass' : 'fail', `headers=${hdr.join(' ; ')} | ${lt.slice(lt.indexOf('Maya'), lt.indexOf('Maya') + 160)}`);
    R('admin', 'N12-03 strip above List', ly !== null && (first === null || ly < first) ? 'pass' : 'fail', `strip label y=${ly} first task y=${first}`);
    // N12-07 Home
    await go(p, `/projects/${S.pid}`); await shot(p, '1440-23-project-home');
    const ht = await body(p); const ml = (/Most loaded[\s\S]{0,160}/.exec(ht) || [''])[0].replace(/\s+/g, ' ');
    const mr = (/Most room[\s\S]{0,160}/.exec(ht) || [''])[0].replace(/\s+/g, ' ');
    R('admin', 'N12-07 Home Most loaded', 'info', `board strip Maya 12/10 (over capacity) | Home: ${ml} || ${mr}`);
    // N11-07 drag caption
    await go(p, w + '?view=board&group=owner');
    const lane = (n) => p.locator('xpath=//button[@aria-expanded][not(ancestor::nav)]').filter({ hasText: n }).first();
    const bb = await card(p, 'm1').boundingBox(); const tb = await lane(S.full.m2).boundingBox().catch(() => null);
    if (!bb || !tb) R('admin', 'N11-07 drag caption names', 'not tested', `card=${!!bb} lane=${!!tb}`);
    else {
      await p.mouse.move(bb.x + 100, bb.y + 20); await p.mouse.down(); await p.mouse.move(bb.x + 100, bb.y + 5, { steps: 5 });
      await p.mouse.move(tb.x + 100, tb.y + tb.height / 2 + 30, { steps: 40 }); await p.waitForTimeout(500); await shot(p, '1440-24-drag-caption');
      const cap = await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => /^Assign .*/i.test(e.textContent.trim()) && e.children.length === 0).map((e) => e.textContent.trim().slice(0, 120)));
      R('admin', 'N11-07 drag caption names the people', cap.length ? 'info' : 'fail', cap.join(' | '));
      await p.mouse.up(); await p.waitForTimeout(1200);
      await p.getByRole('button', { name: 'Undo' }).first().click().catch(() => {}); await p.waitForTimeout(1200);
    }
  });
});
