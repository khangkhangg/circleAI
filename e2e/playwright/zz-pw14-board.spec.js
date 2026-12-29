// Board and member checks on 7f175b4 (N10-01 to N10-09 and the phone and 1024 checks). Run: sh e2e/playwright/run.sh owner zz-pw14-board
const { test, R, S, N, api, go, shot, body, as, seed, teardown } = require('./zz-pw14-lib')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_200_000)
test.beforeAll(async ({ browser }) => { await seed(browser) })
test.afterAll(async ({ browser }) => { await teardown(browser, 'board') })

const T = (k) => N(k)
const card = (p, k) => p.getByText(T(k), { exact: true }).first().locator('xpath=ancestor::div[.//button[starts-with(@aria-label,"Owner:") or starts-with(@aria-label,"No owner")]][1]')
const avatar = (p, k) => card(p, k).locator('button[aria-label^="Owner:"], button[aria-label^="No owner"]').first()
const stripText = (p) => p.evaluate(() => {
  const e = [...document.querySelectorAll('main *')].find((x) => x.children.length === 0 && /^(Load|Workload|Capacity)\b/i.test(x.textContent.trim()))
  return e ? e.parentElement.innerText.replace(/\s+/g, ' ') : ''
})
const pts = (txt, name) => { const m = new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^\\d]{0,40}?(\\d+)\\s*(?:of|/)\\s*(\\d+)', 'i').exec(txt); return m ? +m[1] : null }
const firstY = (p) => p.evaluate(() => { const c = document.querySelector('[data-board-card]'); return c ? Math.round(c.getBoundingClientRect().top) : null })
const poll = async (fn, ms) => { const t = Date.now(); let v; while (Date.now() - t < ms) { v = await fn(); if (v) return Date.now() - t; await new Promise((r) => setTimeout(r, 200)) } return false }

