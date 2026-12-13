import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import type { WorkspaceRecord } from '@orbit/api/generated/types.gen'
import { queryKeys } from '@/api/queryKeys'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import type { Inbox, Item, Lines } from '../inbox/api'
import { InboxPage } from '../inbox/InboxPage'
import { ProposalPage } from '../inbox/ProposalPage'
import type { Project } from '../shell/model'
import { ShellFrame } from '../shell/ShellFrame'

// sample data from design-debate/design/FACTS.md, for checking the boards only
const PEOPLE = { maya: 'Maya Okafor', daniel: 'Daniel Reyes', lukas: 'Lukas Brandt', priya: 'Priya Nair', tomas: 'Tomás Silva' }
type Who = keyof typeof PEOPLE
const meeting = { id: 'sync', title: 'Meridian weekly sync', date: '2026-12-01' }

function item(id: string, title: string, owner: Who, due: string, speaker: Who, at: number, text: string, more: Partial<Item> = {}): Item {
  return {
    id, kind: 'task', state: 'proposed', title, due, words: null, was: null, open_tasks: null, reason: null, decided_by: null, decided_at: null,
    created_at: '2026-12-01T10:49:00', owner: { name: PEOPLE[owner], person_id: owner }, project_id: 'meridian', sample: false, lead: true,
    mine: owner === 'maya', reads: true, can_decide: true, note: meeting, quote: { text, speaker: PEOPLE[speaker], person_id: speaker, at }, private: null, ...more,
  }
}

const REVIEW = item('1', 'Review accessibility of the booking form', 'daniel', '2026-12-10', 'maya', 1140, 'Daniel, can you review the booking form for accessibility by next Thursday?', { words: 'next Thursday' })
const USERS = item('2', 'Confirm the list of clinic test users', 'lukas', '2026-12-07', 'maya', 1860, 'Lukas, can you confirm the list of clinic test users by Monday?', { words: 'by Monday' })
const MOVE = item('3', 'M3 Booking flow', 'lukas', '2026-12-22', 'lukas', 1620, 'Our staff can\'t test before the twenty-first, so the eighteenth won\'t work for us.', { kind: 'date_change', was: '2026-12-18', open_tasks: 8, owner: { name: null, person_id: null } })

const applied = (id: string, title: string, owner: Who, due: string, at: number, text: string, ended: boolean) =>
  item(id, title, owner, due, owner, at, text, { state: 'applied', decided_at: '2026-12-01T10:49:00', task_id: id, can_undo: !ended, undo_ended: ended ? `Undo ended when ${PEOPLE[owner].split(' ')[0]} started the task.` : null })

const APPLIED = [
  applied('4', 'Fix the timezone bug in slot picker', 'priya', '2026-12-04', 840, 'I\'ll fix the timezone bug in the slot picker by Friday.', true),
  applied('5', 'Send revised booking screens to Lukas', 'daniel', '2026-12-03', 480, 'I\'ll send Lukas the revised booking screens on Thursday.', true),
  applied('6', 'Write SMS reminder copy', 'maya', '2026-12-08', 660, 'I\'ll write the SMS reminder copy by next Tuesday.', false),
  applied('7', 'Set up staging data for clinic staff test', 'tomas', '2026-12-09', 960, 'I\'ll set up the staging data for the staff test by Wednesday next week.', true),
]

const LINES: Lines['lines'] = ([
  [1020, 'priya', 'That leaves the booking form.'], [1080, 'daniel', 'It has new error states since last week.'], [1080, 'priya', 'Nobody has tested it with a keyboard yet.'],
  [1140, 'maya', 'Daniel, can you review the booking form for accessibility by next Thursday?'], [1200, 'daniel', 'I can. Keyboard and screen reader?'], [1200, 'maya', 'Yes, both.'], [1260, 'daniel', 'Fine. I\'ll note what I find.'],
] as [number, Who, string][]).map(([at, who, text], seq) => ({ seq, at, speaker: PEOPLE[who], text, quoted: seq === 3 }))

function sample(state: string | null): QueryClient {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false, refetchOnMount: false, refetchOnWindowFocus: false } } })
  const waiting = state === 'empty' ? [] : state === 'declined' ? [USERS, MOVE] : [REVIEW, USERS, MOVE]
  const lists: Inbox = {
    waiting, applied: state === 'empty' ? [] : APPLIED, unnamed: [],
    declined: state === 'declined' ? [{ ...REVIEW, state: 'declined', decided_by: 'maya', decided_at: '2026-12-03T09:00:00' }] : [],
  }
  client.setQueryData(['circleai', 'inbox', 'w', false], lists)
  client.setQueryData(['circleai', 'inbox', 'w', true], lists)
  for (const one of [REVIEW, USERS, MOVE]) client.setQueryData(['circleai', 'proposal', 'w', one.id], { ...one, lines: one === REVIEW ? LINES : [] })
  client.setQueryData(queryKeys.currentUser, { id: 'maya', display_name: PEOPLE.maya })
  client.setQueryData(queryKeys.members('w'), Object.entries(PEOPLE).map(([id, name]) => ({ id, name, role: 'member' })))
  client.setQueryData(queryKeys.projects('w'), [{ id: 'meridian', name: 'Meridian patient portal' }])
  client.setQueryData(queryKeys.notifications('w', false), [])
  return client
}

const PORTAL: Project = { id: 'meridian', name: 'Meridian patient portal', docs: [] }
const workspace = { id: 'w', name: 'Harbor & Finch', role: 'member' } as WorkspaceRecord

/** /preview/inbox?state=declined|empty, /preview/inbox?tab=applied and /preview/inbox/task-proposed */
export function InboxSample({ page }: { page?: 'task' }) {
  const [query] = useSearchParams()
  const state = query.get('state')
  const [client] = useState(() => sample(state))
  return (
    <QueryClientProvider client={client}>
      <WorkspaceContext.Provider value={{ workspace, workspaces: [workspace], selectWorkspace: () => {} }}>
        <ShellFrame sidebar={{ role: 'member', workspace: workspace.name, user: PEOPLE.maya, projects: [PORTAL], inbox: state === 'empty' ? 0 : state === 'declined' ? 2 : 3, myTasks: 8 }} panelOpen={!page && !query.get('tab') && state !== 'empty'}>
          {page ? <ProposalPage sampleId="1" /> : <InboxPage />}
        </ShellFrame>
      </WorkspaceContext.Provider>
    </QueryClientProvider>
  )
}
