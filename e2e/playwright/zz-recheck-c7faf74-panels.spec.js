// Run: sh e2e/playwright/run.sh zz-recheck-c7faf74-panels
// Own data named PW test 2026-12-26 ..., removed at the end.
const { test } = require('./helpers')
const { BASE, N, api, reddish, setup } = require('./zz-recheck-c7faf74-lib')

test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)
const { S, rec, shot, wait } = setup('panels')

const go = async (p, u) => { await p.goto(`${BASE}${u}`, { timeout: 120_000 }); await wait(p, 3500) }
const color = (loc) => loc.evaluate((e) => getComputedStyle(e).color).catch(() => '')
const hasSvg = (loc) => loc.evaluate((e) => !!e.querySelector('svg')).catch(() => false)

test('1 Context entry panel: open, autosave, red Delete, 6 s Undo', async () => {
  const o = S.o
  const t0 = `PW test 2026-12-26 ctx rule ${Date.now()}`
  const c = await api(o, 'POST', `${S.AI}/projects/${S.pid}/context`, { section: 'rules', text: t0 })
  const id = c.json && (c.json.id || (c.json.result && c.json.result.id))
  if (id) S.ctx.push(id)
  rec('X00', 'Context entry made', id ? 'pass' : 'fail', `${c.status} ${c.text}`)
  if (!id) return
  await go(o, `/projects/${S.pid}/context?open=${id}`)
  await shot(o, 'ctx-open')
  const panel = o.locator('[class*=w-panel]').filter({ hasText: 'History' }).last()
  const pb = await panel.boundingBox().catch(() => null)
  rec('X01', '?open=<id> opens the entry panel', pb ? 'pass' : 'fail', `${o.url()} w=${pb && Math.round(pb.width)}`)
  const box = o.getByRole('textbox').filter({ hasText: 'ctx rule' }).first()
  const field = (await box.count()) ? box : o.locator('textarea, [contenteditable=true]').first()
  const added = ' EDITED'
  await field.click().catch(() => {})
  await o.keyboard.press('End').catch(() => {})
  await o.keyboard.type(added).catch(() => {})
  await wait(o, 4000)
  await shot(o, 'ctx-edited')
  const list = await api(o, 'GET', `${S.AI}/projects/${S.pid}/context`)
  const e = ((list.json && list.json.entries) || []).find((x) => x.id === id)
  const txt = JSON.stringify(e || {})
  rec('X02', 'Edit in place autosaves (API read back)', /EDITED/.test(txt) ? 'pass' : 'fail', txt.slice(0, 200))
  // Delete from the panel or row menu
  const more = o.getByRole('button', { name: /^More/ }).last()
  await more.click().catch(() => {})
  await wait(o, 500)
  await shot(o, 'ctx-menu')
  const del = o.getByRole('menuitem', { name: /^(Delete|Remove)$/ }).first()
  rec('X03a', 'Context panel menu wording (the other row menus say Delete)', 'info', (await del.innerText().catch(() => '')).trim())
  rec('X03', 'Context Delete is red with a trash icon', reddish(await color(del)) && (await hasSvg(del)) ? 'pass' : 'fail', `${await color(del)} svg=${await hasSvg(del)}`)
  await del.click().catch(() => {})
  const confirm = o.getByRole('button', { name: 'Delete', exact: true })
  if (await confirm.count()) await confirm.last().click().catch(() => {})
  const undo = o.getByRole('button', { name: 'Undo' }).first()
  await undo.waitFor({ timeout: 4000 }).catch(() => {})
  await shot(o, 'ctx-deleted')
  rec('X04', 'Delete shows an Undo toast', (await undo.count()) ? 'pass' : 'fail')
  const toastLen = await undo.count()
  if (toastLen) {
    await wait(o, 5000)
    const still = await undo.count()
    rec('X05', 'Undo is still there after 5 s (6 s window)', still ? 'pass' : 'info', `visible=${still}`)
    if (still) await undo.click().catch(() => {})
    await wait(o, 1500)
    const l2 = await api(o, 'GET', `${S.AI}/projects/${S.pid}/context`)
    const back = ((l2.json && l2.json.entries) || []).some((x) => x.id === id)
    rec('X06', 'Undo brings the entry back (API)', back ? 'pass' : 'fail')
  }
})