test('admin board', async ({ browser }) => {
  await as(browser, 'admin', async (p) => {
    const members = (await api(p, 'GET', `${S.B}/members`)).j.items
    const nm = (id) => { const m = members.find((x) => x.user_id === id); return m ? (m.display_name || m.user?.display_name || m.name || '') : '' }
    const sh = (n) => { const w = n.trim().split(/\s+/); return w[0] + ' ' + w[w.length - 1][0] + '.' }
    S.full = { a: nm(S.u.admin), m1: nm(S.u.m1), m2: nm(S.u.m2) }
    S.names = { a: sh(S.full.a), m1: sh(S.full.m1), m2: sh(S.full.m2) }
    const board = `/projects/${S.pid}/work?view=board`
    await go(p, board)
    const before = await stripText(p)
    R('admin', 'N10-01 strip before tasks', 'info', before.slice(0, 200))
    await S.mk(p, 'a1', 'a1', S.u.admin, 3, '2026-12-27T09:00:00Z')
    await S.mk(p, 'a2', 'a2', S.u.admin, null, '2026-12-27T09:00:00Z')
    await S.mk(p, 'a3', 'a3', S.u.admin, null, null)
    await S.mk(p, 'm1', 'm1', S.u.m1, 2, '2026-12-27T09:00:00Z')
    await S.mk(p, 'm2', 'm2', S.u.m1, null, null)
    await S.mk(p, 'b1', 'b1', S.u.m2, 1, '2026-12-27T09:00:00Z')
    await S.mk(p, 'b2', 'b2', S.u.m2, 4, null)
    await go(p, board)
    await shot(p, '1440-1-board')
    const after = await stripText(p)
    const da = pts(after, S.names.a) - (pts(before, S.names.a) ?? 0)
    const dm = pts(after, S.names.m1) - (pts(before, S.names.m1) ?? 0)
    R('admin', 'N10-01 load rises for tasks without points and undated tasks', da === 5 && dm === 3 ? 'pass' : 'fail', `admin delta=${da} (want 5: 3+1+1), member1 delta=${dm} (want 3: 2+1); member2 delta=${pts(after, S.names.m2) - (pts(before, S.names.m2) ?? 0)} (1 dated + undated 4-pt task: 2 means undated counts 1, 5 means it counts its points); strip=${after.slice(0, 260)}`)
    // N10-03 every project member in the strip
    const all = [S.names.a, S.names.m1, S.names.m2].filter(Boolean)
    R('admin', 'N10-03 strip lists every project member', all.every((n) => after.includes(n)) ? 'pass' : 'fail', `names=${all.join('|')} free=${/\bFree\b/i.test(after)} strip=${after.slice(0, 260)}`)
    // N10-02 avatar plus short name
    const av = await avatar(p, 'a1').evaluate((e) => ({ label: e.getAttribute('aria-label'), text: e.parentElement.innerText.replace(/\s+/g, ' ').trim() })).catch(() => null)
    R('admin', 'N10-02 card shows owner avatar and short name', av && av.text.length > 3 ? 'pass' : 'fail', JSON.stringify(av))
    // N10-06 click title opens peek
    await p.getByText(T('b1'), { exact: true }).first().click().catch(() => {})
    await p.waitForTimeout(1500)
    await shot(p, '1440-6-peek')
    const peek = await p.evaluate(() => { const d = document.querySelector('[role=dialog], aside[aria-label]'); return d ? d.innerText.replace(/\s+/g, ' ').slice(0, 100) : null })
    R('admin', 'N10-06 click on card title opens the peek', (peek || /task=/.test(p.url())) ? 'pass' : 'fail', `peek=${peek} url=${new URL(p.url()).search}`)
    await p.keyboard.press('Escape'); await p.waitForTimeout(700)
    // N10-05 A key
    await go(p, board)
    await card(p, 'm1').hover(); await p.keyboard.press('a'); await p.waitForTimeout(900)
    const o1 = await p.locator('[role=option]').count()
    await shot(p, '1440-5-a-hover')
    R('admin', 'N10-05 A on hovered card opens assign picker', o1 ? 'pass' : 'fail', `options=${o1}`)
    await p.keyboard.press('Escape'); await p.waitForTimeout(500)
    await avatar(p, 'm1').evaluate((e) => (e.closest('[data-board-card]') || e).focus()).catch(() => {})
    await p.keyboard.press('a'); await p.waitForTimeout(900)
    const o2 = await p.locator('[role=option]').count()
    R('admin', 'N10-05 A on focused card opens assign picker', o2 ? 'pass' : 'fail', `options=${o2} focus=${await p.evaluate(() => document.activeElement.tagName + ':' + (document.activeElement.getAttribute('aria-label') || ''))}`)
    await p.keyboard.press('Escape'); await p.waitForTimeout(500)
    // N10-07 Group by
    const gb = p.getByRole('button', { name: /Group by/i }).first()
    R('admin', 'N10-07 Group by control visible at 1440', (await gb.count()) && (await gb.isVisible()) ? 'pass' : 'fail', '')
    // N10-04 edit owner, strip within 3 s, cards do not jump
    const y0 = await firstY(p); const mb = pts(await stripText(p), S.names.m2)
    await avatar(p, 'a2').click(); await p.waitForTimeout(700)
    await p.locator('[role=option]').filter({ hasText: S.full.m2 }).first().click().catch(() => {})
    const dt = await poll(async () => pts(await stripText(p), S.names.m2) > mb, 3000)
    const y1 = await firstY(p)
    await shot(p, '1440-4-after-owner')
    R('admin', 'N10-04 owner edit updates strip within 3 s', dt !== false ? 'pass' : 'fail', `member2 before=${mb} ms=${dt} strip=${(await stripText(p)).slice(0, 200)}`)
    R('admin', 'N10-04 cards do not jump', y0 === y1 ? 'pass' : 'fail', `first card y ${y0} -> ${y1}`)
    // points edit via peek
    await p.getByText(T('b1'), { exact: true }).first().click().catch(() => {})
    await p.waitForTimeout(1500)
    await p.getByText(/^\d+ pts?$/).last().click().catch(() => {}); await p.waitForTimeout(600)
    const pin = p.locator('input:focus, input[type=number]').or(p.locator('[role=dialog] input[aria-label*="oint" i], [role=dialog] input[aria-label*="stimate" i], aside input[aria-label*="oint" i], aside input[aria-label*="stimate" i]').first())
    if (await pin.count()) {
      const m2b = pts(await stripText(p), S.names.m2)
      await shot(p, '1440-4-points-before'); await pin.fill('8'); await pin.press('Enter'); await p.keyboard.press('Tab')
      await shot(p, '1440-4-points-after')
      const d2 = await poll(async () => pts(await stripText(p), S.names.m2) !== m2b, 3000)
      R('admin', 'N10-04 points edit updates strip within 3 s', d2 !== false ? 'pass' : 'fail', `member2 ${m2b} -> ${pts(await stripText(p), S.names.m2)} ms=${d2}`)
    } else R('admin', 'N10-04 points edit updates strip within 3 s', 'not tested', 'no points input found in the peek')
    await p.keyboard.press('Escape'); await p.waitForTimeout(600)
    // N10-09 re-assign through the picker: card stays, toast, Undo
    await go(p, board)
    await avatar(p, 'm2').click(); await p.waitForTimeout(700)
    await p.locator('[role=option]').filter({ hasText: S.full.m2 }).first().click().catch(() => {})
    await p.waitForTimeout(900)
    await shot(p, '1440-9-toast')
    const stays = await card(p, 'm2').count()
    const undo = await p.getByRole('button', { name: 'Undo' }).count()
    R('admin', 'N10-09 re-assign keeps the card and shows a toast with Undo', stays && undo ? 'pass' : 'fail', `card=${stays} undo=${undo} body=${(await body(p)).match(/Assigned to[^.]{0,40}/)?.[0]}`)
    await p.getByRole('button', { name: 'Undo' }).first().click().catch(() => {})
    // N10-08 drop caption while dragging in lanes
    await go(p, `${board}&group=owner`)
    const lane = (n) => p.locator('xpath=//button[@aria-expanded][not(ancestor::nav)]').filter({ hasText: n }).first()
    const drag = card(p, 'm1')
    const bb = await drag.boundingBox(); const tb = await lane(S.full.m2).boundingBox().catch(() => null)
    if (!bb || !tb) R('admin', 'N10-08 drop caption above the dragged card', 'not tested', `card=${!!bb} lane=${!!tb}`)
    else {
      await p.mouse.move(bb.x + 100, bb.y + 20); await p.mouse.down(); await p.mouse.move(bb.x + 100, bb.y + 5, { steps: 5 })
      await p.mouse.move(tb.x + 100, tb.y + tb.height / 2 + 30, { steps: 40 })
      await p.waitForTimeout(500)
      await shot(p, '1440-8-mid-drag')
      const cap = await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => /^Assign .* to /i.test(e.textContent.trim()) && e.children.length === 0).map((e) => { const r = e.getBoundingClientRect(); return `${e.textContent.trim().slice(0, 80)} @y${Math.round(r.top)}` }))
      R('admin', 'N10-08 drop caption visible while dragging', cap.length ? 'pass' : 'fail', cap.join(' | ') + ' dragged-card top=' + Math.round(bb.y))
      await p.mouse.up(); await p.waitForTimeout(1200)
      const ow = async () => ((await api(p, 'GET', `${S.B}/tasks/${S.t.m1}`)).j.assignee_ids || []).join()
      const moved = await ow()
      await shot(p, '1440-8-dropped')
      const ub = p.getByRole('button', { name: 'Undo' }).first()
      const hadUndo = await ub.count()
      await ub.click().catch(() => {}); await p.waitForTimeout(1500)
      R('admin', 'N10-08 drop re-assigns and Undo restores', moved === S.u.m2 && (await ow()) === S.u.m1 ? 'pass' : 'fail', `after drop=${moved === S.u.m2 ? 'member2' : moved} undoButton=${hadUndo} after undo=${(await ow()) === S.u.m1 ? 'member1' : await ow()}`)
    }
    // N10-07 at 390 and N10-11 phone strip are in the next test
  })
})

