// Docs format and width: what is lost between the editor and the places that show a doc.
// Run: sh e2e/playwright/run.sh zz-docs-format      (never without run.sh)
// It only makes pages named "UX test <date> docs ..." and deletes them at the end.
// The given doc 01a2a193... is only opened to read, never edited.
// Rows go to %TEMP%\circleai-pw\docs-results.json, pictures to docs/build/shots-pi/2026-12-23-docs.
const { test, expect, signIn, go, tmp } = require('./helpers')
const fs = require('fs')
const path = require('path')

const BASE = 'http://localhost:5275'
const GIVEN = '01a2a193-6f3a-76af-b9f6-38c38fa6b0a7'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-23-docs')
const resultsFile = path.join(tmp, 'docs-results.json')
fs.mkdirSync(shots, { recursive: true })
const rows = fs.existsSync(resultsFile) ? JSON.parse(fs.readFileSync(resultsFile, 'utf8')) : {}
const rec = (key, value) => { rows[key] = value; fs.writeFileSync(resultsFile, JSON.stringify(rows, null, 1)) }

async function api(page, method, url, body) {
  return page.evaluate(async ([m, u, b]) => {
    const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined })
    const text = await res.text()
    let json = null
    try { json = JSON.parse(text) } catch {}
    return { status: res.status, json, text: text.slice(0, 400) }
  }, [method, url, body])
}
const open = async (page, url) => { await go(page, BASE + url); await page.waitForTimeout(1500) }
// the shared Pi answers 429 when many agents work, that is load and not a finding
const loaded = () => test.info().annotations.push({ type: 'expects-failed-requests' })
const shot = (page, name) => page.screenshot({ path: path.join(shots, name + '.png') }).catch(() => {})


const kinds = (blocks, out = {}) => {
  for (const b of blocks ?? []) { out[b.type] = (out[b.type] ?? 0) + 1; kinds(b.children, out) }
  return out
}
const SF = path.join(tmp, 'docs-state.json')
const S = fs.existsSync(SF) ? JSON.parse(fs.readFileSync(SF, 'utf8')) : { made: [], tasks: [] }
const save = () => fs.writeFileSync(SF, JSON.stringify(S))
const NAME = 'UX test 2026-12-23 docs'

async function setup(page) {
  await go(page, '/') // global-setup signed in already
  const wl = (await api(page, 'GET', '/api/v1/workspaces')).json
  const list = Array.isArray(wl) ? wl : wl.items
  for (const w of list) {
    const r = await api(page, 'GET', `/api/v1/workspaces/${w.id}/pages/${GIVEN}`)
    if (r.status === 200) { S.ws = w.id; S.wsName = w.name; S.given = r.json; break }
  }
  expect(S.ws, 'workspace of the given doc').toBeTruthy()
  S.P = `/api/v1/workspaces/${S.ws}/pages`
  S.me = (await api(page, 'GET', '/api/v1/auth/me')).json?.id
  save()
}

// ---- content that holds every block and mark the editor can make ----
const uid = () => require('crypto').randomUUID()
const T = (text, styles = {}) => ({ type: 'text', text, styles })
const B = (type, content, props = {}, children = []) => ({ id: uid(), type, props, content, children })
const cell = (text, props = {}) => ({ type: 'tableCell', props: { colspan: 1, rowspan: 1, ...props }, content: [T(text)] })
const links = { task: '', doc: '' }

function allBlocks(extra) {
  return [
    B('heading', [T('UXH1 heading one')], { level: 1 }),
    B('heading', [T('UXH2 heading two')], { level: 2 }),
    B('heading', [T('UXH3 heading three')], { level: 3 }),
    B('heading', [T('UXTOGGLEH toggle heading')], { level: 2, isToggleable: true }, [B('paragraph', [T('UXTOGGLEHCHILD inside toggle heading')])]),
    B('paragraph', [T('UXPLAIN plain text, then '), T('UXBOLD', { bold: true }), T(' '), T('UXITALIC', { italic: true }), T(' '), T('UXUNDER', { underline: true }), T(' '), T('UXSTRIKE', { strike: true }), T(' '), T('UXCODE', { code: true }), T(' '), T('UXBI', { bold: true, italic: true })]),
    B('paragraph', [T('UXRED', { textColor: 'red' }), T(' '), T('UXYELLOW', { backgroundColor: 'yellow' }), T(' '), { type: 'link', href: links.doc || 'https://example.com/ux', content: [T('UXLINK')] }, T(' '), { type: 'link', href: links.task || 'https://example.com/task', content: [T('UXTASKLINK')] }, T(' '), { type: 'mention', props: { userId: S.me ?? '', name: 'Maya Okafor' } }, T(' '), { type: 'math', props: { latex: 'x^2+1' } }]),
    B('paragraph', [T('UXBLOCKCOLOR block colour and centred')], { textColor: 'purple', backgroundColor: 'blue', textAlignment: 'center' }),
    B('bulletListItem', [T('UXBULLET bullet')], {}, [B('bulletListItem', [T('UXBULLETNEST nested bullet')])]),
    B('numberedListItem', [T('UXNUM1 first')]),
    B('numberedListItem', [T('UXNUM2 second')]),
    B('checkListItem', [T('UXCHECKDONE done')], { checked: true }),
    B('checkListItem', [T('UXCHECKOPEN open')], { checked: false }),
    B('toggleListItem', [T('UXTOGGLE toggle list')], {}, [B('paragraph', [T('UXTOGGLECHILD inside toggle')])]),
    B('quote', [T('UXQUOTE a quote')]),
    B('callout', [T('UXCALLOUT callout text')], { emoji: '💡', backgroundColor: 'yellow', textColor: 'default' }),
    B('codeBlock', [T('const UXCODEBLOCK = 1')], { language: 'typescript' }),
    B('table', {
      type: 'tableContent', columnWidths: [200, 200, 200], headerRows: 1, headerCols: 1,
      rows: [
        { cells: [cell('UXTABLEHEAD one'), cell('UXTABLEHEAD two'), cell('UXTABLEHEAD three')] },
        { cells: [cell('UXTABLEMERGED two columns', { colspan: 2, backgroundColor: 'green' }), cell('UXTABLECELL c')] },
        { cells: [cell('UXTABLEROW3 a'), cell('b'), cell('c')] },
      ],
    }),
    ...(extra ?? []),
    B('paragraph', [T('UXEND last line')]),
  ]
}

