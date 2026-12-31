import { afterEach, expect, mock, test } from 'bun:test'
import { DOC_TEMPLATES } from './templates'
import { MATRIX_STATUS, setUpMatrix } from './matrix'
import { setUpTemplate } from './risks'

const original = globalThis.fetch
afterEach(() => { globalThis.fetch = original })

test('the Test plan has the six headings of the QA plan', () => {
  const plan = DOC_TEMPLATES.find((template) => template.id === 'test-plan')!
  expect(plan.markdown.match(/^## .+$/gm)).toEqual(['## Scope', '## Environments', '## Risks', '## Entry and exit rules', '## Schedule', '## Sign-off'])
  expect(plan.database).toBeUndefined()
})

test('the Test matrix is a database template described by its Result column', () => {
  const matrix = DOC_TEMPLATES.find((template) => template.id === 'test-matrix')!
  expect(matrix.database).toBe(true)
  expect(matrix.description).toContain('Result column')
  expect(MATRIX_STATUS.map((option) => option.name)).toEqual(['Pass', 'Fail', 'Blocked', 'Not run'])
})

test('setUpMatrix renames, adds the columns, counts in the table and adds a board grouped by Result', async () => {
  const calls: string[] = []
  const bodies: Record<string, unknown>[] = []
  let made = 0
  globalThis.fetch = mock(async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init)
    const path = new URL(request.url).pathname
    calls.push(`${request.method} ${path.split('/databases/')[1] ?? ''}`)
    if (request.method === 'GET') return Response.json({ database: { id: 'd1' }, properties: [{ id: 'title1', name: 'Name', type: 'title', position: 0, config: {} }, { id: 'tags1', name: 'Tags', type: 'multi_select', position: 1, config: {} }], views: [{ id: 'v1', name: 'Table', type: 'table', position: 0, config: {} }], rows: [], templates: [] })
    bodies.push((await request.json()) as Record<string, unknown>)
    made += 1
    return Response.json({ id: `p${made}`, name: 'x', type: 'text', config: {}, position: made }, { status: 200 })
  }) as unknown as typeof fetch
  await setUpMatrix('w1', 'd1')
  expect(calls.filter((call) => call.startsWith('POST')).length).toBe(8)
  const names = bodies.map((body) => body.name).filter(Boolean)
  expect(names).toEqual(['Case', 'Platform', 'Feature', 'Role', 'Result', 'Build', 'Run by', 'Evidence', 'Linked bug', 'By result'])
  const board = bodies.find((body) => body.type === 'board')!
  expect(board.name).toBe('By result')
  expect((board.config as { group_by: string }).group_by).toBeTruthy()
  const table = bodies.find((body) => JSON.stringify(body).includes('count_all'))!
  expect((table.config as { group_by?: string }).group_by).toBeUndefined()
    // seven columns fit the page width, the two long ones start hidden
    const columns = (table.config as { columns: { hidden: boolean; width: number }[] }).columns
    expect(columns.filter((column) => !column.hidden)).toHaveLength(7)
    expect(columns.filter((column) => column.hidden)).toHaveLength(2)
    expect(columns.filter((column) => !column.hidden).reduce((sum, column) => sum + column.width, 0)).toBeLessThan(700)
})

test('the Risk register is a database template and sets up its columns', async () => {
  const risks = DOC_TEMPLATES.find((template) => template.id === 'risk-register')!
  expect(risks.database).toBe(true)
  const calls: string[] = []
  const bodies: Record<string, unknown>[] = []
  let made = 0
  globalThis.fetch = mock(async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init)
    calls.push(request.method)
    if (request.method === 'GET') return Response.json({ database: { id: 'd1' }, properties: [{ id: 'title1', name: 'Name', type: 'title', position: 0, config: {} }, { id: 'tags1', name: 'Tags', type: 'multi_select', position: 1, config: {} }], views: [], rows: [], templates: [] })
    if (request.method === 'POST') bodies.push((await request.json()) as Record<string, unknown>)
    made += 1
    return Response.json({ id: `p${made}`, name: 'x', type: 'text', config: {}, position: made }, { status: 200 })
  }) as unknown as typeof fetch
  await setUpTemplate('risk-register', 'w1', 'd1')
  expect(bodies.map((body) => body.name)).toEqual(['Likelihood', 'Impact', 'Score', 'Owner', 'Mitigation', 'Status'])
  expect(calls).toContain('DELETE')
})

test('the Test plan starts with a line, entry and exit rules and sign-off rows', () => {
  const md = DOC_TEMPLATES.find((template) => template.id === 'test-plan')!.markdown
  expect(md.startsWith('Results of each run')).toBe(true)
  expect(md).toContain('**Exit.** No Sev1 or Sev2 bug is open.')
  expect(md).toContain('| Owner |  | Not signed |')
})

test('the Test plan holds real tables and the templates of the last release carry the New flag', () => {
  const plan = DOC_TEMPLATES.find((template) => template.id === 'test-plan')!
  expect(plan.markdown).toContain('| Risk | Likelihood | Impact | Owner |')
  expect(plan.markdown).toContain('| --- | --- | --- |')
  expect(DOC_TEMPLATES.filter((template) => template.isNew).map((template) => template.id)).toEqual(['test-plan', 'test-matrix', 'risk-register', 'bug'])
})
