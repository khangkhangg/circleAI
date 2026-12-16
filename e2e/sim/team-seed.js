// Content for the "team working together" seed of the PW sim Hotel PMS project. Pure data and text builders, no network.
// Everything is tagged "PW sim". The runner is e2e/playwright/sim-team.spec.js.
const MARK = 'PW sim team seed v1'
const day = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10)

// Who does what. Only one real account exists (see SIMULATION.md "Team simulation"), so a role is a label, not an assignee.
const roles = [
  { key: 'pm', label: 'PW sim role PM', name: 'Owner and PM', day: ['Plans the week and moves milestone dates', 'Runs the sprint review and writes decisions', 'Answers the partner and updates the key results'] },
  { key: 'design', label: 'PW sim role Designer', name: 'Designer', day: ['Draws the screens for the next sprint', 'Reviews builds against the drawings', 'Writes the empty and error states'] },
  { key: 'eng1', label: 'PW sim role Engineer 1', name: 'Engineer 1', day: ['Builds booking and front desk tasks', 'Reviews engineer 2 code', 'Fixes bugs from QA'] },
  { key: 'eng2', label: 'PW sim role Engineer 2', name: 'Engineer 2', day: ['Builds channel sync and billing tasks', 'Writes the API spec', 'Pairs with ops on the sync queue'] },
  { key: 'qa', label: 'PW sim role QA', name: 'QA', day: ['Writes test cases from the acceptance lines', 'Tests the build and files bugs as tasks', 'Signs off a milestone'] },
  { key: 'ops', label: 'PW sim role Ops', name: 'Ops and DevOps', day: ['Keeps staging and backups healthy', 'Watches sync lag and alerts', 'Writes the runbook and the rollback plan'] },
  { key: 'viewer', label: 'PW sim role Viewer', name: 'Viewer (stakeholder)', day: ['Reads Home, the roadmap and Insights', 'Comments on a task', 'Cannot edit: the app has no viewer role, so this needs a guest share link'] },
]
const roleOf = (feature) => /Front desk|Reservations|Guest|Multi/.test(feature) ? 'eng1' : /Rate|Channel|Billing|Payments/.test(feature) ? 'eng2' : /Housekeeping/.test(feature) ? 'design' : /Operations/.test(feature) ? 'ops' : /Launch|Reports/.test(feature) ? 'pm' : 'qa'

const priorities = ['urgent', 'high', 'medium', 'medium', 'low', 'high', 'medium', 'low']

function description(title, feature, role, milestone) {
  const r = roles.find((x) => x.key === role)
  return [
    MARK,
    `Goal: ${title.replace('PW sim ', '')} for ${feature.replace('PW sim ', '')}, done in ${milestone.replace('PW sim ', '')}.`,
    `Who: ${r.name}.`,
    'Acceptance criteria:',
    `- A front desk user can do this without help from the team.`,
    `- It works for one property and for a chain.`,
    `- The change has a test and a line in the release notes.`,
    `- An error shows a plain message and the data stays unchanged.`,
  ].join('\n')
}

const subTasks = (title) => ['Write the acceptance test', 'Build it', 'Review and fix', 'Update the docs'].map((s) => `PW sim ${s}: ${title.replace('PW sim ', '')}`)

// Milestone dates counted from today: 2 late, the rest ahead
const offsets = [-45, -14, 14, 40, 70, 100, 130, 160]
const milestoneDates = (today) => offsets.map((o) => day(today, o))

const contextEntries = [
  ['brief', 'PW sim Brief: one system for rooms, rates, channels and billing for hotel chains in Vietnam. Pilot with 3 hotels.'],
  ['rules', 'PW sim Rules: every write to a channel carries an idempotency key. No release on a Friday.'],
  ['guardrails', 'PW sim Guardrails: never store card numbers, only gateway tokens. Never send a guest email from staging.'],
  ['policies', 'PW sim Policies: the OTA partner sees only rate and availability data, never guest notes.'],
  ['glossary', 'PW sim Glossary: ADR is average daily rate. RevPAR is revenue per available room. Folio is the bill of one stay.'],
  ['rules', 'PW sim Rules: the PM changes milestone dates, the tech lead changes scope, QA signs off a milestone.'],
]
const decisions = [
  ['PW sim Keep one database per chain', 'A property id on every row is simpler to back up and to move.'],
  ['PW sim Launch with 3 channels, not 5', 'Booking.com, Expedia and Agoda cover the pilot hotels. Others wait for release 2.'],
  ['PW sim Loyalty tiers move out of release 1', 'The pilot hotels do not use them, and billing needs the time.'],
  ['PW sim Card data stays at the gateway', 'Only tokens are stored, which keeps the system out of the heaviest audit.'],
  ['PW sim Core PMS date moves once, not twice', 'A second slip needs the owner to cut scope first.'],
]
const prds = ['Reservations', 'Rate and availability sync', 'Front desk', 'Billing and invoices', 'Channel manager', 'Launch readiness'].map((n) => ({
  title: `PW sim PRD ${n}`,
  text: [`# PRD: ${n}`, '', '## Problem', `Staff lose time because ${n.toLowerCase()} is split over tools.`, '', '## Users', 'Front desk, revenue manager, owner.', '', '## Scope', `The ${n.toLowerCase()} screens, the API and the reports.`, '', '## Acceptance', '- Works for one property and for a chain.', '- Every change is in the audit trail.', '- No data loss when a channel is down.', '', `Seed: ${MARK}`].join('\n'),
}))
const comments = [
  ['pm', 'Moved the date after the design review, owner knows.'], ['design', 'Drawing is ready in the doc, please check the empty state.'],
  ['eng1', 'Branch is up, waiting for the API spec line on retries.'], ['eng2', 'Sync retry works in staging, needs a load test.'],
  ['qa', 'Found one case with two rooms in one booking, filed as a bug.'], ['ops', 'Alert is on, sync lag over 5 minutes now pages on-call.'],
  ['viewer', 'Is this still on track for the pilot date?'], ['pm', 'Yes, but the partner call on Friday decides it.'],
]
const areas = ['Backend', 'Frontend', 'OTA', 'Payments', 'QA', 'Ops', 'Design', 'Docs'].map((n) => `PW sim ${n}`)
const areaOf = (title, feature) => /test|audit|cert|QA/i.test(title) ? 'QA' : /screen|view|page|board|dashboard|switcher|list/i.test(title) ? 'Design' : /Channel|Rate/.test(feature) ? 'OTA' : /Billing|Payments/.test(feature) ? 'Payments' : /Operations/.test(feature) ? 'Ops' : /Launch|notes|guide|runbook/i.test(feature + title) ? 'Docs' : /Front desk|Housekeeping|Reports/.test(feature) ? 'Frontend' : 'Backend'
// urgent 5%, high 20%, medium 50%, low 25% over each block of 20
const priorityAt = (i) => (i % 20 === 0 ? 'urgent' : i % 20 <= 4 ? 'high' : i % 20 <= 14 ? 'medium' : 'low')
const scopeLines = [['Reservations, front desk, housekeeping, billing', true], ['Booking.com, Expedia and Agoda channel sync', true], ['Rate and availability sync for one chain', true], ['Card payments through one gateway', true], ['Loyalty tiers', false], ['Revenue forecasting', false]]
module.exports = { areas, areaOf, priorityAt, scopeLines, MARK, roles, roleOf, priorities, description, subTasks, milestoneDates, contextEntries, decisions, prds, comments, day }
