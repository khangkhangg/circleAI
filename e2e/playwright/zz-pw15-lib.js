// Shared parts of the pw15 round (a886072). Reuses the pw14 lib for data, sign-in and cleanup.
const fs = require('fs');
const path = require('path');
const L = require('./zz-pw14-lib');
const { R, S, N, api, go, as } = L;
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-27-pw15');
fs.mkdirSync(OUT, { recursive: true });
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
const T = (k) => N(k);
const card = (p, k) => p.getByText(T(k), { exact: true }).first().locator('xpath=ancestor::div[.//button[starts-with(@aria-label,"Owner:") or starts-with(@aria-label,"No owner")]][1]');
const avatar = (p, k) => card(p, k).locator('button[aria-label^="Owner:"], button[aria-label^="No owner"]').first();
const pts = (txt, name) => { const m = new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^\\d]{0,40}?(\\d+)\\s*(?:of|/)\\s*(\\d+)', 'i').exec(txt); return m ? +m[1] : null; };
// text of the strip: the smallest block that holds the label and the first person
const stripText = (p, name) => p.evaluate((n) => {
  const e = [...document.querySelectorAll('main *')].find((x) => x.children.length === 0 && /load this week/i.test(x.textContent));
  let a = e; for (let i = 0; i < 8 && a && !a.innerText.includes(n); i++) a = a.parentElement;
  return a ? a.innerText.replace(/\s+/g, ' ') : '';
}, name);
const laneText = (p, n) => p.locator('xpath=//button[@aria-expanded][not(ancestor::nav)]').filter({ hasText: n }).first().innerText({ timeout: 800 }).then((t) => t.replace(/\s+/g, ' ')).catch(() => '');
// polls strip and lane header after an edit, returns ms until each changed (null = not within ms)
const watch = async (p, who, sb, lb, ms = 5000) => {
  const t0 = Date.now(); let ds = null, dl = null;
  while (Date.now() - t0 < ms && (ds === null || dl === null)) {
    const s = await stripText(p, S.names.a); const l = await laneText(p, who);
    if (ds === null && s !== sb) ds = Date.now() - t0;
    if (dl === null && l !== lb) dl = Date.now() - t0;
    await p.waitForTimeout(120);
  }
  return { ds, dl };
};
// 7 tasks, 4 members: admin 3+0+1, m1 2+overdue 1, Maya 12+0, m2 none
async function plan(p) {
  if (S.planned) return; S.planned = 1;
  const members = (await api(p, 'GET', `${S.B}/members`)).j.items;
  const nm = (m) => (m ? m.display_name || m.user?.display_name || m.name || '' : '');
  const sh = (n) => { const w = n.trim().split(/\s+/); return w[0] + ' ' + w[w.length - 1][0] + '.'; };
  const maya = members.find((m) => /maya/i.test(nm(m)));
  S.full = { a: nm(members.find((x) => x.user_id === S.u.admin)), m1: nm(members.find((x) => x.user_id === S.u.m1)), m2: nm(members.find((x) => x.user_id === S.u.m2)), y: nm(maya) };
  S.names = { a: sh(S.full.a), m1: sh(S.full.m1), m2: sh(S.full.m2), y: sh(S.full.y) };
  S.u.y = maya && maya.user_id;
  const sts = (await api(p, 'GET', `${S.B}/projects/${S.pid}/statuses`)).j.items;
  S.stNames = sts.map((x) => x.name).join('|');
  const id = (re) => (sts.find((x) => re.test(x.name)) || sts[0]).id;
  const todo = id(/to ?do/i), prog = id(/progress/i), back = id(/backlog/i);
  const mk = async (key, who, est, due, st) => {
    const t = await api(p, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: st, title: T(key), assignee_ids: who ? [who] : [], ...(est ? { estimate: est } : {}), ...(due ? { due_at: due } : {}) });
    if (t.j && t.j.id) { S.tasks.push(t.j.id); S[key] = t.j.id; } else R('owner', 'Setup task ' + key, 'fail', String(t.t).slice(0, 200));
  };
  const wk = '2026-12-27T09:00:00Z';
  await mk('a1', S.u.admin, 3, wk, todo); await mk('a2', S.u.admin, null, null, todo); await mk('a3', S.u.admin, null, null, prog);
  await mk('m1', S.u.m1, 2, wk, todo); await mk('m2', S.u.m1, null, '2026-12-20T09:00:00Z', todo);
  await mk('y1', S.u.y, 12, wk, todo); await mk('y2', S.u.y, null, null, back);
  R('owner', 'Setup 7 tasks', S.tasks.length === 7 ? 'info' : 'fail', `members=${members.length} statuses=${S.stNames} names=${Object.values(S.names).join('|')}`);
}
module.exports = { ...L, OUT, shot, T, card, avatar, pts, stripText, laneText, watch, plan };
