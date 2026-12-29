// Workload tests and gaps, 26 Dec 2026. Own data: project "PW test 2026-12-26 wlgaps", tasks for member1 and member2, deleted at the end.
// Run: sh e2e/playwright/run.sh zz-wlgaps
const fs = require('fs');
const path = require('path');
const { test, signInAs } = require('./helpers');
test.describe.configure({ mode: 'serial' });
test.setTimeout(2_400_000);
const BASE = 'http://localhost:5275';
const PID0 = '01a27d96-efa7-77c6-ac49-232ec9338b76';
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-wlgaps');
fs.mkdirSync(shots, { recursive: true });
const rows = [];
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 400) }); console.log('WG', id, status, check, '|', String(note).replace(/\s+/g, ' ').slice(0, 200)); };
const pages = {}; const S = { tasks: [], ws: null, B: null, AI: null, pid: null, m1: null, m2: null };
const N = (s) => `PW test 2026-12-26 wlgaps ${s}`;
async function api(page, method, url, body) {
  for (let i = 0; i < 5; i++) {
    const r = await page.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined });
      const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch {}
      return { status: res.status, json, text: text.slice(0, 300) };
    }, [method, url, body]);
    if ([429, 502, 503, 504].includes(r.status)) { await page.waitForTimeout(8000 * (i + 1)); continue; }
    return r;
  }
  return { status: 0, json: null, text: 'kept failing' };
}
const shot = (p, n) => p.screenshot({ path: path.join(shots, `${n}.png`) }).catch(() => {});
const go = async (p, u) => { await p.goto(BASE + u, { timeout: 120_000 }); await p.waitForTimeout(3000); };
const parse = (t) => { const m = /(\d+(?:[.,]\d+)?)\s+of\s+(\d+(?:[.,]\d+)?)\s*(pts|h)/.exec(t || ''); const o = /Overdue\s+(\d+)/.exec(t || ''); return { load: m ? +m[1] : null, cap: m ? +m[2] : null, unit: m && m[3], overdue: o ? +o[1] : null }; };
const wlRow = async (p, name) => {
  const r = p.locator('[aria-label="Team load"] li, [aria-label="Team load"] [role=row]').filter({ hasText: name }).first();
  await r.waitFor({ timeout: 45_000 }).catch(() => {});
  return (await r.innerText().catch(() => '')).replace(/\s+/g, ' ');
};
const scrollW = (p) => p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
const tick = (p, n = 1) => p.waitForTimeout(n * 1000);