test('member1 strip and picker', async ({ browser }) => {
  await as(browser, 'member1', async (p) => {
    await go(p, `/projects/${S.pid}/work?view=board`)
    await shot(p, '1440-member1-board')
    const s = await stripText(p)
    const mine = pts(s, S.names.m1)
    R('member1', 'N10-01 teammates and own numbers in the strip', mine !== null && s.includes(S.names.a) ? 'pass' : 'fail', s.slice(0, 260))
    R('member1', 'N10-03 strip lists member with no tasks as Free', 'info', `free=${/\bFree\b/i.test(s)} ${s.slice(0, 200)}`)
    await avatar(p, 'm1').click(); await p.waitForTimeout(900)
    const opts = await p.locator('[role=option]').evaluateAll((l) => l.map((o) => o.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)))
    await shot(p, '1440-member1-picker')
    R('member1', 'Picker lists teammates with load words', opts.length ? 'pass' : 'fail', opts.join(' | '))
    await p.keyboard.press('Escape')
  })
})

test('guest refusal', async ({ browser }) => {
  await as(browser, 'guest', async (p) => {
    await go(p, `/projects/${S.pid}/work?view=board`)
    await shot(p, '1440-guest-board')
    const t = await body(p)
    const cards = t.includes(T('a1'))
    R('guest', 'N10-10 refusal page and no cards', !cards ? 'pass' : 'fail', `cards=${cards} ${t.slice(0, 200)}`)
  })
})