test('2 Decision panel and row menu', async () => {
  const o = S.o
  const d = await api(o, 'POST', `${S.AI}/projects/${S.pid}/decisions`, { title: N('decision'), why: 'seed', why_json: [{ type: 'bulletListItem', content: 'seed' }] })
  const id = d.json && (d.json.id || (d.json.result && d.json.result.id))
  if (id) S.dec.push(id)
  rec('D00', 'Decision made', id ? 'pass' : 'fail', `${d.status} ${d.text}`)
  if (!id) return
  await go(o, `/projects/${S.pid}/decisions`)
  await shot(o, 'dec-list')
  await o.getByText(N('decision')).first().click().catch(() => {})
  await wait(o, 1500)
  await shot(o, 'dec-panel')
  const panel = o.locator('[class*=w-panel]').filter({ hasText: 'Saves as you type' }).last()
  const bb = await panel.boundingBox().catch(() => null)
  rec('D01', 'Decision panel opens as a side panel', bb ? 'pass' : 'fail', bb ? `w=${Math.round(bb.width)}` : 'no panel')
  const title = o.getByRole('textbox', { name: /title/i }).first()
  rec('D02', 'Panel has an editable Title', (await title.count()) ? 'pass' : 'info', await title.count())
  await o.keyboard.press('Escape'); await wait(o, 600)
  await o.getByText(N('decision')).first().click().catch(() => {})
  await wait(o, 1200)
  await o.locator('[class*=w-panel]').getByRole('button', { name: /^More|actions/i }).first().click().catch(() => {})
  await wait(o, 500)
  const del = o.getByRole('menuitem', { name: /^(Delete|Remove)$/ }).first()
  rec('D03a', 'Decision row menu wording', 'info', (await del.innerText().catch(() => '')).trim())
  await shot(o, 'dec-menu')
  rec('D03', 'Decision Delete is red with a trash icon', reddish(await color(del)) && (await hasSvg(del)) ? 'pass' : 'fail', `${await color(del)} svg=${await hasSvg(del)}`)
  await o.keyboard.press('Escape')
})

test('3 Feature panel rows and timeline task panel rows', async () => {
  const o = S.o
  const mk = async (b) => api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.stid, ...b })
  const par = await mk({ title: N('feature parent'), due_at: '2026-12-30T12:00:00Z' })
  const pid = par.json && par.json.id
  if (pid) S.tasks.push(pid)
  const kids = []
  for (const i of [1, 2]) {
    const k = await mk({ title: N(`feature child ${i}`), parent_task_id: pid, due_at: '2026-12-29T12:00:00Z', assignee_ids: [S.me.user_id] })
    if (k.json && k.json.id) { kids.push(k.json.id); S.tasks.push(k.json.id) }
  }
  rec('F00', 'Parent task and 2 sub tasks made', pid && kids.length === 2 ? 'pass' : 'fail', `${par.status} kids=${kids.length}`)
  if (!pid) return
  await go(o, `/work/${S.pid}/${pid}`)
  await shot(o, 'feature-page')
  const rowsN = await o.locator('[role=row]').count()
  rec('F01', 'Task page lists the sub tasks as rows', rowsN >= 2 ? 'pass' : 'fail', `rows=${rowsN}`)
  // open as a panel from the board/list
  await go(o, `/projects/${S.pid}/work`)
  await o.getByText(N('feature parent')).first().click().catch(() => {})
  await wait(o, 1800)
  await shot(o, 'feature-panel')
  const pr = o.locator('[class*=w-panel], [role=dialog], aside').filter({ hasText: N('feature parent') }).last()
  rec('F02', 'Feature panel opens beside the list', (await pr.count()) ? 'pass' : 'fail', o.url())
  const subRows = await pr.locator('[role=row]').count().catch(() => 0)
  rec('F03', 'Feature panel shows sub task rows', subRows >= 2 ? 'pass' : 'info', `rows=${subRows}`)
  const prog = await pr.getByText(/\d+ of \d+ tasks done/).count().catch(() => 0)
  rec('F04', 'Feature panel shows "n of n tasks done"', prog ? 'pass' : 'info', prog)
  await o.keyboard.press('Escape'); await wait(o, 500)
  // timeline
  await go(o, `/projects/${S.pid}/work?view=timeline`)
  await shot(o, 'timeline')
  const lab = o.getByRole('button', { name: /on the timeline/i }).first()
  const labN = await o.getByRole('button', { name: /on the timeline/i }).count()
  rec('T01', 'Timeline rows have a "Show ... on the timeline" label', labN ? 'pass' : 'info', labN)
  await o.getByText(N('feature parent')).first().click().catch(() => {})
  await wait(o, 1800)
  await shot(o, 'timeline-panel')
  const tp = o.locator('[class*=w-panel], [role=dialog], aside').filter({ hasText: N('feature parent') }).last()
  rec('T02', 'Clicking a timeline row opens the task panel', (await tp.count()) ? 'pass' : 'fail', o.url())
  const tpRows = await tp.locator('[role=row]').count().catch(() => 0)
  rec('T03', 'Task panel property rows (Status, Owner, Due ...)', tpRows >= 4 ? 'pass' : 'info', `rows=${tpRows}`)
  void lab
})

