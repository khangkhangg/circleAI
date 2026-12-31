import { lazy, t } from '@/features/circleai/i18n'

export interface DocTemplate {
  id: string
  name: string
  /** Font Awesome classes, no emoji. */
  icon: string
  description: string
  /** The starting blocks. It stays English like the rest of a document. */
  markdown: string
  /** The page is made as a database and then shaped by `setUpMatrix`. */
  database?: boolean
  /** Added in the last release: the picker shows a small New chip. */
  isNew?: boolean
}

// A section with no body gets one empty bullet, so no heading stands bare.
const section = (title: string, body = '- \n\n') => `## ${title}\n\n${body}`
const list = (...items: string[]) => `${items.map((item) => `- ${item}`).join('\n')}\n\n`
/** A markdown table: header row, then one row per entry (empty cells are fine). */
const table = (head: string[], rows: string[][]) =>
  `${[head, head.map(() => '---'), ...rows].map((row) => `| ${row.join(' | ')} |`).join('\n')}\n\n`

const todo = (...items: string[]) => `${items.map((item) => `- [ ] ${item}`).join('\n')}\n\n`

/** Starting points for a description or a doc. Blank is first and inserts nothing. */
export const DOC_TEMPLATES: DocTemplate[] = lazy(() => [
  { id: 'blank', name: t('Blank'), icon: 'fa-regular fa-file', description: t('An empty page'), markdown: '' },
  {
    id: 'prd',
    name: t('PRD'),
    icon: 'fa-regular fa-file-lines',
    description: t('Problem, goals, requirements and how you will measure success'),
    markdown: [section('Problem'), section('Goals', list('')), section('Non-goals', list('')), section('Users'), section('Requirements', list('')), section('Success metrics', list('')), section('Open questions', list(''))].join(''),
  },
  {
    id: 'test-plan',
    isNew: true,
    name: t('Test plan'),
    icon: 'fa-solid fa-vial',
    description: t('Scope, risks, entry and exit rules, schedule and sign-off'),
    markdown: [
      'Results of each run live in the test matrix, not here.\n\n',
      section('Scope', 'In scope: \n\nOut of scope: \n\n'),
      section('Environments', table(['Environment', 'Build', 'Data', 'Owner'], [['Staging', '', '', ''], ['', '', '', '']])),
      section('Risks', table(['Risk', 'Likelihood', 'Impact', 'Owner'], [['', '', '', ''], ['', '', '', '']])),
      section('Entry and exit rules', '**Entry.** The build is on staging and the feature sub-tasks are done.\n\n**Exit.** No Sev1 or Sev2 bug is open. At least 90% of the cases pass. Every failed case has a linked bug.\n\n'),
      section('Schedule', table(['Step', 'Date', 'Owner'], [['Test pass 1', '', ''], ['Fix and retest', '', ''], ['Go or no-go meeting', '', '']])),
      section('Sign-off', table(['Role', 'Name', 'Status'], [['QA', '', 'Not signed'], ['Project manager', '', 'Not signed'], ['Owner', '', 'Not signed']])),
    ].join(''),
  },
  {
    id: 'test-matrix',
    isNew: true,
    name: t('Test matrix'),
    icon: 'fa-solid fa-table-cells',
    description: t("Test cases with a Result column. A requirement counts as covered when a row's Feature matches its title."),
    markdown: '',
    database: true,
  },
  {
    id: 'risk-register',
    isNew: true,
    name: t('Risk register'),
    icon: 'fa-solid fa-triangle-exclamation',
    description: t('Risks with likelihood, impact and owner'),
    markdown: '',
    database: true,
  },
  {
    id: 'bug',
    isNew: true,
    name: t('Bug report'),
    icon: 'fa-solid fa-bug',
    description: t('Steps, what you expected, what happened'),
    markdown: [section('Steps to reproduce', '1. \n\n'), section('Expected'), section('Actual'), section('Environment', list('Version: ', 'Browser or device: '))].join(''),
  },
  {
    id: 'story',
    name: t('User story'),
    icon: 'fa-regular fa-user',
    description: t('Who wants what, and how you will know it is done'),
    markdown: ['**As a** \n\n**I want** \n\n**So that** \n\n', section('Acceptance criteria', todo('', '', ''))].join(''),
  },
  {
    id: 'meeting',
    name: t('Meeting notes'),
    icon: 'fa-regular fa-comments',
    description: t('Attendees, agenda, notes, decisions and actions'),
    markdown: [section('Attendees', list('')), section('Agenda', list('')), section('Notes'), section('Decisions', list('')), section('Action items', todo('', ''))].join(''),
  },
  {
    id: 'brief',
    name: t('Project brief'),
    icon: 'fa-regular fa-clipboard',
    description: t('Why, what, who and when for a new project'),
    markdown: [section('Why'), section('Scope', list('')), section('Out of scope', list('')), section('People'), section('Milestones', list('')), section('Risks', list(''))].join(''),
  },
  {
    id: 'decision',
    name: t('Decision record'),
    icon: 'fa-solid fa-scale-balanced',
    description: t('Context, options, the decision and what follows'),
    markdown: [section('Context'), section('Options', list('', '')), section('Decision'), section('Consequences', list(''))].join(''),
  },
  {
    id: 'weekly',
    name: t('Weekly update'),
    icon: 'fa-regular fa-calendar',
    description: t('What got done, what is next, what is blocked'),
    markdown: [section('Done this week', list('')), section('Next week', list('')), section('Blocked', list('')), section('Notes')].join(''),
  },
  {
    id: 'retro',
    name: t('Retro'),
    icon: 'fa-solid fa-rotate-left',
    description: t('What went well, what did not, what to change'),
    markdown: [section('What went well', list('')), section('What did not go well', list('')), section('What we will change', todo('', ''))].join(''),
  },
  {
    id: 'checklist',
    name: t('Checklist'),
    icon: 'fa-regular fa-square-check',
    description: t('A list of things to tick off'),
    markdown: todo('', '', '', ''),
  },
])