// ---- what each feature must look like, in stored JSON, in markdown and on screen ----
const flat = (c) => (Array.isArray(c) ? c.map((i) => (i.type === 'link' ? flat(i.content) : i.text ?? '')).join('') : '')
const wordRe = (token) => new RegExp(token.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z])')
function find(blocks, token, fn) {
  const re = wordRe(token)
  let seen = false
  const walk = (list) => {
    for (const b of list ?? []) {
      const sets = Array.isArray(b.content) ? [b.content] : (b.content?.rows ?? []).flatMap((r) => r.cells.map((c) => (Array.isArray(c) ? c : c.content)))
      for (const content of sets) for (const it of content) {
        const text = it.type === 'link' ? flat(it.content) : it.text ?? ''
        if (re.test(text)) { seen = true; if (fn(b, it, content)) return true }
      }
      if (walk(b.children)) return true
    }
    return false
  }
  return walk(blocks) ? true : seen ? false : undefined
}
// features with no text of their own (mention, math, page, database, image): is a block or inline item of that kind there
function hasKind(blocks, fn) {
  const walk = (list) => { for (const b of list ?? []) { if (fn(b)) return true; const items = Array.isArray(b.content) ? b.content : []; if (items.some((i) => fn(b, i))) return true; if (walk(b.children)) return true } return false }
  return walk(blocks)
}
const inner = (it) => (it.type === 'link' ? it.content[0] : it)
const FEATURES = [
  // id, token, stored JSON test, markdown test, on-screen test (a descriptor of the text node and its parents)
  ['h1', 'UXH1', (b) => b.type === 'heading' && b.props.level === 1, /^# .*UXH1/m, (d) => d.level === 1],
  ['h2', 'UXH2', (b) => b.type === 'heading' && b.props.level === 2, /^## .*UXH2/m, (d) => d.level === 2],
  ['h3', 'UXH3', (b) => b.type === 'heading' && b.props.level === 3, /^### .*UXH3/m, (d) => d.level === 3],
  ['toggleHeading', 'UXTOGGLEH ', (b) => b.type === 'heading' && b.props.isToggleable === true, /UXTOGGLEH /, (d) => d.dct === 'heading' && d.toggle],
  ['toggleHeadingChild', 'UXTOGGLEHCHILD', () => true, /UXTOGGLEHCHILD/, (d) => d.found],
  ['bold', 'UXBOLD', (b, i) => !!inner(i).styles?.bold, /\*\*UXBOLD\*\*/, (d) => d.fw >= 600 || d.tags.includes('STRONG') || d.tags.includes('B')],
  ['italic', 'UXITALIC', (b, i) => !!inner(i).styles?.italic, /[_*]UXITALIC[_*]/, (d) => d.fi === 'italic'],
  ['underline', 'UXUNDER', (b, i) => !!inner(i).styles?.underline, /<u>UXUNDER|\+\+UXUNDER/, (d) => d.deco.includes('underline')],
  ['strike', 'UXSTRIKE', (b, i) => !!inner(i).styles?.strike, /~~UXSTRIKE~~/, (d) => d.deco.includes('line-through')],
  ['code', 'UXCODE ', (b, i) => !!inner(i).styles?.code, /`UXCODE`/, (d) => d.mono],
  ['boldItalic', 'UXBI', (b, i) => !!inner(i).styles?.bold && !!inner(i).styles?.italic, /(\*\*\*|_\*\*|\*\*_)UXBI/, (d) => d.fw >= 600 && d.fi === 'italic'],
  ['textColor', 'UXRED', (b, i) => inner(i).styles?.textColor === 'red', /UXRED/ && /color|<span/, (d) => d.colorDiffers],
  ['highlight', 'UXYELLOW', (b, i) => inner(i).styles?.backgroundColor === 'yellow', /==UXYELLOW|<mark|background/, (d) => d.bgSet],
  ['link', 'UXLINK', (b, i) => i.type === 'link', /\[UXLINK\]\(/, (d) => d.tags.includes('A')],
  ['taskLink', 'UXTASKLINK', (b, i) => i.type === 'link', /\[UXTASKLINK\]\(/, (d) => d.tags.includes('A')],
  ['mention', 'css:[data-inline-content-type="mention"]', (b, i) => i?.type === 'mention', /@Maya Okafor/, (d) => d.dil === 'mention' || d.found],
  ['math', 'css:[data-inline-content-type="math"]', (b, i) => i?.type === 'math', /x\^2\+1|\$x/, (d) => d.dil === 'math' || d.katex],
  ['blockColor', 'UXBLOCKCOLOR', (b) => b.props.backgroundColor === 'blue' && b.props.textColor === 'purple', /UXBLOCKCOLOR/ && /<div|style/, (d) => d.bgSet],
  ['align', 'UXBLOCKCOLOR', (b) => b.props.textAlignment === 'center', /<p align|text-align/, (d) => d.center],
  ['bullet', 'UXBULLET ', (b) => b.type === 'bulletListItem', /^\s*[-*] .*UXBULLET /m, (d) => d.dct === 'bulletListItem' || d.tags.includes('LI')],
  ['bulletNest', 'UXBULLETNEST', (b) => b.type === 'bulletListItem', /^\s{2,}[-*] .*UXBULLETNEST/m, (d) => d.depth >= 2],
  ['numbered', 'UXNUM2', (b) => b.type === 'numberedListItem', /^\s*2\. .*UXNUM2/m, (d) => d.dct === 'numberedListItem' || d.tags.includes('OL')],
  ['checkDone', 'UXCHECKDONE', (b) => b.type === 'checkListItem' && b.props.checked === true, /\[x\] .*UXCHECKDONE/i, (d) => d.checkbox === true],
  ['checkOpen', 'UXCHECKOPEN', (b) => b.type === 'checkListItem' && b.props.checked === false, /\[ \] .*UXCHECKOPEN/, (d) => d.checkbox === false],
  ['toggleList', 'UXTOGGLE ', (b) => b.type === 'toggleListItem', /UXTOGGLE /, (d) => d.dct === 'toggleListItem'],
  ['toggleChild', 'UXTOGGLECHILD', () => true, /UXTOGGLECHILD/, (d) => d.found],
  ['quote', 'UXQUOTE', (b) => b.type === 'quote', /^> .*UXQUOTE/m, (d) => d.dct === 'quote' || d.tags.includes('BLOCKQUOTE')],
  ['callout', 'UXCALLOUT', (b) => b.type === 'callout', /^> .*UXCALLOUT|<aside|:::/m, (d) => d.dct === 'callout'],
  ['codeBlock', 'UXCODEBLOCK', (b) => b.type === 'codeBlock' && b.props.language === 'typescript', /```(ts|typescript)?\s*\n.*UXCODEBLOCK/s, (d) => d.dct === 'codeBlock' || d.tags.includes('PRE')],
  ['tableHeader', 'UXTABLEHEAD one', (b) => b.type === 'table' && b.content.headerRows === 1, /\|.*UXTABLEHEAD one/, (d) => d.tags.includes('TABLE') || d.dct === 'table'],
  ['tableMerged', 'UXTABLEMERGED', (b, i, c, items) => b.type === 'table', /UXTABLEMERGED/, (d) => d.colspan >= 2],
  ['tableCell', 'UXTABLECELL', (b) => b.type === 'table', /UXTABLECELL/, (d) => d.tags.includes('TABLE') || d.dct === 'table'],
  ['cellColor', 'UXTABLEMERGED', (b, i, c) => b.type === 'table', /UXTABLEMERGED/ && /style|bgcolor/, (d) => d.bgSet],
]
const BLOCK_ONLY = new Set(['pageBlock', 'dbBlock', 'image'])
const EXTRA = [
  ['image', 'css:[data-content-type="image"]', (b) => b.type === 'image' && !!b.props.url, /!\[.*\]\(/, (d) => d.hasImg],
  ['pageBlock', 'css:[data-content-type="page"]', (b) => b.type === 'page', /UXPAGEBLOCK|\.md\)/, (d) => d.dct === 'page'],
  ['dbBlock', 'css:[data-content-type="database"]', (b) => b.type === 'database', /UXDBBLOCK/, (d) => d.dct === 'database'],
]
const featureList = (withExtra) => (withExtra ? [...FEATURES, ...EXTRA] : FEATURES)

// stored JSON: the feature is kept (true) or lost (false) or the text is gone (null)
function storedVerdict(blocks, f) {
  const [, token, test] = f
  if (token.startsWith('css:')) return hasKind(blocks, test)
  const r = find(blocks, token, (b, i, c) => !!test(b, i, c))
  return r === undefined ? null : r
}
const mdVerdict = (md, f) => (f[1].startsWith('css:') ? f[3].test(md) : wordRe(f[1]).test(md) ? f[3].test(md) : null)

// on screen: describe the text and its parents in a container, then judge it in Node
async function describeScreen(page, scopeSelector, features) {
  const raw = await page.evaluate(([scopeSel, tokens]) => {
    const scope = document.querySelector(scopeSel)
    if (!scope) return { missing: true }
    const plain = (() => {
      const w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT)
      for (let n; (n = w.nextNode()); ) if (n.nodeValue.includes('UXPLAIN')) return getComputedStyle(n.parentElement)
      return null
    })()
    const out = {}
    for (const token of tokens) {
      const w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT)
      let node = null
      const sel = token.startsWith('css:') ? token.slice(4) : null
      const re = sel ? null : new RegExp(token.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z])')
      let el = null
      if (sel) el = scope.querySelector(sel)
      else { for (let n; (n = w.nextNode()); ) if (re.test(n.nodeValue)) { node = n; break }; el = node?.parentElement ?? null }
      if (!el) { out[token] = { found: false }; continue }
      const cs = getComputedStyle(el)
      const tags = []
      let depth = 0
      for (let e = el; e && e !== scope; e = e.parentElement) {
        tags.push(e.tagName)
        if (e.matches?.('.bn-block-group')) depth++
      }
      const dctEl = el.closest('[data-content-type]') ?? (el.matches('[data-content-type]') ? el : null)
      const dil = el.closest('[data-inline-content-type]')?.getAttribute('data-inline-content-type') ?? null
      const heading = el.closest('h1,h2,h3,h4,[data-content-type="heading"]')
      const level = heading ? Number(heading.getAttribute('data-level') || heading.tagName.slice(1)) || 0 : 0
      const cell = el.closest('td,th')
      const block = dctEl ?? el.closest('li,blockquote,pre,table')
      const checkbox = block?.querySelector('input[type="checkbox"]')
      const color = (s) => s.color
      const bgOf = (e) => { for (let x = e; x && x !== scope.parentElement; x = x.parentElement) { const b = getComputedStyle(x).backgroundColor; if (b && b !== 'rgba(0, 0, 0, 0)' && b !== 'transparent') return b } return '' }
      out[token] = {
        found: true, tags: tags.slice(0, 8), dct: dctEl?.getAttribute('data-content-type') ?? null, dil, level,
        toggle: !!dctEl?.querySelector('[data-toggle], .bn-toggle-button, button[aria-expanded]'),
        fw: Number(cs.fontWeight), fi: cs.fontStyle, deco: cs.textDecorationLine + ' ' + (el.closest('u,s,del,strike') ? 'u s' : '') + (el.closest('u') ? ' underline' : '') + (el.closest('s,del,strike') ? ' line-through' : ''),
        mono: /mono|courier|consolas/i.test(cs.fontFamily),
        colorDiffers: !!el.closest('[data-text-color]:not([data-text-color="default"])') || (plain ? color(cs) !== plain.color : false),
        bgSet: !!el.closest('[data-background-color]:not([data-background-color="default"])') || (bgOf(el) !== '' && (plain ? bgOf(el) !== bgOf(document.body) : true)),
        center: cs.textAlign === 'center' || !!el.closest('[data-text-alignment="center"]'),
        colspan: cell ? cell.colSpan : 0, depth: Math.max(depth, 0),
        checkbox: checkbox ? checkbox.checked : null,
        katex: !!el.closest('.katex'), hasImg: !!block?.querySelector('img') || !!el.closest('figure')?.querySelector('img'),
      }
    }
    return out
  }, [scopeSelector, features.map((f) => f[1])])
  if (raw.missing) return null
  const verdict = {}
  for (const f of features) { const d = raw[f[1]]; verdict[f[0]] = !d?.found ? null : !!f[4](d); }
  return { verdict, raw }
}
const verdictLine = (v) => Object.entries(v ?? {}).map(([k, x]) => `${k}:${x === null ? 'GONE' : x ? 'ok' : 'LOST'}`).join(' ')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

test('A width of the given doc', async ({ page }) => {
  loaded()
  await setup(page)
  const g = S.given
  rec('given', { workspace: S.wsName, title: g.title, full_width: g.full_width, locked: g.locked_at != null, kinds: kinds(g.content) })
  for (const [w, h] of [[1440, 900], [1920, 1080], [390, 844], [1024, 768]]) {
    await page.setViewportSize({ width: w, height: h })
    await open(page, `/docs/${GIVEN}`)
    rec(`width-given-${w}`, await measure(page))
    await shot(page, `width-given-${w}`)
  }
})

async function measure(page) {
  return page.evaluate(() => {
    const r = (el) => (el ? Math.round(el.getBoundingClientRect().width) : null)
    const ed = document.querySelector('.bn-editor')
    const col = ed?.closest('[data-full-width]') ?? ed?.parentElement
    const main = document.querySelector('main') ?? document.body
    const tables = [...document.querySelectorAll('.bn-editor table')].map((t) => ({ table: Math.round(t.getBoundingClientRect().width), wrap: r(t.parentElement), wrapScroll: t.parentElement?.scrollWidth, wrapClient: t.parentElement?.clientWidth }))
    return {
      inner: innerWidth, scrollW: document.documentElement.scrollWidth, main: r(main),
      column: r(col), fullAttr: col?.getAttribute('data-full-width') ?? null, columnMax: col ? getComputedStyle(col).maxWidth : null,
      editor: r(ed), editorPadL: ed ? getComputedStyle(ed).paddingLeft : null, tables,
      leftSpace: ed ? Math.round(ed.getBoundingClientRect().left - (main.getBoundingClientRect().left)) : null,
    }
  })
}

async function makePage(page, title, extra) {
  const r = await api(page, 'POST', S.P, { title })
  expect(r.status, 'create page ' + r.text).toBeLessThan(300)
  S.made.push(r.json.id); save()
  return r.json
}
const put = async (page, id, body) => { const v = (await api(page, 'GET', `${S.P}/${id}`)).json.version; return api(page, 'PATCH', `${S.P}/${id}`, { ...body, expected_version: v }) }

test('B all blocks: write by the API, open in the editor, save, reload, other readers', async ({ page }) => {
  loaded()
  await setup(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  // a task to link to, a sub page, a database page and an image file
  const projects = (await api(page, 'GET', `/api/v1/workspaces/${S.ws}/projects`)).json
  const plist = Array.isArray(projects) ? projects : projects.items
  const proj = plist.find((p) => p.name === 'General') ?? plist[0]
  const sts = (await api(page, 'GET', `/api/v1/workspaces/${S.ws}/projects/${proj.id}/statuses`)).json
  S.proj = proj.id; S.status = (Array.isArray(sts) ? sts : sts.items)[0].id
  const task = await api(page, 'POST', `/api/v1/workspaces/${S.ws}/tasks`, { project_id: proj.id, title: `${NAME} task link target`, status_id: S.status })
  expect(task.status, task.text).toBeLessThan(300)
  S.tasks.push(task.json.id); save()
  links.task = `${BASE}/projects/${proj.id}/work?task=${task.json.id}`
  const doc = await makePage(page, `${NAME} all blocks`)
  S.doc = doc.id
  const sub = (await api(page, 'POST', S.P, { title: `${NAME} UXPAGEBLOCK sub page`, parent_id: doc.id })).json
  S.made.push(sub.id)
  const db = (await api(page, 'POST', S.P, { title: `${NAME} UXDBBLOCK table`, kind: 'database' })).json
  S.made.push(db.id); save()
  const up = await page.evaluate(async ([url]) => {
    const png = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFklEQVR42mP8z8Dwn4EIwDiqkL4KAcT9GO0U4BxoAAAAAElFTkSuQmCC'), (c) => c.charCodeAt(0))
    const fd = new FormData(); fd.append('file', new File([png], 'ux.png', { type: 'image/png' }))
    const res = await fetch(url, { method: 'POST', body: fd, credentials: 'same-origin' })
    return { status: res.status, json: await res.json().catch(() => null) }
  }, [`${S.P}/${doc.id}/files`])
  const extra = [
    B('image', [], { url: up.json?.url ?? '', caption: 'UXIMAGECAP caption', name: 'ux.png', showPreview: true, previewWidth: 240, textAlignment: 'left' }),
    B('page', undefined, { pageId: sub.id }),
    B('database', undefined, { databaseId: db.database_id, linkId: '' }),
  ]
  const sent = allBlocks(extra)
  S.sent = sent; save()
  const w = await put(page, doc.id, { content: sent })
  rec('B-put-status', { status: w.status, text: w.status > 299 ? w.text : '', upload: up.status })
  expect(w.status, w.text).toBeLessThan(300)
  const feats = featureList(true)
  const stored1 = (await api(page, 'GET', `${S.P}/${doc.id}`)).json
  rec('B-stored-after-api-write', Object.fromEntries(feats.map((f) => [f[0], storedVerdict(stored1.content, f)])))

  // open in the editor
  await open(page, `/docs/${doc.id}`)
  await page.waitForSelector('.bn-editor', { timeout: 60000 })
  await page.waitForTimeout(2500)
  const ed1 = await describeScreen(page, '.bn-editor', feats)
  rec('B-editor-after-open', ed1?.verdict ?? 'no editor')
  rec('B-editor-raw', ed1?.raw)
  await shot(page, 'doc-all-blocks-editor-1440')
  rec('B-width-760', await measure(page))
  await page.screenshot({ path: path.join(shots, 'doc-all-blocks-full-page.png'), fullPage: false })
  // save through the editor: type at the end, wait, read what the server kept
  await page.locator('.bn-editor').getByText('UXEND last line').click()
  await page.keyboard.press('End')
  await page.keyboard.type(' UXEDIT')
  await page.waitForTimeout(6000)
  const stored2 = (await api(page, 'GET', `${S.P}/${doc.id}`)).json
  rec('B-stored-after-editor-save', Object.fromEntries(feats.map((f) => [f[0], storedVerdict(stored2.content, f)])))
  rec('B-kinds-after-editor-save', kinds(stored2.content))
  fs.writeFileSync(path.join(tmp, 'docs-stored-after-save.json'), JSON.stringify(stored2.content))
  await open(page, `/docs/${doc.id}`)
  await page.waitForSelector('.bn-editor', { timeout: 60000 })
  await page.waitForTimeout(2500)
  const ed2 = await describeScreen(page, '.bn-editor', feats)
  rec('B-editor-after-reload', ed2?.verdict ?? 'no editor')
  await shot(page, 'doc-all-blocks-after-reload-1440')

  // other readers of the same page
  const md = await markdownOfExport(page, doc.id)
  rec('B-export', md ? Object.fromEntries(feats.map((f) => [f[0], mdVerdict(md, f)])) : 'no export')
  const sr = await api(page, 'GET', `${S.P}/search?q=UXBOLD`)
  rec('B-search', { status: sr.status, hit: (sr.json?.items ?? []).filter((i) => i.id === doc.id).map((i) => ({ snippet: i.snippet, title: i.title })) })
  const ver = await api(page, 'GET', `${S.P}/${doc.id}/versions`)
  rec('B-versions', { status: ver.status, n: ver.json?.items?.length })
  const vid = ver.json?.items?.[0]?.id
  if (vid) {
    const v = (await api(page, 'GET', `${S.P}/${doc.id}/versions/${vid}`)).json
    rec('B-version-content', Object.fromEntries(feats.map((f) => [f[0], storedVerdict(v.content, f)])))
  }
  // locked page and palette search result
  await api(page, 'POST', `${S.P}/${doc.id}/lock`, { locked: true })
  await open(page, `/docs/${doc.id}`)
  await page.waitForSelector('.bn-editor', { timeout: 60000 })
  await page.waitForTimeout(2500)
  const ed3 = await describeScreen(page, '.bn-editor', feats)
  rec('B-editor-locked', ed3?.verdict ?? 'no editor')
  rec('B-locked-editable', await page.locator('.bn-editor [contenteditable="true"]').count())
  await shot(page, 'doc-all-blocks-locked-1440')
  await api(page, 'POST', `${S.P}/${doc.id}/lock`, { locked: false })
  await page.keyboard.press('Control+k')
  await page.waitForTimeout(800)
  await page.keyboard.type('UXBOLD')
  await page.waitForTimeout(2500)
  await shot(page, 'palette-search-uxbold')
  rec('B-palette-text', (await page.locator('[role="dialog"], [cmdk-root]').first().innerText().catch(() => '')).slice(0, 600))
  console.log('B editor open  ', verdictLine(ed1?.verdict))
  console.log('B editor reload', verdictLine(ed2?.verdict))
})

async function markdownOfExport(page, id) {
  const r = await page.context().request.get(`${BASE}${S.P}/${id}/export?format=markdown&children=false`, { timeout: 120000 })
  if (r.status() >= 300) { rec('B-export-status', [r.status(), (await r.text()).slice(0, 300)]); return null }
  const buf = await r.body()
  const zipPath = path.join(tmp, 'docs-export.zip')
  fs.writeFileSync(zipPath, buf)
  const out = path.join(tmp, 'docs-export')
  fs.rmSync(out, { recursive: true, force: true })
  require('child_process').execFileSync('python3', ['-c', 'import zipfile,sys;zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])', zipPath, out])
  const md = []
  const walk = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (fs.statSync(p).isDirectory()) walk(p); else if (n.endsWith('.md')) md.push(fs.readFileSync(p, 'utf8')) } }
  walk(out)
  fs.writeFileSync(path.join(tmp, 'docs-export.md'), md.join('\n-----\n'))
  return md.join('\n')
}

test('C task description: same content in a task, markdown copy, editor, template chips', async ({ page }) => {
  loaded()
  await setup(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  const sent = allBlocks([]).filter((b) => b.type !== 'image')
  const feats = featureList(false)
  const T0 = `${S.ws}`
  const made = await api(page, 'POST', `/api/v1/workspaces/${S.ws}/tasks`, { project_id: S.proj, title: `${NAME} task description`, status_id: S.status, description_json: sent })
  rec('C-create', { status: made.status, text: made.status > 299 ? made.text : '' })
  expect(made.status, made.text).toBeLessThan(300)
  const id = made.json.id
  S.tasks.push(id); S.task = id; save()
  const got = (await api(page, 'GET', `/api/v1/workspaces/${S.ws}/tasks/${id}`)).json
  rec('C-json-kept', Object.fromEntries(feats.map((f) => [f[0], storedVerdict(got.description_json, f)])))
  rec('C-markdown-copy', Object.fromEntries(feats.map((f) => [f[0], mdVerdict(got.description ?? '', f)])))
  fs.writeFileSync(path.join(tmp, 'docs-task-description.md'), got.description ?? '')
  await open(page, `/projects/${S.proj}/work?task=${id}`)
  await page.waitForSelector('[data-description-field] .bn-editor', { timeout: 90000 })
  await page.waitForTimeout(3000)
  const ed = await describeScreen(page, '[data-description-field]', feats)
  rec('C-task-editor', ed?.verdict ?? 'no editor')
  rec('C-task-width', await page.evaluate(() => { const e = document.querySelector('[data-description-field] .bn-editor'); const p = e?.closest('[role="dialog"], aside, [data-panel]') ?? e?.parentElement; return { editor: Math.round(e.getBoundingClientRect().width), panel: Math.round(p.getBoundingClientRect().width), vw: innerWidth, tables: [...e.querySelectorAll('table')].map((t) => ({ t: Math.round(t.getBoundingClientRect().width), sw: t.parentElement.scrollWidth, cw: t.parentElement.clientWidth })) } }))
  await shot(page, 'task-description-all-blocks-1440')
  // save through the editor and read the markdown copy and the JSON again
  await page.locator('[data-description-field] .bn-editor').getByText('UXEND last line').click()
  await page.keyboard.press('End')
  await page.keyboard.type(' UXEDIT')
  await page.waitForTimeout(7000)
  const after = (await api(page, 'GET', `/api/v1/workspaces/${S.ws}/tasks/${id}`)).json
  rec('C-json-after-editor-save', Object.fromEntries(feats.map((f) => [f[0], storedVerdict(after.description_json, f)])))
  rec('C-markdown-after-editor-save', Object.fromEntries(feats.map((f) => [f[0], mdVerdict(after.description ?? '', f)])))
  fs.writeFileSync(path.join(tmp, 'docs-task-description-after.md'), after.description ?? '')
  await open(page, `/projects/${S.proj}/work?task=${id}`)
  await page.waitForSelector('[data-description-field] .bn-editor', { timeout: 90000 })
  await page.waitForTimeout(3000)
  const ed2 = await describeScreen(page, '[data-description-field]', feats)
  rec('C-task-editor-reload', ed2?.verdict ?? 'no editor')
  await shot(page, 'task-description-after-reload-1440')
  console.log('C task editor  ', verdictLine(ed?.verdict))
  console.log('C task reload  ', verdictLine(ed2?.verdict))
  // the task page in a project with the doc templates chips
  const empty = (await api(page, 'POST', `/api/v1/workspaces/${S.ws}/tasks`, { project_id: S.proj, title: `${NAME} task template`, status_id: S.status })).json
  S.tasks.push(empty.id); save()
  await open(page, `/projects/${S.proj}/work?task=${empty.id}`)
  await page.waitForSelector('[data-description-field] .bn-editor', { timeout: 90000 })
  await page.waitForTimeout(2500)
  await shot(page, 'task-template-chips-1440')
  const chip = page.getByRole('group', { name: 'Start with a template' }).getByRole('button', { name: 'Bug report' })
  rec('C-template-chip-count', await page.getByRole('group', { name: 'Start with a template' }).getByRole('button').allInnerTexts())
  const bug = page.getByRole('group', { name: 'Start with a template' }).getByRole('button', { name: /^PRD|Product/ }).first()
  await bug.click().catch(() => chip.click())
  await page.waitForTimeout(6000)
  await shot(page, 'task-template-prd-1440')
  const t2 = (await api(page, 'GET', `/api/v1/workspaces/${S.ws}/tasks/${empty.id}`)).json
  rec('C-template-in-task', { markdown: (t2.description ?? '').slice(0, 400), kinds: kinds(t2.description_json) })
})

test('C2 doc blocks that a task description does not take', async ({ page }) => {
  loaded()
  await setup(page)
  const doc = (await api(page, 'GET', `${S.P}/${S.doc}`)).json
  const only = (doc.content ?? []).filter((b) => ['page', 'database', 'image'].includes(b.type))
  const mention = B('paragraph', [T('UXMENTIONTASK '), { type: 'mention', props: { userId: S.me ?? '', name: 'Maya Okafor' } }])
  const r = await api(page, 'POST', `/api/v1/workspaces/${S.ws}/tasks`, { project_id: S.proj, title: `${NAME} task keeps what`, status_id: S.status, description_json: [...only, mention] })
  rec('C2-create', { status: r.status, text: r.status > 299 ? r.text : '' })
  if (r.status < 300) {
    S.tasks.push(r.json.id); save()
    const got = (await api(page, 'GET', `/api/v1/workspaces/${S.ws}/tasks/${r.json.id}`)).json
    rec('C2-sent-kinds', kinds([...only, mention]))
    rec('C2-kept-kinds', kinds(got.description_json))
    rec('C2-image-url-kept', JSON.stringify(got.description_json).includes('/api/v1/'))
    rec('C2-markdown', (got.description ?? '').slice(0, 300))
  }
})

const TEMPLATES = ['blank', 'prd', 'test-plan', 'test-matrix', 'bug', 'story', 'meeting', 'brief', 'decision', 'weekly', 'retro', 'checklist']
const TNAMES = { prd: 'PRD', 'test-plan': 'Test plan', 'test-matrix': 'Test matrix', bug: 'Bug report', story: 'User story', meeting: 'Meeting notes', brief: 'Project brief', decision: 'Decision record', weekly: 'Weekly update', retro: 'Retro', checklist: 'Checklist' }

test('D each template from the picker: look in the editor, reload, stored shape', async ({ page }) => {
  loaded()
  await setup(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  const res = {}
  for (const id of TEMPLATES.filter((t) => t !== 'blank')) {
    const doc = await makePage(page, `${NAME} template ${id}`)
    await open(page, `/docs/${doc.id}`)
    await page.waitForSelector('.bn-editor', { timeout: 60000 })
    await page.waitForTimeout(1500)
    const group = page.getByRole('group', { name: 'Start with a template' })
    const direct = group.getByRole('button', { name: TNAMES[id], exact: true })
    if (await direct.count()) await direct.click()
    else {
      await group.getByRole('button', { name: 'More templates' }).click()
      await page.getByPlaceholder('Search templates').fill(TNAMES[id])
      await page.waitForTimeout(500)
      await page.getByRole('option', { name: new RegExp(TNAMES[id]) }).first().click().catch(async () => { await page.getByText(TNAMES[id], { exact: true }).last().click() })
    }
    await page.waitForTimeout(id === 'test-matrix' ? 9000 : 4500)
    await shot(page, `template-${id}-edit-1440`)
    const read = async () => {
      const d = (await api(page, 'GET', `${S.P}/${doc.id}`)).json
      return d
    }
    const d = await read()
    await open(page, `/docs/${doc.id}`)
    await page.waitForTimeout(2500)
    await shot(page, `template-${id}-reload-1440`)
    const ui = await page.evaluate(() => {
      const ed = document.querySelector('.bn-editor')
      const blocks = [...(ed?.querySelectorAll('[data-content-type]') ?? [])]
      const first = blocks[0]
      const emptyBullets = blocks.filter((b) => b.getAttribute('data-content-type') === 'bulletListItem' && !b.textContent.trim()).length
      const hs = [...(ed?.querySelectorAll('[data-content-type="heading"]') ?? [])].map((h) => ({ lvl: h.getAttribute('data-level'), fs: getComputedStyle(h.querySelector('.bn-inline-content') ?? h).fontSize }))
      return { firstType: first?.getAttribute('data-content-type'), firstEmpty: !first?.textContent.trim(), emptyBullets, headings: hs.length, h2size: hs[0]?.fs, chipsStillShown: !!document.querySelector('[aria-label="Start with a template"]'), isDatabase: !!document.querySelector('table, [data-view]') && !ed }
    })
    res[id] = { kinds: kinds(d.content), kind: d.kind, database: d.database_id ? 'yes' : 'no', ui }
    rec('D-templates', res)
  }
  console.log(JSON.stringify(res))
})

test('E width: toggle, per page memory, wide table and database, comments panel, 1920 and 390', async ({ page }) => {
  loaded()
  await setup(page)
  const db = (await api(page, 'POST', S.P, { title: `${NAME} wide db`, kind: 'database' })).json
  S.made.push(db.id)
  const doc = await makePage(page, `${NAME} width`)
  S.wide = doc.id; save()
  const cols = 8
  const row = (p) => ({ cells: Array.from({ length: cols }, (_, i) => cell(`${p} column ${i + 1} with some longer words`)) })
  const long = 'Long paragraph '.repeat(40)
  await put(page, doc.id, { content: [
    B('heading', [T('UXH1 width test')], { level: 1 }), B('paragraph', [T(long)]),
    B('table', { type: 'tableContent', columnWidths: Array(cols).fill(200), headerRows: 1, rows: [row('head'), row('r1'), row('r2')] }),
    B('codeBlock', [T('const aVeryLongLineOfCode = "' + 'x'.repeat(160) + '"')], { language: 'typescript' }),
    B('database', undefined, { databaseId: db.database_id, linkId: '' }), B('paragraph', [T('UXEND')]),
  ] })
  const out = {}
  for (const [w, h] of [[1440, 900], [1920, 1080], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h })
    await open(page, `/docs/${doc.id}`)
    await page.waitForSelector('.bn-editor', { timeout: 60000 })
    await page.waitForTimeout(3000)
    out[`default-${w}`] = await measure(page)
    await shot(page, `width-default-${w}`)
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page, `/docs/${doc.id}`)
  await page.waitForSelector('.bn-editor', { timeout: 60000 })
  await page.getByRole('button', { name: 'Page options', exact: true }).click()
  await page.waitForTimeout(600)
  await shot(page, 'width-page-menu-1440')
  rec('E-menu-items', await page.getByRole('menuitem').allInnerTexts().catch(() => []))
  rec('E-menu-checkbox-items', await page.getByRole('menuitemcheckbox').allInnerTexts().catch(() => []))
  await page.getByRole('menuitemcheckbox', { name: /Full width/ }).click()
  await page.waitForTimeout(2500)
  const afterApi = (await api(page, 'GET', `${S.P}/${doc.id}`)).json
  out['saved-full_width'] = afterApi.full_width
  for (const [w, h] of [[1440, 900], [1920, 1080], [390, 844], [1024, 768]]) {
    await page.setViewportSize({ width: w, height: h })
    await open(page, `/docs/${doc.id}`)
    await page.waitForSelector('.bn-editor', { timeout: 60000 })
    await page.waitForTimeout(3000)
    out[`full-${w}`] = await measure(page)
    await shot(page, `width-full-${w}`)
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.getByRole('button', { name: /Comments/ }).first().click().catch(() => {})
  await page.waitForTimeout(1500)
  out['full-1440-with-comments'] = await measure(page)
  await shot(page, 'width-full-comments-1440')
  // a new page: is the choice remembered?
  const fresh = await makePage(page, `${NAME} width fresh`)
  out['fresh-page-full_width'] = (await api(page, 'GET', `${S.P}/${fresh.id}`)).json.full_width
  // the same page for a person who only reads it (member1 is checked in the role run, here the locked view)
  rec('E-width', out)
  await page.setViewportSize({ width: 1440, height: 900 })
  console.log(JSON.stringify(out))
})

test('F cleanup', async ({ page }) => {
  loaded()
  await setup(page)
  const gone = []
  const lp = (await api(page, 'GET', S.P)).json
  const pages = (Array.isArray(lp) ? lp : lp.items ?? []).filter((p) => (p.title ?? '').startsWith(NAME))
  for (const pg of pages) {
    const full = (await api(page, 'GET', `${S.P}/${pg.id}`)).json
    const a = await api(page, 'DELETE', `${S.P}/${pg.id}?expected_version=${full.version}`)
    gone.push(['trash', a.status, a.status > 299 ? a.text.slice(100, 220) : ''])
  }
  const lt = await api(page, 'GET', `/api/v1/workspaces/${S.ws}/pages/trash`)
  for (const pg of (lt.json?.items ?? []).filter((p) => (p.title ?? '').startsWith(NAME))) {
    const b = await api(page, 'DELETE', `${S.P}/${pg.id}/permanent?expected_version=${pg.version ?? 0}`)
    gone.push(['purge', b.status, b.status > 299 ? b.text.slice(100, 220) : ''])
  }
  const tl = await api(page, 'GET', `/api/v1/workspaces/${S.ws}/tasks?project_id=${S.proj}&limit=200`)
  const tasks = (tl.json?.items ?? []).filter((t) => (t.title ?? '').startsWith(NAME))
  for (const t of tasks) {
    const d = await api(page, 'DELETE', `/api/v1/workspaces/${S.ws}/tasks/${t.id}?expected_version=${t.version}`)
    gone.push(['task', d.status, d.status > 299 ? d.text.slice(100, 220) : ''])
  }
  rec('F-cleanup', { listStatus: lp ? 1 : 0, pages: pages.length, trashSeen: (lt.json?.items ?? []).length, tasksSeen: (tl.json?.items ?? []).length, gone })
})
