import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, waitFor, within } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { AlignmentPage } from './AlignmentPage'
import { buildTree } from './alignmentNodes'
import { wideScreen } from '@/test/wide'
import { expectHeader } from '@/test/header'

wideScreen()

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const hana = { id: 'u', name: 'Hana Kimura' }
const maya = { id: 'm', name: 'Maya Okafor' }
const kr = { id: 'k1', name: 'Tasks done', how: 'typed', unit: 'number', start: 0, target: 22, actual: 14, state: 'at_risk', percent: 64, expected: null, due: null, direction: 'up', project_id: 'p2', milestone_id: null, reason: null, history: [], owner: maya, source: null, can_type: true }
const objective = (id: string, name: string, level: string, owner: object, extra: object = {}) => ({ id, name, level, team_id: null, parent_id: null, score: 50, state: 'on_track', people: 1, visible: 'everyone', on_track: 0, project_ids: [], owner, key_results: [], risk_reason: null, ...extra })
const projects = ['Alpha', 'Beta', 'Gamma', 'Delta'].map((name, i) => ({ id: `p${i + 1}`, name, ...(i === 0 ? { score: 40, due: '2026-12-20', lead: hana } : {}) }))
const more = Array.from({ length: 7 }, (_, i) => ({ id: `m${i + 1}`, name: `More ${i + 1}` }))

/** A tiny server: it keeps what a PATCH changes, so the page can refetch the truth. */
function serve(withCoverage = true, big = false, looseCount = 0) {
  const objectives: Record<string, unknown>[] = [
    objective('c1', 'Reduce churn', 'company', hana, { project_ids: ['p1'] }),
    objective('t1', 'Deliver on time', 'team', maya, { parent_id: 'c1', project_ids: ['p2'], key_results: [kr], team_id: 'tm1' }),
    objective('t2', 'Hire a fourth', 'team', maya, { team_id: 'tm2' }),
    objective('c2', 'Grow income', 'company', hana),
    ...(big ? [objective('c3', 'Big goal', 'company', hana, { project_ids: more.map((p) => p.id) })] : []),
  ]
  const patches: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (url.pathname.endsWith('/auth/me')) return Response.json({ id: 'u', display_name: 'Hana Kimura', email: 'h@example.com' })
    if (init?.method === 'PATCH') {
      patches.push(`${url.pathname.split('/').pop()} ${init.body}`)
      Object.assign(objectives.find((o) => url.pathname.endsWith(`/${o.id}`))!, JSON.parse(String(init.body)))
      return Response.json({ ok: true })
    }
    if (/\/objectives$/.test(url.pathname)) {
      const served = new Set(objectives.flatMap((o) => o.project_ids as string[]))
      const all = [...projects, ...Array.from({ length: looseCount }, (_, i) => ({ id: `x${i}`, name: `Extra ${i + 1}` }))]
    const loose = all.filter((p) => !served.has(p.id))
      const teams = objectives.filter((o) => o.level === 'team')
      return Response.json({
        period: '2026-Q4', start: '2026-10-01', end: '2026-12-31', days_left: 5, starts_in: 0, gone: 0, ended: false, closed: null, can_edit: true, can_reopen: false,
        projects: big ? [...all, ...more] : all, members: [], objectives, teams: [{ id: 'tm1', name: 'Product', member_ids: [] }, { id: 'tm2', name: 'Client', member_ids: [] }], within: null,
        coverage: withCoverage ? { projects_total: all.length, projects_serving: all.length - loose.length, team_total: 2, team_with_parent: teams.filter((o) => o.parent_id).length, with_key_result: 1, not_aligned: { objectives: teams.filter((o) => !o.parent_id).length, projects: loose.slice(0, 60), projects_count: loose.length } } : undefined,
      })
    }
    return Response.json({ ok: true, items: [] })
  }) as typeof fetch
  return patches
}

const show = () => renderWithWorkspace(<AlignmentPage />, { path: '/alignment?period=2026-Q4' })

test('the tree has four levels, collapses, and Not aligned stays visible', async () => {
  serve()
  show()
  await screen.findByRole('tree')
  const levels = () => screen.getAllByRole('treeitem').map((row) => row.getAttribute('aria-level'))
  expect(new Set(levels())).toEqual(new Set(['1', '2', '3', '4']))
  await userEvent.click(screen.getByRole('button', { name: 'Collapse Reduce churn' }))
  expect(screen.getAllByRole('treeitem')).toHaveLength(2)
  const group = screen.getByRole('region', { name: 'Not aligned' })
  expect(within(group).getByText('3')).toBeTruthy()
})