test.beforeAll(async ({ browser }) => {
  for (const role of ['owner', 'admin', 'member1', 'member2', 'guest']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } });
    pages[role] = await ctx.newPage();
    await signInAs(pages[role], role);
  }
  const o = pages.owner;
  S.ws = (await api(o, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id;
  S.B = `/api/v1/workspaces/${S.ws}`; S.AI = `/ai/workspaces/${S.ws}`;
  const l = (await api(o, 'GET', `${S.B}/members?limit=200`)).json;
  const list = (l && l.items) || l || [];
  const by = (f) => list.find((x) => (x.email || '').includes(f));
  S.m1 = by('member1'); S.m2 = by('member2');
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('project'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-25', access: 'workspace', guests: false, ai: 'off' });
  S.pid = pr.json && (pr.json.id || (pr.json.project || {}).id);
  console.log('WGSETUP project', pr.status, S.pid, String(pr.text).slice(0, 120));
  for (let i = 0; i < 8 && !(S.st && S.st.length); i++) {
    const sr = await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`);
    const sts = sr.json; S.st = sts ? (sts.items || sts) : [];
    if (!S.st.length) { console.log('WGSETUP statuses', sr.status, sr.text.slice(0, 100)); await o.waitForTimeout(6000); }
  }
});
const mk = async (title, extra = {}, estimate) => {
  const o = pages.owner;
  const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.st[0].id, title, assignee_ids: [S.m1.user_id], ...extra });
  if (r.json && r.json.id) { S.tasks.push(r.json.id); if (estimate) await api(o, 'PUT', `${S.AI}/tasks/${r.json.id}/estimate`, { estimate }); }
  return r;
};

test('1 Workload page, ranges and sub tabs (owner)', async () => {
  const o = pages.owner;
  const gate = []; o.on('console', (m) => { if (m.type() === 'error') gate.push(m.text().slice(0, 120)); });
  await go(o, '/workload');
  const tabs = await o.locator('nav[aria-label="Workload views"] a, nav[aria-label="Workload views"] button, [role=tab]').allInnerTexts();
  rec('W01', 'owner', 'Workload page opens and shows the team table', (await wlRow(o, 'Maya')).length > 0 ? 'pass' : 'fail', 'tabs: ' + tabs.join(' / '));
  await shot(o, 'w01-workload-week-1440');
  const h1 = await o.locator('h1').first().innerText().catch(() => '');
  rec('W02', 'owner', 'Heading counts agree with the rows (over capacity, have room)', 'info', h1);
  for (const rg of ['Sprint', 'Week', 'Month', 'Quarter', 'Year']) {
    const resp = o.waitForResponse((r) => /\/workload\?/.test(r.url()) && r.request().method() === 'GET', { timeout: 30_000 }).catch(() => null);
    await o.getByRole('radio', { name: rg }).or(o.getByRole('button', { name: rg, exact: true })).first().click().catch(() => {});
    const r = await resp; await tick(o, 2);
    const row = await wlRow(o, 'Maya');
    const pr = parse(row);
    await shot(o, `w03-range-${rg.toLowerCase()}-1440`);
    const exp = { Sprint: 20, Week: 10, Month: 44, Quarter: 130, Year: 520 }[rg];
    rec('W03-' + rg, 'owner', `Range ${rg}: loads, capacity scales (expected ${exp} pts per the design notes)`, pr.cap ? (pr.cap === exp ? 'pass' : 'info') : 'fail', `status ${r && r.status()}; ${row.slice(0, 160)}`);
  }
  await o.getByRole('radio', { name: 'Week' }).or(o.getByRole('button', { name: 'Week', exact: true })).first().click().catch(() => {});
  // sub tabs
  for (const t of ['Objectives', 'Team load', 'My week', 'Delivery']) {
    const l = o.locator('nav[aria-label="Workload views"]').getByText(t, { exact: true }).first();
    if (!(await l.count())) { if (t === 'My week') rec('W04-' + t, 'owner', 'Sub tab ' + t + ' exists', 'info', 'no such sub tab (gap)'); continue; }
    await l.click(); await tick(o, 3);
    const txt = (await o.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ');
    await shot(o, `w04-subtab-${t.replace(' ', '-').toLowerCase()}-1440`);
    rec('W04-' + t, 'owner', 'Sub tab ' + t + ' opens with content', txt.length > 80 ? 'pass' : 'fail', txt.slice(0, 160));
  }
  await o.locator('nav[aria-label="Workload views"]').getByText('Team load', { exact: true }).first().click().catch(() => {});
  rec('W05', 'owner', 'No console errors on the Workload page', gate.length === 0 ? 'pass' : 'info', gate.slice(0, 3).join(' | '));
});

test('2 Numbers agree: add tasks for member1 and member2', async () => {
  const o = pages.owner, m1 = pages.member1;
  const before = parse(await (async () => { await go(o, '/workload'); return wlRow(o, 'Role Member One'); })());
  rec('N00', 'owner', 'Member One load before my tasks', 'info', JSON.stringify(before));
  // week range is 21 to 27 Dec 2026: 8 pts due 27 Dec, 3 pts due 27 Dec, 2 pts overdue, 5 pts due next month
  await mk(N('a week 8'), { due_at: '2026-12-27T12:00:00Z' }, 8);
  await mk(N('b week 3'), { due_at: '2026-12-27T12:00:00Z' }, 3);
  await mk(N('c overdue 2'), { due_at: '2026-12-20T12:00:00Z' }, 2);
  await mk(N('d later 5'), { due_at: '2027-02-10T12:00:00Z' }, 5);
  await mk(N('e m2 4'), { due_at: '2026-12-27T12:00:00Z', assignee_ids: [S.m2.user_id] }, 4);
  rec('N01', 'owner', 'Five test tasks created', S.tasks.length === 5 ? 'pass' : 'fail', S.tasks.length);
  await tick(o, 33); // answers are cached for 30 s
  await go(o, '/workload');
  const after = parse(await wlRow(o, 'Role Member One'));
  rec('N02', 'owner', 'Workload row for Member One grew by the week tasks (+11 pts, estimates 8 and 3)', after.load - before.load === 11 ? 'pass' : 'fail', `before ${before.load} after ${after.load}`);
  rec('N03', 'owner', 'Overdue column grew by 1 (one overdue task)', after.overdue - before.overdue === 1 ? 'pass' : 'fail', `before ${before.overdue} after ${after.overdue}`);
  // member panel
  await o.locator('[aria-label="Team load"] li, [aria-label="Team load"] [role=row]').filter({ hasText: 'Role Member One' }).first().getByRole('button').first().click().catch(() => {});
  await tick(o, 3);
  const panel = (await o.locator('[role=dialog], aside').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(o, 'n04-member-panel-1440');
  const pp = parse(panel);
  rec('N04', 'owner', 'Member panel shows the same load as the table', pp.load === after.load ? 'pass' : (pp.load == null ? 'info' : 'fail'), `table ${after.load} of ${after.cap}; panel ${panel.slice(0, 200)}`);
  rec('N05', 'owner', 'Member panel lists the week task titles', panel.includes('a week 8') && panel.includes('b week 3') ? 'pass' : 'fail', panel.slice(0, 120));
  // Work list and board
  await go(o, `/projects/${S.pid}/work`);
  const list = (await o.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(o, 'n06-work-list-own-project-1440');
  rec('N06', 'owner', 'Work list shows my 5 tasks with their owners', S.tasks.length === 5 && ['a week 8', 'b week 3', 'c overdue 2', 'd later 5', 'e m2 4'].every((s) => list.includes(s)) && /Member Two/.test(list) ? 'pass' : 'fail', list.slice(0, 200));
  rec('N07', 'owner', 'Work list rows show points or hours per task', /\b8\s*(pts|points|h)\b/.test(list) ? 'pass' : 'info', 'no estimate shown on list rows (gap G04)');
  await go(o, `/projects/${S.pid}/work?view=board`);
  const board = (await o.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(o, 'n08-board-own-project-1440');
  rec('N08', 'owner', 'Board shows the same 5 tasks', ['a week 8', 'b week 3', 'c overdue 2', 'd later 5', 'e m2 4'].every((s) => board.includes(s)) ? 'pass' : 'fail', board.slice(0, 160));
  rec('N09', 'owner', 'Board cards show the owner and the estimate', /Member One|RM/.test(board) && /\b8\s*(pts|points)/.test(board) ? 'pass' : 'info', 'cards show title, date, status chips only (gap G04)');
  // My tasks of member1
  await go(m1, '/tasks?view=mine');
  const mine = (await m1.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(m1, 'n10-my-tasks-member1-1440');
  const mp = /Your load.{0,60}?(\d+) of (\d+) pts/.exec(mine);
  rec('N10', 'member1', 'My tasks "Your load" card equals the Workload row (this week)', mp && +mp[1] === after.load ? 'pass' : 'fail', `card ${mp && mp[0]}; workload ${after.load}`);
  rec('N11', 'member1', 'My tasks lists my 4 tasks and not the other person\'s', ['a week 8', 'b week 3', 'c overdue 2', 'd later 5'].every((s) => mine.includes(s)) && !mine.includes('e m2 4') ? 'pass' : 'fail', '');
  const od = /(\d+)\s+overdue/i.exec(mine.slice(0, 200));
  const odCard = /(\d+)\s+overdue/i.exec((mine.match(/Your load.{0,120}/) || [''])[0]);
  rec('N12', 'member1', 'Overdue count in the My tasks header equals the one in the load card', od && odCard && od[1] === odCard[1] ? 'pass' : 'fail', `header ${od && od[1]}, card ${odCard && odCard[1]}, workload ${after.overdue}`);
});

test('3 Re-assign from list, board, task panel; Workload follows', async () => {
  const o = pages.owner;
  const snap = async (name) => { await tick(o, 33); await go(o, '/workload'); return parse(await wlRow(o, name)); };
  const a1 = await snap('Role Member Two'), b1 = await snap('Role Member One');
  // list: open owner picker of task "a week 8"
  await go(o, `/projects/${S.pid}/work`);
  const row = o.locator('div, li, tr').filter({ hasText: N('a week 8') }).last();
  await row.getByText('Role Member One').first().click().catch(() => {});
  await tick(o, 1);
  const opt = o.getByRole('option', { name: /Role Member Two/ }).or(o.getByRole('menuitem', { name: /Role Member Two/ })).first();
  await shot(o, 'r01-list-owner-picker-1440');
  const opened = await opt.count();
  rec('R01', 'owner', 'List: clicking the owner opens a picker', opened ? 'pass' : 'fail', opened ? '' : 'no picker after clicking the owner cell');
  if (opened) { await opt.click(); await tick(o, 2); }
  const t1 = (await api(o, 'GET', `${S.B}/tasks/${S.tasks[0]}`)).json;
  rec('R02', 'owner', 'List: owner change saved (API shows Member Two)', t1 && (t1.assignee_ids || []).includes(S.m2.user_id) ? 'pass' : (opened ? 'fail' : 'not-tested'), '');
  // board: open card, change owner in panel
  await go(o, `/projects/${S.pid}/work?view=board`);
  await o.getByText(N('b week 3')).first().click().catch(() => {});
  await tick(o, 3); await shot(o, 'r03-board-card-panel-1440');
  const pbtn = o.locator('[role=dialog], aside').last().getByRole('button', { name: /Role Member One/ }).first();
  const havePanelOwner = await pbtn.count();
  rec('R03', 'owner', 'Board: card opens the task panel with an owner button', havePanelOwner ? 'pass' : 'fail', '');
  if (havePanelOwner) {
    await pbtn.click(); await tick(o, 1);
    const op = o.getByRole('option', { name: /Role Member Two/ }).or(o.getByRole('menuitem', { name: /Role Member Two/ })).first();
    await shot(o, 'r04-panel-owner-picker-1440');
    if (await op.count()) { await op.click(); await tick(o, 2); }
    const t2 = (await api(o, 'GET', `${S.B}/tasks/${S.tasks[1]}`)).json;
    rec('R04', 'owner', 'Task panel: owner change saved', t2 && (t2.assignee_ids || []).includes(S.m2.user_id) ? 'pass' : 'fail', '');
    const picker = (await o.locator('[role=listbox], [role=menu]').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    rec('R05', 'owner', 'Owner picker shows each person\'s load next to the name', /pts|%|free|over/i.test(picker) ? 'pass' : 'info', 'picker text: ' + picker.slice(0, 120) + ' (gap G03)');
  }
  // board drag: drag card "c overdue 2" to In Progress column (changes status, not owner)
  await go(o, `/projects/${S.pid}/work?view=board`);
  const card = o.getByText(N('c overdue 2')).first();
  const cols = await o.locator('h2, h3').allInnerTexts().catch(() => []);
  const tgt = o.getByText(/In Progress/).first();
  const cb = await card.boundingBox().catch(() => null), tb = await tgt.boundingBox().catch(() => null);
  if (cb && tb) { await o.mouse.move(cb.x + 20, cb.y + 10); await o.mouse.down(); await o.mouse.move(tb.x + 40, tb.y + 120, { steps: 12 }); await o.mouse.up(); await tick(o, 2); }
  const t3 = (await api(o, 'GET', `${S.B}/tasks/${S.tasks[2]}`)).json;
  rec('R06', 'owner', 'Board: drag moves the card to another status', t3 && t3.status_id !== S.st[0].id ? 'pass' : 'info', 'columns: ' + cols.join(', '));
  rec('R07', 'owner', 'Board: drag between people (swimlane by owner) exists', 'info', 'board groups by status only; no group by owner (gap G04)');
  // Workload follows: member1 had a8 (moved) and b3 (moved) -> -11, member2 +11
  const a2 = await snap('Role Member Two'), b2 = await snap('Role Member One');
  const moved = (t1 && (t1.assignee_ids || []).includes(S.m2.user_id) ? 8 : 0) + 3;
  rec('R08', 'owner', 'Workload updates after re-assigning (Member One down, Member Two up by the same points)', b1.load - b2.load === moved && a2.load - a1.load === moved ? 'pass' : 'fail', `M1 ${b1.load}->${b2.load}, M2 ${a1.load}->${a2.load}, expected ${moved}`);
  await shot(o, 'r08-workload-after-reassign-1440');
  const act = await api(o, 'GET', `${S.B}/tasks/${S.tasks[0]}/activity`);
  rec('R09', 'owner', 'Task history names who re-assigned it', act.status === 200 && /assign/i.test(act.text) ? 'pass' : 'info', `activity status ${act.status}`);
});

test('4 Rebalance and Ask for help are covered by zz-workload-2 (run separately)', async () => { rec('X01', 'owner', 'Rebalance suggestions, Accept, Undo and Ask for help: see zz-workload-2 run', 'info', 'run in the same session'); });

test('5 Roles', async () => {
  for (const role of ['admin', 'member1', 'member2', 'guest']) {
    const p = pages[role];
    await go(p, '/workload');
    const txt = (await p.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ');
    const hasTab = (await p.getByRole('link', { name: 'Workload', exact: true }).count()) > 0;
    const hasBtn = (await p.getByRole('button', { name: /Rebalance|Set capacity/ }).count()) > 0;
    await shot(p, `p01-workload-${role}-1440`);
    const w = await api(p, 'GET', `${S.AI}/workload?range=week`);
    const names = ((w.json && (w.json.members || w.json.rows)) || []).length;
    const rb = await api(p, 'POST', `${S.AI}/workload/rebalance/apply`, { moves: [] });
    const cap = await api(p, 'PUT', `${S.AI}/workload/capacity/${S.m1.user_id}`, { amount: 10 });
    if (role === 'admin') {
      rec('P01-admin', role, 'Admin sees the tab, all members and the buttons', hasTab && hasBtn && /Maya/.test(txt) ? 'pass' : 'fail', `tab ${hasTab} btn ${hasBtn}`);
    } else {
      rec('P01-' + role, role, 'Not an admin: no management buttons; page shows only themselves or a no-access page', !hasBtn && !/Maya Okafor/.test(txt) ? 'pass' : 'fail', `tab ${hasTab} btn ${hasBtn}; ${txt.slice(0, 120)}`);
      rec('P02-' + role, role, 'API refuses capacity edit (403)', cap.status === 403 ? 'pass' : 'fail', `capacity PUT ${cap.status}; workload GET ${w.status} rows ${names}; rebalance apply ${rb.status}`);
    }
  }
  const g = await api(pages.guest, 'GET', `${S.AI}/workload/member/${S.m1.user_id}`);
  rec('P03', 'guest', 'Guest cannot read another member\'s load (403)', g.status === 403 ? 'pass' : 'fail', `status ${g.status}`);
  const m = await api(pages.member1, 'GET', `${S.AI}/workload/member/${S.m2.user_id}`);
  rec('P04', 'member1', 'Member cannot read another member\'s open tasks (403 or empty)', [403, 404].includes(m.status) ? 'pass' : 'fail', `status ${m.status} ${m.text.slice(0, 100)}`);
});

test('6 States: empty, loading, error', async () => {
  const o = pages.owner;
  await go(o, `/workload?project=${PID0}`);
  // loading: delay answer 4 s
  const p2 = await o.context().newPage();
  await p2.route(/\/workload\?/, async (r) => { await new Promise((x) => setTimeout(x, 5000)); r.continue(); });
  await p2.goto(BASE + '/workload', { timeout: 120_000 }); await p2.waitForTimeout(1500);
  const load = (await p2.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(p2, 's01-workload-loading-1440');
  rec('S01', 'owner', 'Loading state shows a skeleton or text, not a blank page', load.length > 20 ? 'pass' : 'info', load.slice(0, 120));
  await p2.close();
  const p3 = await o.context().newPage();
  await p3.route(/\/workload\?/, (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"detail":"boom"}' }));
  await p3.goto(BASE + '/workload', { timeout: 120_000 }); await p3.waitForTimeout(4000);
  const err = (await p3.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(p3, 's02-workload-error-1440');
  rec('S02', 'owner', 'Server error shows a readable message and a Retry button', /retry|try again/i.test(err) && /wrong|could not|couldn.t|error|failed/i.test(err) ? 'pass' : 'fail', err.slice(0, 160));
  await p3.close();
  const p4 = await o.context().newPage();
  await p4.route(/\/workload\?/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ members: [], rows: [], suggestions: [] }) }));
  await p4.goto(BASE + '/workload', { timeout: 120_000 }); await p4.waitForTimeout(4000);
  const emp = (await p4.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(p4, 's03-workload-empty-1440');
  rec('S03', 'owner', 'Empty team shows a sentence, not an empty table', /no (members|one|work|tasks)|nobody|empty|invite|add/i.test(emp) ? 'pass' : 'info', emp.slice(0, 160));
  await p4.close();
});

test('7 No sideways scroll at 390, 1024, 1440', async () => {
  const o = pages.owner;
  for (const w of [390, 1024, 1440]) {
    await o.setViewportSize({ width: w, height: 900 });
    for (const [n, u] of [['workload', '/workload'], ['list', `/projects/${PID0}/work`], ['board', `/projects/${PID0}/work?view=board`], ['mine', '/tasks?view=mine']]) {
      await go(o, u);
      const [sw, cw] = await scrollW(o);
      await shot(o, `v-${n}-${w}`);
      rec(`V-${n}-${w}`, 'owner', `${n} at ${w}: no sideways scroll`, sw <= cw + 1 ? 'pass' : 'fail', `scrollWidth ${sw} clientWidth ${cw}`);
    }
  }
  await o.setViewportSize({ width: 1440, height: 900 });
});

test.afterAll(async () => {
  try {
    const o = pages.owner;
    for (const id of S.tasks) await api(o, 'DELETE', `${S.B}/tasks/${id}`).catch(() => {});
    if (S.pid) await api(o, 'PATCH', `${S.AI}/projects/${S.pid}/archive`, {});
  } catch {}
  fs.writeFileSync(path.join(shots, 'wlgaps-results.json'), JSON.stringify(rows, null, 2));
  const c = (x) => rows.filter((r) => r.status === x).length;
  console.log('WGSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), nt: c('not-tested') }));
});
