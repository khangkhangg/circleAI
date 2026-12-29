// pw15 D: drag caption on a tall viewport (N11-07), member1 strip and picker (N10-03)
const { test, R, S, go, shot, as, seed, teardown, plan, stripText, pts, card, avatar } = require('./zz-pw15-lib');
test.describe.configure({ mode: 'serial' });
test.setTimeout(1_200_000);
test.beforeAll(async ({ browser }) => { await seed(browser); });
test.afterAll(async ({ browser }) => { await teardown(browser, 'pw15-d'); });
test('drag caption', async ({ browser }) => {
  await as(browser, 'admin', async (p) => {
    await plan(p);
    await go(p, `/projects/${S.pid}/work?view=board&group=owner`);
    const lane = (n) => p.locator('xpath=//button[@aria-expanded][not(ancestor::nav)]').filter({ hasText: n }).first();
    const bb = await card(p, 'm1').boundingBox(); const tb = await lane(S.full.m2).boundingBox().catch(() => null);
    if (!bb || !tb) { R('admin', 'N11-07 drag caption names', 'not tested', `card=${!!bb} lane=${!!tb}`); return; }
    await p.mouse.move(bb.x + 100, bb.y + 20); await p.mouse.down(); await p.mouse.move(bb.x + 100, bb.y + 5, { steps: 5 });
    await p.mouse.move(tb.x + 100, tb.y + tb.height / 2 + 30, { steps: 40 }); await p.waitForTimeout(600); await shot(p, '1440-25-drag-caption');
    const cap = await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => /^Assign .*/i.test(e.textContent.trim()) && e.children.length === 0).map((e) => e.textContent.trim().slice(0, 140)));
    R('admin', 'N11-07 drag caption names the people', cap.length && !/Role.*Role/.test(cap[0].replace(/Role [A-Z]\./g, '')) ? 'pass' : 'fail', cap.join(' | ') || 'no caption found');
    await p.mouse.up(); await p.waitForTimeout(1200);
    await p.getByRole('button', { name: 'Undo' }).first().click().catch(() => {}); await p.waitForTimeout(1200);
  }, 1440, 1500);
});
test('member1 strip and picker', async ({ browser }) => {
  await as(browser, 'member1', async (p) => {
    await plan(p);
    await go(p, `/projects/${S.pid}/work?view=board`); await shot(p, '1440-26-member1-board');
    const s = await stripText(p, S.names.m1);
    const mates = [S.names.a, 'Maya', S.names.m2];
    const nums = (s.match(/\d+\s*\/\s*\d+|\d+\s+of\s+\d+/g) || []);
    const word = (n) => (new RegExp(n.replace('.', '\\.') + '\\s+(Free|Near capacity|Over[a-z ]*|Available|Busy)', 'i').exec(s) || [])[0] || null;
    R('member1', 'N10-03 strip lists every member, own numbers, teammates as words', mates.every((n) => pts(s, n) === null && word(n)) && nums.length === 1 && s.includes('Free') ? 'pass' : 'fail', `own numbers=${nums.join(',')} words=${mates.map((n) => n + ':' + word(n)).join(' ')} strip=${s.slice(0, 300)}`);
    await avatar(p, 'a2').click(); await p.waitForTimeout(900); await shot(p, '1440-27-member1-picker');
    const opts = await p.locator('[role=option]').evaluateAll((l) => l.map((o) => o.textContent.trim().replace(/\s+/g, ' ').slice(0, 90)));
    const withNum = opts.filter((o) => /\d+\s*\/\s*\d+|\d+\s+of\s+\d+|\d+ pts/.test(o));
    R('member1', 'N10-03 picker rows show the same words', opts.length && withNum.length <= 1 ? 'pass' : 'fail', `rows=${opts.length} withNumbers=${withNum.length} ${opts.join(' ## ')}`);
    await p.keyboard.press('Escape');
  });
});