test('390 phone board', async ({ browser }) => {
  await as(browser, 'admin', async (p) => {
    await go(p, `/projects/${S.pid}/work?view=board`)
    await shot(p, '390-board')
    const info = await p.evaluate(() => {
      const e = [...document.querySelectorAll('main *')].find((x) => x.children.length === 0 && /\d+\s*\/\s*10/.test(x.textContent.trim()) && x.textContent.trim().length < 12)
      if (!e) return null
      let el = e.parentElement; let sc = null
      for (let i = 0; i < 6 && el; i++, el = el.parentElement) { const o = getComputedStyle(el).overflowX; el.scrollLeft = 40; if (el.scrollLeft > 0) { sc = el; el.scrollLeft = 0; break } }
      const root = sc || e.parentElement
      const btns = [...root.querySelectorAll('button, [role=button], li, span')].filter((b) => b.getBoundingClientRect().height > 20 && b.textContent.match(/\d/)).slice(0, 4).map((b) => Math.round(b.getBoundingClientRect().height))
      return { h: Math.round(root.getBoundingClientRect().height), scroll: !!sc, sw: root.scrollWidth, cw: root.clientWidth, btns, text: root.innerText.replace(/\s+/g, ' ').slice(0, 100) }
    })
    R('admin', 'N10-11 phone strip is one line and scrolls sideways', info && info.scroll && info.h < 70 ? 'pass' : 'fail', JSON.stringify(info))
    R('admin', 'N10-11 phone strip pills 44 px high', info && info.btns.length && info.btns.every((h) => h >= 44) ? 'pass' : 'fail', JSON.stringify(info && info.btns))
    const gb = p.getByRole('button', { name: /Group by/i }).first()
    R('admin', 'N10-07 Group by control visible at 390', (await gb.count()) && (await gb.isVisible()) ? 'pass' : 'fail', '')
    // doc title of 100 characters
    const d = await api(p, 'POST', `${S.B}/pages`, { title: N('d ' + 'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigma tau'.slice(0, 80)) })
    if (d.j && d.j.id) {
      S.docs.push(d.j.id)
      await go(p, `/docs/${d.j.id}`, 3000)
      await shot(p, '390-doc-title')
      const l = await p.evaluate(() => { const e = [...document.querySelectorAll('h1, [contenteditable=true], textarea')].find((x) => /PW test/.test(x.value || x.textContent)); if (!e) return null; const cs = getComputedStyle(e); const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.25; return { lines: Math.round(Math.max(e.scrollHeight, e.getBoundingClientRect().height) / lh), fs: cs.fontSize, h: Math.round(e.getBoundingClientRect().height) } })
      R('admin', '390 doc title of 100 chars wraps 4 lines', l && l.lines === 4 ? 'pass' : 'fail', JSON.stringify(l))
    } else R('admin', '390 doc title of 100 chars wraps 4 lines', 'not tested', d.t)
    await go(p, '/projects', 2500)
    await shot(p, '390-projects')
    const rowH = await p.evaluate(() => [...document.querySelectorAll('[data-project-row]')].slice(0, 3).map((e) => Math.round(e.getBoundingClientRect().height)))
    R('admin', '390 project row 64 px', rowH.length && rowH.every((h) => h === 64) ? 'pass' : 'fail', rowH.join(','))
    await go(p, '/settings', 2500)
    await shot(p, '390-settings')
    await go(p, '/settings/members', 2500)
    const bk = await p.getByRole('link', { name: /Back to Settings/i }).first().boundingBox().catch(() => null)
    R('admin', '390 Back to Settings 44 px', bk ? (bk.height >= 44 ? 'pass' : 'fail') : 'not tested', bk ? Math.round(bk.height) : 'no link on /settings (shows on a sub page)')
  }, 390, 844)
})

