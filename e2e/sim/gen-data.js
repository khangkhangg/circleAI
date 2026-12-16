// Builds the scenario JSON files. Run: node e2e/sim/gen-data.js
const fs = require('fs'), path = require('path')
const out = __dirname
const addDays = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10)
const write = (name, data) => fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify(data, null, 2))

// ---------- Scenario 1: PW sim Hotel PMS ----------
const start = '2026-01-05'
const milestones = [['Discovery', 0], ['Design', 4], ['Core PMS', 10], ['OTA integration', 18], ['Payments', 24], ['Beta', 30], ['Launch', 36], ['Post-launch', 44]]
  .map(([name, w]) => ({ name: `PW sim ${name}`, due: addDays(start, w * 7) }))
const features = {
  'Reservations': ['Create a booking', 'Edit a booking', 'Cancel with policy', 'Group bookings', 'Waitlist', 'Booking search', 'Overbooking guard', 'Guest notes on booking', 'Booking audit trail', 'Confirmation email'],
  'Rate and availability sync': ['Rate plans', 'Seasonal rates', 'Restriction rules', 'Allotment per channel', 'Push availability', 'Pull reservations', 'Sync retry queue', 'Rate parity report', 'Stop-sell switch', 'Sync health page'],
  'Front desk': ['Check-in screen', 'Check-out screen', 'Room move', 'Walk-in booking', 'Key card issue', 'Early check-in rule', 'Late check-out fee', 'Arrivals list', 'Departures list', 'In-house list'],
  'Housekeeping': ['Room status board', 'Cleaning assignments', 'Dirty to clean flow', 'Inspection checklist', 'Lost and found', 'Minibar log', 'Linen stock', 'Maintenance request', 'Housekeeper app view', 'Daily report'],
  'Billing and invoices': ['Folio view', 'Split folio', 'Add a charge', 'Tax rules', 'Invoice PDF', 'Credit note', 'City ledger', 'Deposit handling', 'Night audit', 'Invoice numbering'],
  'Payments': ['Card gateway link', 'Pre-authorisation', 'Refund flow', 'Cash drawer', 'Bank transfer match', 'Payment link by email', 'Chargeback log', 'Multi-currency', 'Receipt print', 'Payment reconciliation'],
  'User roles': ['Role list', 'Permission matrix', 'Invite a user', 'Deactivate a user', 'Property scope per user', 'Login audit', 'Password policy', 'Two-step sign-in', 'Session timeout', 'Role templates'],
  'Multi-property': ['Property switcher', 'Shared guest profile', 'Chain reports', 'Per-property rates', 'Per-property tax', 'Transfer booking', 'Central inventory', 'Property settings', 'Chain dashboard', 'Property onboarding'],
  'Channel manager Booking.com': ['Booking.com connection', 'Map room types', 'Map rate plans', 'Import reservations', 'Modify and cancel sync', 'Commission report', 'Content sync', 'Error handling', 'Certification tests', 'Go-live checklist'],
  'Channel manager Expedia': ['Expedia connection', 'Room mapping', 'Rate mapping', 'Reservation import', 'Cancel sync', 'Expedia fees', 'Content push', 'Error codes', 'Cert tests', 'Go-live'],
  'Channel manager Agoda': ['Agoda connection', 'Room mapping', 'Rate mapping', 'Reservation import', 'Cancel sync', 'Agoda promos', 'Content push', 'Error codes', 'Cert tests', 'Go-live'],
  'Reports': ['Occupancy report', 'ADR and RevPAR', 'Revenue by channel', 'Arrivals report', 'Cancellation report', 'Housekeeping report', 'Tax report', 'Export to CSV', 'Scheduled reports', 'Owner dashboard'],
  'Guest profiles': ['Guest record', 'Merge duplicates', 'Preferences', 'Stay history', 'Loyalty tier', 'Consent flags', 'Passport scan', 'Blacklist', 'Guest search', 'Guest export'],
  'Operations and DevOps': ['Staging environment', 'CI pipeline', 'Backups', 'Monitoring', 'Alert on-call', 'Load test', 'Data migration', 'Runbook', 'Release process', 'Security scan'],
  'Launch readiness': ['Staff training', 'Pilot hotel plan', 'Support desk setup', 'Release notes', 'Pricing page', 'Help articles', 'Go-live rehearsal', 'Rollback plan', 'Launch announcement', 'Post-launch survey'],
}
const owners = ['sim-dev1', 'sim-dev2', 'sim-dev3', 'sim-designer', 'sim-qa', 'sim-ops', 'sim-lead']
let n = 0
const tasks = []
for (const [feature, names] of Object.entries(features)) {
  names.forEach((name, i) => {
    const m = Math.min(7, Math.floor(n / 20)) // spread over milestones
    tasks.push({ n: n + 1, title: `PW sim ${name}`, feature: `PW sim ${feature}`, milestone: milestones[m].name, due: addDays(milestones[m].due, -(i % 5)), owner: owners[n % owners.length], status: 'todo' })
    n++
  })
}
const people = [
  { handle: 'sim-pm', name: 'PW sim PM', role: 'admin', email: 'sim-pm@example.test' },
  { handle: 'sim-lead', name: 'PW sim Tech lead', role: 'member', email: 'sim-lead@example.test' },
  { handle: 'sim-dev1', name: 'PW sim Dev 1', role: 'member', email: 'sim-dev1@example.test' },
  { handle: 'sim-dev2', name: 'PW sim Dev 2', role: 'member', email: 'sim-dev2@example.test' },
  { handle: 'sim-dev3', name: 'PW sim Dev 3', role: 'member', email: 'sim-dev3@example.test' },
  { handle: 'sim-designer', name: 'PW sim Designer', role: 'member', email: 'sim-designer@example.test' },
  { handle: 'sim-qa', name: 'PW sim QA', role: 'member', email: 'sim-qa@example.test' },
  { handle: 'sim-ops', name: 'PW sim Ops', role: 'member', email: 'sim-ops@example.test' },
  { handle: 'sim-exec', name: 'PW sim Executive', role: 'member', email: 'sim-exec@example.test', note: 'view only: the app has no viewer role, so use a guest share link' },
  { handle: 'sim-guest', name: 'PW sim Hotel partner', role: 'guest', email: 'sim-guest@example.test' },
]
const docs = [
  ['BRD', 'Business requirements', ['## Goal', 'One system for rooms, rates, channels and billing.', '## Users', 'Front desk, housekeeping, revenue manager, owner.', '## Success', 'Zero double bookings in the pilot.']],
  ['Architecture', 'System architecture', ['## Parts', 'Web app, API, queue for channel sync, Postgres.', '## Decisions', 'One database per chain, property id on every row.']],
  ['API spec', 'Public API', ['## Resources', 'bookings, rooms, rates, guests, folios.', '## Rules', 'Idempotency key on every write.']],
  ['Runbook', 'Operations runbook', ['## Alerts', 'Sync lag over 5 minutes pages on-call.', '## Rollback', 'Redeploy the last tag, replay the queue.']],
  ['Release notes', 'Release notes 1.0', ['## New', 'Reservations, front desk, 3 channels.', '## Known limits', 'No loyalty tiers yet.']],
  ['OTA mapping guide', 'How to map rooms and rates', ['## Rooms', 'One internal room type to one channel room.', '## Rates', 'Base rate plus channel markup.']],
  ['Data model', 'Data model', ['## Tables', 'property, room_type, room, booking, folio, charge.']],
  ['Test plan', 'Test plan', ['## Scope', 'Booking flow, channel sync, night audit.', '## Exit', 'No open severity 1 bug.']],
  ['Pricing and packaging', 'Pricing', ['## Plans', 'Per room per month, 3 tiers.']],
  ['Security notes', 'Security notes', ['## Data', 'Card data never stored, gateway tokens only.']],
  ['Training guide', 'Staff training guide', ['## Day 1', 'Front desk walk-through.', '## Day 2', 'Housekeeping and billing.']],
  ['Support playbook', 'Support playbook', ['## Triage', 'Sev 1 within 15 minutes.']],
].map(([k, title, lines]) => ({ kind: k, title: `PW sim ${title}`, lines }))
const meetingTypes = [
  ['Kickoff', 0], ['Design review', 4], ['Sprint 3 review', 12], ['Sprint 5 review', 16], ['OTA partner call Booking.com', 20],
  ['Sprint 8 review', 26], ['Payments incident review', 27], ['Beta readiness', 31], ['Launch go/no-go', 36], ['Post-launch retro', 45],
]
const meetings = meetingTypes.map(([name, w], i) => {
  const date = addDays(start, w * 7 + 1)
  const base = [
    ['sim-pm', `Welcome. Today: ${name}. Let us agree the plan and who owns what.`],
    ['sim-lead', 'Decision: we keep one database per chain. I will write that into the architecture doc by Friday.'],
    ['sim-dev1', 'Commitment: I will finish the booking search task by next Wednesday.'],
    ['sim-qa', 'Risk: the channel sync retry queue has no test yet. I will add a test plan row.'],
    ['sim-pm', 'Decision: the launch date moves one week if the OTA certification is not done.'],
  ]
  if (i === 2) base.push(['sim-pm', 'Deadline change: Core PMS milestone slips two days. Second slip is not allowed.'])
  if (i === 3) base.push(['sim-pm', 'Scope cut: Loyalty tier moves out of release 1.'])
  if (i === 5) base.push(['sim-lead', 'Reassign: Refund flow moves from Dev 2 to Dev 3.'])
  if (i === 6) base.push(['sim-ops', 'Incident: the gateway timed out for 20 minutes. Task: add a timeout alert, due Friday.'])
  return { title: `PW sim ${name}`, date, transcript: base.map(([s, t], j) => ({ speaker: s, start: j * 20, text: t })) }
})
const objectives = [
  { name: 'PW sim Ship release 1 on time', krs: ['Core PMS done by week 10', 'OTA certification passed by week 24'] },
  { name: 'PW sim Zero double bookings', krs: ['0 double bookings in the pilot', 'Sync lag under 2 minutes'] },
  { name: 'PW sim Get a paying pilot hotel', krs: ['1 pilot hotel live by week 36', 'Invoice paid by the pilot'] },
  { name: 'PW sim Staff can work without help', krs: ['Training done for 100% of pilot staff', 'Under 3 support tickets a day'] },
  { name: 'PW sim Run it safely', krs: ['Backups restore tested', 'No severity 1 bug open at launch'] },
]
// Timeline of dated events, applied in order by the runner
const events = [
  { week: 8, kind: 'milestone-slip', milestone: 'PW sim Core PMS', days: 7, note: 'first slip: design review found missing folio rules' },
  { week: 14, kind: 'milestone-slip', milestone: 'PW sim Core PMS', days: 4, note: 'second slip' },
  { week: 16, kind: 'scope-cut', task: 'PW sim Loyalty tier', note: 'cut from release 1' },
  { week: 20, kind: 'reassign', task: 'PW sim Refund flow', to: 'sim-dev3' },
  { week: 22, kind: 'delete-task', task: 'PW sim Blacklist' },
  { week: 30, kind: 'reopen', task: 'PW sim Night audit' },
  { week: 36, kind: 'complete', count: 60 },
]
write('hotel', { name: 'PW sim Hotel PMS', preset: 'Product release', start, milestones, objectives, features: Object.keys(features).map((f) => `PW sim ${f}`), tasks, docs, meetings, people, events, comments: ['PW sim: blocked on partner credentials', 'PW sim: needs a design review', 'PW sim: done in staging'] })

