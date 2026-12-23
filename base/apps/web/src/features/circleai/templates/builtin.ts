/** The built-in templates of Templates-1440. They are read only, so they are data in the app. */
export interface Template {
  name: string
  fills: string
  headings?: string[]
  tasks?: string[]
  /** Labels a task made from it gets, by name. A project without the label skips it. */
  labels?: string[]
  /** Field values it sets, by field name and option name. A project without the field skips it. */
  values?: Record<string, string>
  /** Working days after the task is made. */
  dueDays?: number
  outline?: string
}

const BRD = ['Problem', 'Users', 'Goals', 'Out of scope', 'Success measures', 'Open questions']
const PRD = ['Problem', 'Who it is for', 'Goal', 'Not in this feature', 'Requirements', 'Open questions']

export const FEATURE_TEMPLATES: Template[] = [
  { name: 'Product feature', fills: 'Outline PRD, 4 tasks', outline: 'PRD', headings: PRD, tasks: ['Design', 'Build', 'Test', 'Write the release note'] },
  { name: 'Business request', fills: 'Outline BRD, 6 headings, 3 tasks', outline: 'BRD', headings: BRD, tasks: ['Confirm the need with the requester', 'Estimate the cost', 'Decide'] },
  { name: 'Control', fills: 'Outline Control test, 3 tasks', outline: 'Control test', headings: ['Control', 'Why it matters', 'Evidence needed', 'How it was tested', 'Result', 'Findings'], tasks: ['Collect evidence', 'Test the control', 'Record findings'] },
]

export const TASK_TEMPLATES: Template[] = [
  { name: 'Bug', fills: '6 headings, 3 sub-tasks, Bug label', headings: ['What happens', 'What should happen', 'Steps to see it', 'Environment', 'Found in build', 'Severity'], tasks: ['Reproduce it', 'Fix it', 'Test the fix'], labels: ['Bug'], values: { Severity: 'Sev3' } },
  { name: 'Review', fills: '2 headings, 3 sub-tasks', headings: ['What to review', 'Review against'], tasks: ['Read it', 'Write comments', 'Confirm the changes'] },
  { name: 'Client request', fills: '3 headings, 2 sub-tasks, due 2 working days after', headings: ['Who asked', 'What they asked for', 'What we promised and by when'], tasks: ['Reply to the client', 'Decide if scope changes'], dueDays: 2 },
  { name: 'Evidence request', fills: '3 headings, 3 sub-tasks', headings: ['What is needed', 'Who holds it', 'Where it will be stored'], tasks: ['Ask the holder', 'Check the evidence', 'File it'] },
]

export const OBJECTIVE_TEMPLATES: Template[] = [
  { name: 'Deliver on time', fills: '2 key results, both counted', headings: ['Tasks done in a milestone', 'Tasks done in a project'] },
  { name: 'Grow income', fills: '2 key results, both typed', headings: ['Invoiced', 'New clients signed'] },
  { name: 'Hire', fills: '2 key results, both typed', headings: ['People hired', 'Interviews held'] },
  { name: 'Ship a release', fills: '2 key results, 1 counted and 1 typed', headings: ['Milestones done by their date', 'Open bugs at release'] },
  { name: 'Keep clients', fills: '2 key results, both typed', headings: ['Clients on a retainer', 'Projects delivered on the promised date'] },
]

const doc = (name: string, fills: string, headings?: string[]): Template => ({ name, fills, headings })

export const DOC_TEMPLATES: Template[] = [
  doc('Product requirements (PRD)', '6 headings', PRD),
  doc('Business requirements (BRD)', '6 headings'),
  doc('Project brief', '6 headings', ['Goal', 'Client and contacts', 'In scope', 'Out of scope', 'Dates', 'Risks']),
  doc('Control test', '6 headings', ['Control', 'Why it matters', 'Evidence needed', 'How it was tested', 'Result', 'Findings']),
  doc('Research plan', '5 headings', ['Question', 'Who we talk to', 'Method', 'Consent', 'Schedule']),
  doc('Role brief', '5 headings', ['Why we hire', 'What the person will do', 'Must have', 'Pay range', 'Interview steps']),
  doc('Meeting brief', '6 headings, 5 filled by rules', ['Since the last sync', 'To decide', 'Overdue', 'Blocked', 'Due before the meeting', 'Agenda']),
  doc('Status update', '5 headings, 4 filled by rules', ['Progress', 'Waiting on you', 'Next', 'Decided this week']),
  doc('Decision record', '4 headings and a facts line filled by rules', ['Decision', 'For', 'Against', 'Decided by']),
]

const note = (name: string, type: string, headings: string[], more = ''): Template => ({ name, fills: `Type ${type}, ${headings.length} headings${more}`, headings })

export const NOTE_TEMPLATES: Template[] = [
  note('Weekly sync', 'Meeting', ['Done since last time', 'Decisions', 'Tasks', 'Open questions']),
  note('Kickoff', 'Meeting', ['Goal', 'In scope', 'Out of scope', 'Dates', 'Tasks']),
  note('Client call', 'Meeting', ['What the client asked', 'What we promised and by when', 'Scope changes', 'Risks']),
  note('Interview', 'Interview', ['Key quotes', 'Facts stated', 'Open questions', 'Follow-ups']),
  note('Research interview', 'Interview', ['Key quotes', 'Pains', 'Requests'], ', no tasks by default'),
  note('Hiring interview', 'Interview', ['What the role needs', 'What the candidate said', 'Open questions', 'Next step']),
  note('1:1', '1:1', ['What each of us will do', 'To talk about again'], ', private to its 2 people'),
  { name: 'Standup', fills: 'Type Standup, per person Done, Next, Blocked', headings: ['Done', 'Next', 'Blocked'] },
]

/** `today` as YYYY-MM-DD. Monday to Friday are working days. */
export function dueAfter(today: string, days: number) {
  const date = new Date(`${today}T12:00:00Z`)
  for (let left = days; left > 0;) {
    date.setUTCDate(date.getUTCDate() + 1)
    if (date.getUTCDay() % 6) left -= 1
  }
  return date.toISOString().slice(0, 10)
}

/** What a picked template adds to the new task: its headings, and a date if it sets one. */
export function templateFields(template: Template, today: string, labelIds?: Record<string, string>, fieldNames: string[] = []) {
  // a heading the project holds as a real field is not repeated in the text
  const have = new Set(fieldNames.map((name) => name.toLowerCase()))
  const headings = template.headings?.filter((heading) => !have.has(heading.toLowerCase()))
  return {
    ...(headings?.length ? { description: headings.map((heading) => `## ${heading}`).join('\n\n') } : {}),
    ...(labelIds && template.labels?.some((name) => labelIds[name]) ? { label_ids: template.labels.flatMap((name) => (labelIds[name] ? [labelIds[name]] : [])) } : {}),
    ...(template.dueDays ? { due_at: `${dueAfter(today, template.dueDays)}T12:00:00.000Z` } : {}),
  }
}