test('Link to objective moves the project out of the group, coverage goes up, Undo reverts', async () => {
  const patches = serve()
  show()
  await screen.findByText('2 of 4 projects serve an objective')
  await userEvent.click(screen.getAllByRole('button', { name: 'Link to objective' })[0]!)
  await userEvent.click(await screen.findByRole('option', { name: /Grow income/ }))
  expect(patches).toHaveLength(0)
    await userEvent.click(screen.getByRole('button', { name: 'Link project' }))
    await screen.findByText('3 of 4 projects serve an objective')
  expect(within(screen.getByRole('region', { name: 'Not aligned' })).queryByText('Gamma')).toBeNull()
  expect(patches).toEqual(['c2 {"project_ids":["p3"]}'])
  await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  await screen.findByText('2 of 4 projects serve an objective')
  await waitFor(() => expect(patches).toHaveLength(2))
})

test('Set parent picks a company objective', async () => {
  const patches = serve()
  show()
  await userEvent.click(await screen.findByRole('button', { name: 'Set parent' }))
  await userEvent.click(await screen.findByRole('option', { name: /Grow income/ }))
  await waitFor(() => expect(patches).toEqual(['t2 {"parent_id":"c2"}']))
  expect(screen.queryByRole('button', { name: 'Set parent' })).toBeNull()
})

test('Not aligned only hides the tree', async () => {
  serve()
  show()
  await screen.findByRole('tree')
  await userEvent.click(screen.getByRole('switch', { name: 'Not aligned only' }))
  expect(screen.queryByRole('tree')).toBeNull()
  expect(screen.getByRole('region', { name: 'Not aligned' })).toBeTruthy()
})

test('a lead narrows the tree, and no Month or Year switch is drawn', async () => {
  serve()
  show()
  await screen.findByRole('tree')
  expect(screen.queryByRole('button', { name: /^(Month|Year)$/ })).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: /^Maya Okafor/ }))
  expect(screen.queryByText('Grow income', { selector: 'span' })).toBeNull()
  expect(screen.getByText('Deliver on time')).toBeTruthy()
})

test('a click opens the panel, Esc closes it', async () => {
  serve()
  show()
  await userEvent.click(await screen.findByRole('button', { name: /^Reduce churn/ }))
  expect(await screen.findByText('Open objective')).toBeTruthy()
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByText('Open objective')).toBeNull())
})

test('without coverage from the server the cards hide and the page still works', async () => {
  serve(false)
  show()
  await screen.findByRole('tree')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Alignment')
  expect(screen.queryByText('Projects serving an objective')).toBeNull()
})

test('an objective filter keeps that objective and what is under it', async () => {
  serve()
  renderWithWorkspace(<AlignmentPage />, { path: '/alignment?period=2026-Q4&objective=c1' })
  await screen.findByRole('tree')
  expect(screen.getByRole('treeitem', { name: /Reduce churn/ })).toBeTruthy()
  expect(screen.getByRole('treeitem', { name: /Deliver on time/ })).toBeTruthy()
  expect(screen.queryByRole('treeitem', { name: /Grow income/ })).toBeNull()
  expect(screen.queryByRole('region', { name: 'Not aligned' })).toBeNull()
})

test('a team filter keeps that team and its parent, and the menu counts the team objectives', async () => {
  serve()
  renderWithWorkspace(<AlignmentPage />, { path: '/alignment?period=2026-Q4&team=tm1' })
  await screen.findByRole('tree')
  expect(screen.getByRole('treeitem', { name: /Deliver on time/ })).toBeTruthy()
  expect(screen.queryByRole('treeitem', { name: /Grow income/ })).toBeNull()
  await userEvent.click(screen.getByRole('combobox', { name: 'Team' }))
  expect(screen.getByRole('option', { name: 'Client 1' })).toBeTruthy()
})

test('project rows show their own score, due date and lead', async () => {
  serve()
  show()
  const row = await screen.findByRole('treeitem', { name: /Alpha/ })
  expect(within(row).getByText('40%')).toBeTruthy()
  expect(within(row).getByText(/^Due /)).toBeTruthy()
  expect(row.querySelectorAll('[data-guide]')).toHaveLength(1)
})

test('an objective shows 5 projects, then a button for the rest', async () => {
  serve(true, true)
  show()
  await screen.findByRole('tree')
  expect(screen.getAllByRole('treeitem', { name: /^More / })).toHaveLength(5)
  await userEvent.click(screen.getByRole('button', { name: 'Show 2 more projects' }))
  expect(screen.getAllByRole('treeitem', { name: /^More / })).toHaveLength(7)
  expect(screen.queryByRole('button', { name: /more projects/ })).toBeNull()
})

