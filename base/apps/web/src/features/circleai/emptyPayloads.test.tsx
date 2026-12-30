import { afterEach, beforeEach, expect, spyOn, test } from 'bun:test'
import { cleanup } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './home/HomePage'
import { ObjectivesPage } from './planning/ObjectivesPage'
import { ReleasePage } from './release/ReleasePage'
import { WorkloadPage } from './workload/WorkloadPage'
import { MyTasks } from './work/MyTasks'
import { Route, Routes } from 'react-router'

// The live Release page crashed on a null release that every test had filled in. Here the API has nothing:
// no release, no members, no objectives, and every list empty. The page must render without an error.
const original = globalThis.fetch
let errors: unknown[][]
beforeEach(() => {
  errors = []
  window.addEventListener('error', (e) => e.preventDefault())
  spyOn(console, 'error').mockImplementation((...args) => void (String(args[0]).includes('act(') || errors.push(args)))
})
afterEach(() => {
  globalThis.fetch = original
  cleanup()
})

const empty = {
  items: [], next_cursor: null, scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [],
  objectives: [], members: [], releases: [], milestones: [], tasks: [], problems: [], period: '2026-Q4', ended: false,
  unit: 'points', default_week: 10, set: {}, from: '2026-12-01', to: '2026-12-07', total: 0,
}
const gate = {
  tracking: true, verdict: { state: 'at_risk', pass: 0, fail: 0, wait: 0, total: 0, reason: '' },
  tests: { found: false, cases: 0, passed: 0, blocked: 0 },
  bugs: { open: 0, open_by_severity: {}, oldest_days: null, opened_week: 0, closed_week: 0 },
  attention: [], project: 'Meridian', launch: null, checked_at: '2026-12-23T00:00:00Z', blockers: [], checks: [], signers: [],
  custom_signers: false, red: 0, go_ok: false, go_label: null, no_go_ok: false, can_record: false, can_set_signers: false,
  can_sign: false, past: [], summary: null, members: [],
}
const reply = (url: string, payload: object) =>
  /\/releases\b/.test(url) ? [] : /\/release\b/.test(url) ? { ...gate, release: null } : /\/workload\/teams/.test(url) ? [] : payload
const pages: [string, string, React.ReactNode][] = [
  ['Release', '/projects/p1/release', <ReleasePage key="release-releasepage" />],
  ['Workload', '/workload', <WorkloadPage key="workload-workloadpage" />],
  ['Objectives', '/objectives', <ObjectivesPage key="objectives-objectivespage" />],
  ['Home', '/projects/p1/home', <HomePage key="home-homepage" />],
]

for (const [payloadName, payload] of [['empty lists', empty]] as const) {
  for (const [name, path, element] of pages) {
    test(`${name} renders with ${payloadName} from the API`, async () => {
      globalThis.fetch = (async (input: RequestInfo | URL) => Response.json(reply(String(input instanceof URL ? input.href : typeof input === "string" ? input : input.url), payload))) as unknown as typeof fetch
      renderWithWorkspace(<Routes><Route path={path} element={element} /></Routes>, { path })
      await new Promise((resolve) => setTimeout(resolve, 400))
      expect(errors.map((args) => String(args[0]))).toEqual([])
    })
  }
}

test('My tasks renders with no tasks', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => Response.json(reply(String(input instanceof URL ? input.href : typeof input === "string" ? input : input.url), empty))) as unknown as typeof fetch
  renderWithWorkspace(<MyTasks records={[]} statuses={[]} projects={[]} milestones={[]} onOpen={() => {}} onStatus={() => {}} onNew={() => {}} />)
  await new Promise((resolve) => setTimeout(resolve, 400))
  expect(errors.map((args) => String(args[0]))).toEqual([])
})
