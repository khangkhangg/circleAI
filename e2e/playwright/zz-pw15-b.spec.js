// pw15 B: strip pills reachable and toggle not overlapping at 1024 and 390, phone strip around Filters (N12-04, N11-08)
const { test, R, S, go, shot, as, seed, teardown, plan } = require('./zz-pw15-lib');
test.describe.configure({ mode: 'serial' });
test.setTimeout(1_200_000);
test.beforeAll(async ({ browser }) => { await seed(browser); });
test.afterAll(async ({ browser }) => { await teardown(browser, 'pw15-b'); });
const inspect = (p, names, anchor) => p.evaluate(async ({ names, anchor }) => {
  const leaf = [...document.querySelectorAll('main *')].find((x) => x.children.length === 0 && /load this week/i.test(x.textContent));
  if (!leaf) return { err: 'no strip label' };
  let c = leaf; for (let i = 0; i < 8 && c && !c.innerText.includes(anchor); i++) c = c.parentElement;
  const lr = leaf.getBoundingClientRect();
  const visible = lr.width > 0 && lr.top >= 0 && lr.bottom <= innerHeight && lr.left >= 0 && lr.right <= innerWidth;
  const tg = [...c.querySelectorAll('button,[role=switch],[role=radio],label')].find((b) => /All projects/i.test(b.innerText));
  const sc = (e) => { for (let a = e.parentElement; a; a = a.parentElement) if (a.scrollWidth > a.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(a).overflowX)) return a; return null; };
  const wait = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60)));
  const hit = (e, r) => { const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && e.contains(h); };
  const pills = [];
  for (const n of names) {
    const els = [...c.querySelectorAll('*')].filter((e) => e.innerText && e.innerText.includes(n) && e.innerText.length < 40 && /\d+\s*\/\s*\d+|Free/.test(e.innerText));
    const e = els.sort((a, b) => a.innerText.length - b.innerText.length)[0];
    if (!e) { pills.push({ n, found: false }); continue; }
    e.scrollIntoView({ inline: 'center', block: 'nearest' }); await wait();
    const r = e.getBoundingClientRect(); const s = sc(e); const cr = s ? s.getBoundingClientRect() : { left: 0, right: innerWidth };
    const t = tg ? tg.getBoundingClientRect() : null;
    pills.push({ n, found: true, inView: r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.right <= innerWidth + 1 && r.left >= -1, hit: hit(e, r), overlap: !!t && Math.min(r.right, t.right) - Math.max(r.left, t.left) > 1 && Math.min(r.bottom, t.bottom) - Math.max(r.top, t.top) > 1 });
  }
  return { visible, scrolls: !!sc(leaf) || [...c.querySelectorAll('*')].some((e) => e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX)), toggle: !!tg, pills };
}, { names, anchor });
test('strip at 1024 and 390', async ({ browser }) => {
  for (const [w, h] of [[1024, 800], [390, 844]]) {
    await as(browser, 'admin', async (p) => {
      await plan(p);
      await go(p, `/projects/${S.pid}/work?view=board`);
      await shot(p, `${w}-1-board`);
      const names = [S.names.a, S.names.m1, S.names.m2, 'Maya'];
      const i = await inspect(p, names, S.names.a); await shot(p, `${w}-2-strip-scrolled`);
      if (i.err) { R('admin', `N12-04 at ${w}`, 'fail', i.err); return; }
      const ok = i.pills.every((x) => x.found && x.inView && x.hit);
      R('admin', `N12-04 pills reachable at ${w}`, ok ? 'pass' : 'fail', `pills found=${i.pills.filter((x) => x.found).length}/4 (members=4) reachable=${i.pills.filter((x) => x.inView && x.hit).length} strip scrolls=${i.scrolls} ${JSON.stringify(i.pills.map((x) => [x.n, x.inView, x.hit]))}`);
      R('admin', `N12-04 toggle does not overlap pills at ${w}`, i.toggle && i.pills.every((x) => !x.overlap) ? 'pass' : 'fail', `toggle=${i.toggle} overlaps=${JSON.stringify(i.pills.filter((x) => x.overlap).map((x) => x.n))}`);
      if (w === 390) {
        const before = await inspect(p, names, S.names.a);
        const f = p.getByRole('button', { name: /Filters/i }).first();
        const fc = await f.count();
        if (fc) { await f.click(); await p.waitForTimeout(900); }
        await shot(p, '390-3-after-filters');
        const lab = await p.evaluate(() => { const e = [...document.querySelectorAll('main *')].find((x) => x.children.length === 0 && /load this week/i.test(x.textContent)); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), vh: innerHeight }; });
        R('admin', 'N11-08 phone strip visible before and after Filters', before.visible && fc && lab && lab.top >= 0 && lab.bottom <= lab.vh && lab.right <= 390 ? 'pass' : 'fail', `before visible=${before.visible} filtersButton=${fc} after label=${JSON.stringify(lab)}`);
      }
    }, w, h);
  }
});