test('1440 peek name and 1024 workload', async ({ browser }) => {
  await as(browser, 'admin', async (p) => {
    await go(p, `/projects/${S.pid}/work?view=list`)
    await p.getByText(T('a1'), { exact: true }).first().click().catch(() => {})
    await p.waitForTimeout(1800)
    await shot(p, '1440-peek-list')
    const r = await p.evaluate(() => { const d = document.querySelector('[role=dialog], aside[aria-label]'); const t = d && [...d.querySelectorAll('*')].find((e) => e.children.length === 0 && e.textContent.includes('PW test')); return { truncated: t ? t.scrollWidth > t.clientWidth + 1 : null, ellipsis: t ? getComputedStyle(t).textOverflow : null } })
    R('admin', '1440 feature name reads fully with the peek open', r.truncated === false ? 'pass' : (r.truncated === null ? 'not tested' : 'fail'), JSON.stringify(r))
  })
  await as(browser, 'admin', async (p) => {
    await go(p, '/workload', 3000)
    await shot(p, '1024-workload')
    const names = await p.evaluate(() => [...document.querySelectorAll('main button')].filter((b) => /Maya|Role/.test(b.textContent)).map((b) => b.textContent.trim().slice(0, 20)))
    if (!names.length) return R('admin', '1024 Workload member panel open row <= 68 px', 'not tested', 'no member rows')
    await p.getByRole('button', { name: names[0].split('  ')[0].slice(0, 12), exact: false }).first().click().catch(() => {})
    await p.waitForTimeout(1500)
    await shot(p, '1024-workload-panel')
    const h = await p.evaluate(() => [...document.querySelectorAll('main button')].filter((b) => /Maya|Role/.test(b.textContent)).map((b) => Math.round(b.getBoundingClientRect().height)))
    R('admin', '1024 Workload member panel open row <= 68 px', h.length && h.every((x) => x <= 68) ? 'pass' : 'fail', h.join(','))
  }, 1024, 800)
})