test('the Map toggle shows from 768 px, switches the tree to the map and is gone on a phone', async () => {
  const media = window.matchMedia
  const at = (wide: boolean) => {
    window.matchMedia = ((query: string) => ({ matches: wide, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
  }
  at(false)
  serve()
  show()
  await screen.findByRole('tree')
  expect(screen.queryByRole('button', { name: 'Map' })).toBeNull()
  cleanup()
  at(true)
  show()
  await userEvent.click(await screen.findByRole('button', { name: 'Map' }))
  expect(await screen.findByRole('region', { name: /^Company objectives/ })).toBeTruthy()
  expect(screen.queryByRole('tree')).toBeNull()
  window.matchMedia = media
})

test('Not aligned shows the real total, 50 rows at a time, then points to Projects', async () => {
  serve(true, false, 130)
  show()
  const group = await screen.findByRole('region', { name: 'Not aligned' })
  // 1 objective + 132 projects, though the server list holds 60 names
  expect(within(group).getByText('133')).toBeTruthy()
  expect(within(group).getByText('Showing 50 of 132 projects')).toBeTruthy()
  expect(within(group).getAllByRole('button', { name: 'Link to objective' })).toHaveLength(50)
  await userEvent.click(within(group).getByRole('button', { name: 'Show more' }))
  expect(within(group).getAllByRole('button', { name: 'Link to objective' })).toHaveLength(60)
  expect(within(group).queryByRole('button', { name: 'Show more' })).toBeNull()
  expect(within(group).getByText('Showing 60 of 132 projects')).toBeTruthy()
  expect(within(group).getByRole('link', { name: 'Open Projects for the rest' })).toBeTruthy()
})

test('the tree rows have one tab stop and move with the arrow keys', async () => {
  serve()
  show()
  await screen.findByRole('tree')
  const rows = screen.getAllByRole('treeitem')
  expect(rows.filter((r) => r.tabIndex === 0)).toHaveLength(1)
  rows[0].focus()
  await userEvent.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(rows[1])
  expect(rows[1].tabIndex).toBe(0)
  expect(rows[0].tabIndex).toBe(-1)
  await userEvent.keyboard('{End}')
  expect(document.activeElement).toBe(rows[rows.length - 1])
  await userEvent.keyboard('{Home}')
  expect(document.activeElement).toBe(rows[0])
  await userEvent.keyboard('{ArrowLeft}')
  expect(rows[0].getAttribute('aria-expanded')).toBe('false')
  await userEvent.keyboard('{ArrowRight}')
  expect(rows[0].getAttribute('aria-expanded')).toBe('true')
  // an open parent: Right goes to its first child, Left on a leaf goes back to the parent
  await userEvent.keyboard('{ArrowRight}')
  const open = screen.getAllByRole('treeitem')
  expect(document.activeElement).toBe(open[1])
  const leaf = open.findLast((r) => !r.hasAttribute('aria-expanded') && Number(r.getAttribute('aria-level')) > 1)
  leaf?.focus()
  await userEvent.keyboard('{ArrowLeft}')
  expect(Number(document.activeElement?.getAttribute('aria-level'))).toBeLessThan(Number(leaf?.getAttribute('aria-level')))
  open[0].focus()
  await userEvent.keyboard('{Enter}')
  expect(await screen.findByText('Open objective')).toBeTruthy()
})

test('the node panel is an overlay below 1100 px and a column beside the tree from 1100', async () => {
  const width = window.innerWidth
  for (const [w, overlay] of [[1024, true], [1280, false]] as const) {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: w })
    serve()
    const view = show()
    await userEvent.click(await screen.findByRole('button', { name: /^Reduce churn/ }))
    const panel = await screen.findByLabelText('Reduce churn', { selector: 'aside' })
    expect(panel.classList.contains('fixed')).toBe(overlay)
    expect(panel.classList.contains('align-panel')).toBe(true)
    view.unmount()
  }
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width })
})

test('the count line says what is shown, also with Not aligned only', async () => {
  serve()
  show()
  await screen.findByRole('tree')
  await userEvent.click(screen.getByRole('switch', { name: 'Not aligned only' }))
  expect(screen.getByText('Showing 1 objective and 2 projects')).toBeTruthy()
})

test('Scope has one name for my objectives: Mine', async () => {
  serve()
  show()
  await userEvent.click(await screen.findByRole('combobox', { name: 'Scope' }))
  expect(screen.getByRole('option', { name: /^Mine/ })).toBeTruthy()
  expect(screen.queryByRole('option', { name: /Objectives I lead/ })).toBeNull()
})

test('a linked project row is opened and flashed', async () => {
  serve()
  show()
  await screen.findByRole('tree')
  await userEvent.click(screen.getAllByRole('button', { name: 'Link to objective' })[0])
  await userEvent.click(await screen.findByRole('option', { name: /Grow income/ }))
  await userEvent.click(screen.getByRole('button', { name: 'Link project' }))
  await waitFor(() => expect(screen.getByRole('treeitem', { name: /Gamma/ }).getAttribute('data-flash')).toBe('true'))
})

test('an objective row counts key results on track the way the Objectives page does', () => {
  const o = objective('c1', 'Reduce churn', 'company', hana, { key_results: [kr, kr], on_track: 1 })
  const [root] = buildTree({ objectives: [o], projects: [], teams: [] } as never, [o as never], 'all', [])
  expect(root.sub).toContain('1 of 2 key results on track')
})

test('the header is concept A: one h1, the 7 tabs, one 44 px control row', async () => {
  serve()
  show()
  await expectHeader('Alignment')
})