test('4 Task comment box smile icon, not the literal ":)"', async () => {
  const o = S.o
  const t = S.tasks[0]
  if (!t) return rec('C00', 'No task', 'skip')
  await go(o, `/work/${S.pid}/${t}`)
  const smile = o.getByRole('button', { name: /emoji/i }).first()
  await smile.scrollIntoViewIfNeeded().catch(() => {})
  await shot(o, 'comment-box')
  const txt = ((await smile.innerText().catch(() => '')) || '').trim()
  rec('C01', 'Smile button is an icon (no literal ":)")', (await smile.count()) && !/:\)/.test(txt) && (await hasSvg(smile)) ? 'pass' : 'fail', `count=${await smile.count()} text="${txt}"`)
  await smile.click().catch(() => {})
  await wait(o, 600)
  await shot(o, 'comment-emoji')
  await o.keyboard.press('Escape')
})

test('5 Sidebar My tasks badge equals the My tasks page header number', async () => {
  const o = S.o
  await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.stid, title: N('mine overdue'), assignee_ids: [S.me.user_id], due_at: '2026-12-01T12:00:00Z' }).then((r) => r.json && r.json.id && S.tasks.push(r.json.id))
  await go(o, '/tasks?view=mine')
  await shot(o, 'mytasks')
  const side = await o.locator('nav a, aside a').filter({ hasText: /My tasks/ }).first().innerText().catch(() => '')
  const head = await o.locator('main h1, main h2, header').first().innerText().catch(() => '')
  const body = await o.locator('main').first().innerText().catch(() => '')
  const sn = (side.match(/(\d+)/) || [])[1]
  const hn = (head.match(/(\d+)/) || body.match(/(\d+)\s*(open|tasks)/i) || [])[1]
  rec('B01', 'Sidebar badge and page header number agree', sn && hn && sn === hn ? 'pass' : 'fail', `sidebar="${side.replace(/\s+/g, ' ')}" header="${head.replace(/\s+/g, ' ').slice(0, 80)}"`)
  const api1 = (await api(o, 'GET', `${S.B}/tasks?assignee=me&done=false&limit=500`)).json
  rec('B02', 'API open-task count for the owner (info)', 'info', JSON.stringify(api1 && (api1.total ?? (api1.items || []).length)))
})

test('6 Project bar is not an empty grey pill (Note page, project home)', async () => {
  const o = S.o
  for (const [n, u] of [['home', `/projects/${S.pid}/home`], ['notes', `/projects/${S.pid}/notes`], ['work', `/projects/${S.pid}/work`]]) {
    await go(o, u)
    await shot(o, `bar-${n}`)
    const pill = await o.evaluate(() => {
      const els = [...document.querySelectorAll('header *, nav *')].filter((e) => {
        const r = e.getBoundingClientRect()
        const cs = getComputedStyle(e)
        return r.width > 20 && r.height > 12 && r.height < 44 && !e.textContent.trim() && !e.querySelector('svg,img') && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && e.children.length === 0 && r.top < 80
      })
      return els.map((e) => `${e.tagName}.${(e.className + '').slice(0, 40)}:${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`)
    })
    rec('P0' + n, `No empty grey pill in the top bar on ${n}`, pill.length === 0 ? 'pass' : 'info', pill.join(' | '))
  }
})