// ---------- Scenarios 2-9 ----------
const small = (key, name, preset, ms, objs, tks, mtgs, docNames) => {
  const milestones = ms.map((m, i) => ({ name: `PW sim ${m}`, due: addDays('2026-02-02', i * 14) }))
  const tasks = Array.from({ length: tks.length }, (_, i) => ({ n: i + 1, title: `PW sim ${tks[i]}`, milestone: milestones[Math.min(milestones.length - 1, Math.floor(i / Math.ceil(tks.length / milestones.length)))].name }))
  write(key, { name: `PW sim ${name}`, preset, milestones, objectives: objs.map((o, i) => ({ name: `PW sim ${o}`, krs: [`${o}: first measure`, `${o}: second measure`] })), tasks, meetings: mtgs.map((m, i) => ({ title: `PW sim ${m}`, date: addDays('2026-02-02', i * 10), transcript: [{ speaker: 'sim-pm', start: 0, text: `${m}. Decision: we keep the plan. Commitment: I will send the list by Friday.` }, { speaker: 'sim-lead', start: 15, text: 'Agreed. Risk: the budget is tight.' }] })), docs: docNames.map((d) => ({ title: `PW sim ${d}`, lines: ['## Purpose', `${d} for ${name}.`] })) })
}
const gen = (arr, k) => Array.from({ length: k }, (_, i) => arr[i % arr.length] + (i >= arr.length ? ` ${Math.floor(i / arr.length) + 1}` : ''))
small('mobile-app', 'Mobile app launch', 'Product release', ['Plan', 'Build', 'Test', 'Release'], ['Ship to both stores', 'Reach 1000 installs'], gen(['Store listing', 'Onboarding screen', 'Push setup', 'Crash reporting', 'Beta invite', 'App icon', 'Privacy label', 'Review prep'], 28), ['Kickoff', 'Beta review', 'Launch call'], ['Launch plan', 'Store checklist'])
small('marketing', 'Marketing campaign', 'Client project', ['Brief', 'Create', 'Run', 'Report'], ['Reach the target audience'], gen(['Audience list', 'Landing page', 'Email 1', 'Ad set', 'Video cut', 'Social calendar', 'Budget sheet'], 24), ['Kickoff', 'Creative review', 'Wrap-up'], ['Campaign brief', 'Budget plan'])
small('restaurant', 'Restaurant opening', 'Client project', ['Lease and permits', 'Fit-out', 'Hiring', 'Soft opening'], ['Open on the planned date', 'Pass the health inspection'], gen(['Sign lease', 'Fire permit', 'Menu draft', 'Order stoves', 'Hire chef', 'Staff training', 'Supplier deals', 'Tasting night'], 32), ['Kickoff', 'Fit-out review', 'Opening call'], ['Menu', 'Opening checklist'])
small('construction', 'Construction renovation', 'Case or matter', ['Design', 'Permits', 'Build', 'Handover'], ['Finish within budget', 'No safety incident'], gen(['Survey', 'Drawings', 'Permit filing', 'Demolition', 'Plumbing', 'Wiring', 'Tiling', 'Paint', 'Final clean'], 36), ['Kickoff', 'Site review', 'Handover'], ['Scope of works', 'Contractor list'])
small('wedding', 'Wedding or event planning', 'Client project', ['Plan', 'Book', 'Prepare', 'Event day'], ['Guests happy on the day'], gen(['Venue', 'Caterer', 'Photographer', 'Guest list', 'Invitations', 'Seating plan', 'Music', 'Flowers'], 24), ['Kickoff', 'Menu tasting', 'Final check'], ['Run of show', 'Guest list'])
small('research-paper', 'Academic research paper', 'Research study', ['Plan', 'Collect', 'Write', 'Submit'], ['Paper accepted at a journal'], gen(['Literature review', 'Ethics form', 'Survey design', 'Recruit', 'Interviews', 'Code the data', 'Draft intro', 'Draft results', 'Revise'], 30), ['Kickoff', 'Draft review', 'Submission call'], ['Protocol', 'Reference list'])
small('data-migration', 'SaaS data migration', 'Product release', ['Plan', 'Map', 'Dry run', 'Cutover'], ['Move all customers with no data loss', 'Under 1 hour of downtime'], gen(['Inventory tables', 'Map fields', 'Write export', 'Write import', 'Dry run 1', 'Fix diffs', 'Customer notice', 'Cutover rehearsal', 'Rollback test'], 40), ['Kickoff', 'Dry run review', 'Cutover call'], ['Mapping sheet', 'Cutover runbook'])
small('curriculum', 'School course or curriculum', 'Research study', ['Design', 'Write', 'Pilot', 'Review'], ['Students pass the unit'], gen(['Learning goals', 'Unit outline', 'Lesson 1', 'Lesson 2', 'Quiz', 'Worksheet', 'Parent letter', 'Pilot class'], 22), ['Kickoff', 'Pilot review', 'Year review'], ['Syllabus', 'Assessment plan'])
console.log('written', fs.readdirSync(out).filter((f) => f.endsWith('.json')).join(' '), 'hotel tasks', tasks.length)
