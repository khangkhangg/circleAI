// Load number hunt 27 Dec. Data is named PW test 2026-12-27 and removed at the end.
const { test, R, S, api, go, shot, as, seed, teardown, stripText, avatar, card, T, plan } = require('./zz-pw15-lib');
const L = require('./zz-pw15-lib');
test.describe.configure({ mode: 'serial' });
test.beforeAll(async ({ browser }) => { await seed(browser); });
test.afterAll(async ({ browser }) => { await teardown(browser, 'loadnum'); });
test('load number', async ({ browser }) => {
  await as(browser, 'admin', async (p) => {
    const mem = (await api(p, 'GET', `${S.B}/members`)).j.items;
    const nm = (m) => (m ? m.display_name || (m.user && m.user.display_name) || m.name || '' : '');
    const sh = (n) => { const w = n.trim().split(/\s+/); return w[0] + ' ' + w[w.length - 1][0] + '.'; };
    S.full = { a: nm(mem.find((x) => x.user_id === S.u.admin)) }; S.names = { a: sh(S.full.a) };
    const sts = (await api(p, 'GET', `${S.B}/projects/${S.pid}/statuses`)).j.items;
    const id = (re) => (sts.find((x) => re.test(x.name)) || sts[0]).id;
    const todo = id(/to ?do|backlog/i), prog = id(/progress/i);
    L.R('owner', 'statuses', 'info', sts.map((x) => x.name + ':' + x.category).join('|'));
    const wk = '2026-12-27T09:00:00Z';
    const mk = async (k, st, est, due) => {
      const t = await api(p, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: st, title: T(k), ...(est ? { estimate: est } : {}), ...(due ? { due_at: due } : {}) });
      if (t.j && t.j.id) S.tasks.push(t.j.id); else L.R('owner', 'mk ' + k, 'fail', JSON.stringify(t).slice(0, 200));
      return t.j && t.j.id;
    };
    const keys = { v1: ['v1 dated todo', todo, null, wk], v2: ['v2 undated todo', todo], v3: ['v3 undated progress', prog], v4: ['v4 dated est3', todo, 3, wk] };
    for (const k in keys) await mk(...keys[k]);
    let wl = null;
    p.on('request', (r) => { if (/\/ai\/.*workload/.test(r.url()) && !/notices|settings/.test(r.url())) wl = r.url(); });
    const T0 = () => Date.now(); let tick = Date.now(); const evs = [];
    p.on('request', (r) => { if (/workload|\/tasks/.test(r.url()) && !/notices/.test(r.url())) r._t = Date.now(); });
    p.on('response', async (r) => { const u = r.url(); if (!/workload/.test(u) || /notices|settings|help/.test(u)) return; let a = ''; try { const x = await r.json(); a = (x.members || []).filter((m) => /Role Admin/.test(m.user.name)).map((m) => m.load).join(); } catch (e) {} evs.push(`${Date.now() - tick}ms ${r.request().method()} ${u.replace(/.*workload/, 'wl').slice(0, 90)} -> admin ${a}`); });
    p.on('request', (r) => { if (r.method() === 'PATCH') evs.push(`${Date.now() - tick}ms PATCH sent`); });
    await go(p, `/projects/${S.pid}/work?view=board`);
    const out = [];
    const read = async (tag) => {
      const s = await stripText(p, S.names.a);
      const j = wl ? (await p.evaluate(async (u) => { const r = await fetch(u + (u.includes('?') ? '&' : '?') + 'rev=' + Date.now(), { credentials: 'same-origin' }); const x = await r.json(); return (x.members || []).map((m) => m.user.name + ' load=' + m.load + '/' + m.capacity); }, wl.replace(location_origin(), ''))).join(' ; ') : 'no-url';
      out.push(`${tag} strip=${s} api=${j}`);
    };
    function location_origin() { return 'http://localhost:5275'; }
    await read('before');
    for (const k of ['v1', 'v2', 'v3', 'v4']) {
      const title = keys[k][0]; tick = Date.now(); evs.push('--- ' + k);
      await p.getByText(T(title), { exact: true }).first().scrollIntoViewIfNeeded().catch(() => {});
      await avatar(p, title).click().catch((e) => out.push('click fail ' + k));
      await p.locator('[role=option]').filter({ hasText: S.full.a }).first().click().catch(() => out.push('pick fail ' + k));
      for (const ms of [500, 1500, 3000, 10000]) { await p.waitForTimeout(ms === 500 ? 500 : ms === 1500 ? 1000 : ms === 3000 ? 1500 : 7000); await read(`${k} +${ms}ms`); }
      out.push(evs.splice(0).join('\n'));
    }
    L.R('owner', 'load numbers', 'info', out.join('\n'));
    console.log('LOADNUM\n' + out.join('\n'));
  });
});
