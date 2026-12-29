// Assign error hunt round 2, 27 Dec. Run as member1: sh run.sh role member1 zz-assign-err2
// The page is the running role; an owner context makes the data. All data is named PW test 2026-12-27 r2 ...
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const PID = '01a27ded-333f-78c3-855d-30a406122983', BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-27-assignerr2'); fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-27 r2 ';
const log = (...a) => console.log('RR', ...a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))));

test('assign hunt round 2', async ({ page, browser }) => {
  test.setTimeout(1_200_000);
  const cons = [], bad = [];
  page.on('console', (m) => { if (m.type() === 'error') cons.push(m.text().slice(0, 300)); });
  page.on('response', async (r) => { if (r.status() < 400 || !/\/api\//.test(r.url())) return; let b = ''; try { b = (await r.text()).slice(0, 300); } catch {} bad.push({ m: r.request().method(), u: r.url().replace(BASE, ''), s: r.status(), req: (r.request().postData() || '').slice(0, 200), b }); });
  const oc = await browser.newContext({ storageState: { cookies: [], origins: [] }, baseURL: BASE }); const op = await oc.newPage(); await signInAs(op, 'owner');
  await op.goto('/', { timeout: 120000 });
  const mk = (pg) => async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await pg.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t: t.slice(0, 300) }; }, [m, u, b]); } catch { await pg.waitForTimeout(3000); } } return { s: 0 }; };
  const api = mk(op), mapi = mk(page);
  const wr = await api('GET', '/api/v1/workspaces'); log('ws', wr.s, wr.t.slice(0, 120), op.url());
  const ws = (wr.j.items ?? wr.j).find((w) => w.name === 'Harbor & Finch').id, S = `/api/v1/workspaces/${ws}`;
  const members = (await api('GET', `${S}/members`)).j.items;
  const em = (e) => members.find((m) => (m.email || m.user?.email) === e);
  const m1 = em('circleai.member1@example.test'), m2 = em('circleai.member2@example.test'), own = members.find((m) => m.role === 'owner') ?? members[0];
  const nm = (m) => m.display_name ?? m.user?.display_name ?? m.name;
  log('members', members.map((m) => nm(m) + ':' + (m.role || '') + ':' + (m.email || m.user?.email || '')));
  const sts = (await api('GET', `${S}/projects/${PID}/statuses`)).j.items, open = sts.find((x) => x.name === 'In Progress') || sts[0];
  const made = []; let privId = null;
  const task = async (title, o = {}, a = api, pid = PID, st = open.id) => { const r = await a('POST', `${S}/tasks`, { project_id: pid, status_id: st, title: P + title, ...o }); if (!r.j?.id) log('mkfail', title, r.s, r.t); else made.push(r.j.id); return r.j; };
  const sweep = async () => { for (const id of [...made]) { const t = (await api('GET', `${S}/tasks/${id}`)).j; if (t) await api('DELETE', `${S}/tasks/${id}?expected_version=${t.version}`); } const l = (await api('GET', `${S}/tasks?project_id=${PID}&limit=200`)).j?.items ?? []; for (const t of l.filter((t) => t.title.startsWith(P))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`); };
  const toasts = () => page.locator('[data-sonner-toast]').allInnerTexts();
  const owners = async (id) => (await api('GET', `${S}/tasks/${id}`)).j?.assignee_ids;
  const step = async (name, fn, id) => { bad.length = 0; cons.length = 0; let err = ''; try { await fn(); } catch (e) { err = String(e.message).split('\n')[0].slice(0, 200); } await page.waitForTimeout(1500); const t = await toasts(); await page.screenshot({ path: path.join(OUT, name + '.png') }).catch(() => {}); log('STEP', name, { toasts: t, owners: id ? await owners(id) : undefined, err, bad: [...bad], console: [...cons] }); await page.keyboard.press('Escape'); await page.waitForTimeout(300); };
  const go = async (q = '') => { await page.goto(`${BASE}/projects/${PID}/work?view=board${q}`, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); };
  const pick = async (n) => page.locator('[role=option]').filter({ hasText: n }).first().click();
  const card = (k) => page.getByText(P + k, { exact: true }).first().locator('xpath=ancestor::div[.//button[starts-with(@aria-label,"Owner:") or starts-with(@aria-label,"No owner")]][1]');
  const ownerBtn = (k) => card(k).locator('button[aria-label^="Owner:"], button[aria-label^="No owner"]').first();
  try {
    await page.goto(BASE + '/', { timeout: 120000 });
    await sweep();
    const me = (await mapi('GET', '/api/v1/auth/me')).j, meId = me.id ?? me.user?.id, meIsM1 = meId === (m1.user_id ?? m1.id);
    log('page role is member1', meIsM1, 'me', meId);
    const other = meIsM1 ? m2 : m1, otherId = other.user_id ?? other.id, myMember = meIsM1 ? m1 : m2, myName = nm(myMember), otherName = nm(other);
    const A = await task('A unassigned by owner'), B = await task('B theirs', { assignee_ids: [otherId] }), C = await task('C mine', { assignee_ids: [meId] }), D = await task('D points', { estimate: 3 }), E = await task('E noowner');
    // 1 flows by the logged in member on cards
    await go();
    await step('1-assign-other-on-A', async () => { await ownerBtn('A unassigned by owner').click(); await pick(otherName); }, A.id);
    await step('2-take-others-task-B', async () => { await ownerBtn('B theirs').click(); await pick(myName); }, B.id);
    await step('3-hand-away-C', async () => { await ownerBtn('C mine').click(); await pick(otherName); }, C.id);
    await step('4-clear-C', async () => { await ownerBtn('C mine').click(); await pick('No owner'); }, C.id);
    // 2 bulk bar
    await go();
    await step('5-bulk', async () => { await page.getByRole('button', { name: 'Select', exact: true }).click(); for (const k of ['D points', 'E noowner']) await card(k).getByRole('button', { name: /^Select/ }).first().click({ force: true }); await page.getByRole('button', { name: /Assign to/ }).click(); await pick(otherName); }, D.id);
    // 3 points of a task that is not mine
    await step('6-points-on-others-task', async () => { await page.getByText(P + 'D points', { exact: true }).first().click(); await page.waitForTimeout(1500); await page.getByRole('button', { name: 'Points', exact: true }).first().click({ timeout: 8000 }); await pick('5'); }, D.id);
    const est = (await api('GET', `${S}/tasks/${D.id}`)).j?.estimate; log('estimate after', est);
    // 4 who filter and group by owner
    await go(`&who=${otherId}`);
    await step('7-who-filter-assign', async () => { await ownerBtn('E noowner').click({ timeout: 8000 }); await pick(myName); }, E.id);
    await go(`&group=owner&who=${otherId},${meId}`);
    await step('8-group-owner-assign', async () => { await ownerBtn('A unassigned by owner').click({ timeout: 8000 }); await pick(myName); }, A.id);
    // 5 two quick assigns then undo
    await go();
    await step('9-quick-twice-undo', async () => { await ownerBtn('E noowner').click(); await pick(otherName); await ownerBtn('E noowner').click(); await pick(myName); await page.getByRole('button', { name: 'Undo' }).first().click({ timeout: 5000 }); }, E.id);
    // 6 restricted project, assignee who cannot see it, set by owner on owner page
    const pp = await api('POST', '/api/circleai/projects', { preset: 'Blank', project: { name: P + 'private', key: 'PWR', color: '#5e6ad2', start: '2026-12-18', access: 'invited', guests: false, ai: 'off' } });
    log('private project', pp.s, pp.t);
    privId = pp.j?.id ?? pp.j?.project?.id ?? pp.j?.project_id;
    if (privId) {
      const pst = (await api('GET', `${S}/projects/${privId}/statuses`)).j.items[0];
      const T = await task('P private task', {}, api, privId, pst.id);
      await op.goto(`${BASE}/projects/${privId}/work?view=board`, { timeout: 120000 }); await op.waitForLoadState('networkidle').catch(() => {});
      bad.length = 0;
      const pc = op.getByText(P + 'P private task', { exact: true }).first().locator('xpath=ancestor::div[.//button[starts-with(@aria-label,"Owner:") or starts-with(@aria-label,"No owner")]][1]');
      await pc.locator('button[aria-label^="No owner"], button[aria-label^="Owner:"]').first().click();
      const opts = await op.locator('[role=option]').allInnerTexts(); log('private picker lists', opts);
      await op.locator('[role=option]').filter({ hasText: nm(m1) }).first().click().catch((e) => log('pick fail', String(e.message).slice(0, 100)));
      await op.waitForTimeout(1500);
      log('PRIVATE', { toasts: await op.locator('[data-sonner-toast]').allInnerTexts(), owners: (await api('GET', `${S}/tasks/${T.id}`)).j?.assignee_ids, bad: [...bad] });
      await op.screenshot({ path: path.join(OUT, '10-private-owner.png') });
      const del = await api('DELETE', `${S}/projects/${privId}`); log('private project delete', del.s, del.t);
    }
  } finally { await sweep(); if (privId) await api('DELETE', `${S}/projects/${privId}`); await oc.close(); }
});
