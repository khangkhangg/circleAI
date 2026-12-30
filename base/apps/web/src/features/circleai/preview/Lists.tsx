import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { AiBadge, StatusBadge } from '../components/labels'
import { CommentLine, GroupHeader, MilestoneRow, SectionHeader, StatusButton, TableHeader, TaskRow, TimelineRow, TreeRow, TASK_GRID, type TaskRowData } from '../components/lists'
import { Skeleton } from '../components/states'
import { FlagIcon, PlayIcon, PlusIcon } from '../shell/icons'
import { Board, Part, States } from './Components'

const fix: TaskRowData = { title: 'Fix the timezone bug in slot picker', status: 'in-progress', ai: true, owner: 'Priya Nair', due: 'Fri 4 Dec' }
const ROWS: [string, TaskRowData, { className?: string; selected?: boolean; ticked?: boolean }?][] = [
  ['Default', fix], ['Hover', fix, { className: 'bg-hover' }], ['Focus', fix, { className: 'shadow-focus' }], ['Open in the side panel', fix, { selected: true }],
  ['Not opened by this reader yet', { title: 'Write SMS reminder copy', status: 'todo', ai: true, unread: true, owner: 'Maya Okafor', due: 'Tue 8 Dec' }],
  ['Blocked', { title: 'Connect clinic calendar API', status: 'blocked', badge: 'blocked', owner: 'Tomás Silva', due: 'Tue 15 Dec' }],
  ['Overdue', { title: 'Booking confirmation email', status: 'in-progress', owner: 'Tomás Silva', overdue: 'Overdue 3 days' }],
  ['Done', { title: 'Send revised booking screens to Lukas', status: 'done', owner: 'Daniel Reyes', due: 'Thu 3 Dec' }],
  ['Sub-task count and linked tasks (D236)', { ...fix, subtasks: '2 of 3', waitsOn: 1, blocks: 2 }],
  ['A feature is suggested', { title: 'Send revised booking screens to Lukas', status: 'in-progress', ai: true, note: 'Feature suggested', owner: 'Daniel Reyes', due: 'Today' }],
  ['Select mode, ticked', { title: 'Booking confirmation email', status: 'in-progress', overdue: 'Overdue 3 days', owner: 'Tomás Silva' }, { ticked: true }],
]
const said = (text: string) => <span className="border-l-2 border-control-edge bg-sunken px-2 py-1">"{text}"</span>
const link = (text: string) => <Button variant="link" className="h-auto min-w-0 border-0 px-0 text-sm">{text}</Button>

function Decision({ title, by, quote, state, followed }: { title: string; by: string; quote: string; state: 'done' | 'not-started'; followed: ReactNode }) {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-2 border-b border-border p-2">
      <div className="flex justify-between"><span className="font-semibold">{title}</span><StatusBadge kind={state} /></div>
      <span className="text-sm text-muted-foreground">{by} - {link('Meridian weekly sync')}</span>
      <div className="flex flex-wrap items-center gap-3 text-sm"><span className="w-24 text-muted-foreground">Why</span>{said(quote)}<Button variant="outline"><PlayIcon />Play 10 seconds</Button></div>
      <div className="flex flex-wrap items-center gap-3 text-sm"><span className="w-24 text-muted-foreground">What followed</span>{followed}</div>
    </div>
  )
}

export function Lists() {
  return (
    <>
      <Board title="Components, lists">
        <Part title="C8 Table header" note="32 px high and sticky. Owner and Due sort on a tap.">
          <div className="w-full"><TableHeader className={TASK_GRID} columns={['', 'Task', 'Owner', 'Due']} /></div>
          <div className="w-full"><TableHeader className={TASK_GRID} columns={['', 'Name', 'Owner', 'Due']} /></div>
        </Part>
        <Part title="C9 Group header" note="A closed group shows a right chevron.">
          <div className="flex w-full flex-col gap-3">
            <GroupHeader name="M3 Booking flow" meta="8 open, due Fri 18 Dec" open />
            <GroupHeader name="M3 Booking flow" meta="8 open, due Fri 18 Dec" open={false} />
            <GroupHeader grid="grid-cols-(--milestone-columns)" name="M3 Booking flow" meta="5 features, 3 tasks" open due="Fri 18 Dec" done={14} total={22} onAdd={() => {}} />
          </div>
        </Part>
        <Part title="C7 Row" note="40 px high. A click anywhere opens the side panel. The list is 1 tab stop.">
          <div className="w-full">{ROWS.map(([label, task, props]) => <div key={label}><p className="pt-2 text-xs text-muted-foreground">{label}</p><TaskRow task={task} onStatus={() => {}} {...props} /></div>)}
            <p className="pt-2 text-xs text-muted-foreground">Loading, C22 skeleton row</p><Skeleton rows={1} />
            <p className="pt-2 text-xs text-muted-foreground">A reader who cannot change the task sees the icon without a button</p><TaskRow task={{ title: 'Error states for slot picker', status: 'in-progress', owner: 'Daniel Reyes', overdue: 'Overdue 2 days' }} /></div>
        </Part>
        <Part title="C43 Status button" note="44 px wide hit area. Blocked asks for a reason in 1 line.">
          <States items={[['Default', <StatusButton key="default-statusbutton" status="in-progress" onClick={() => {}} />], ['Hover', <StatusButton key="hover-statusbutton" status="in-progress" onClick={() => {}} className="bg-hover" />], ['Focus', <StatusButton key="focus-statusbutton" status="in-progress" onClick={() => {}} className="shadow-focus" />], ['To do', <StatusButton key="to-do-statusbutton" status="todo" onClick={() => {}} />], ['Blocked', <StatusButton key="blocked-statusbutton" status="blocked" onClick={() => {}} />], ['Done', <StatusButton key="done-statusbutton" status="done" onClick={() => {}} />]]} />
        </Part>
        <Part title="C26 Tree row" note="16 px indent per level, 3 levels in the sidebar.">
          <States items={[['Levels 1 to 3', <div key="levels-1-to-3-div" className="w-full bg-sunken"><TreeRow to="/a" title="Project brief" level={1} open /><TreeRow to="/b" title="Booking flow spec" level={2} open /><TreeRow to="/c" title="Booking flow test plan" level={3} /><TreeRow to="/d" title="Glossary" level={1} /></div>], ['Hover', <TreeRow key="hover-treerow" to="/a" title="Project brief" level={1} open={false} className="bg-hover" />], ['Focus', <TreeRow key="focus-treerow" to="/a" title="Project brief" level={1} open={false} className="shadow-focus" />], ['Current page', <TreeRow key="current-page-treerow" to="/a" title="Project brief" level={1} open={false} current />]]} />
        </Part>
        <Part title="C30 Milestone row" note="Name, due date, progress bar with its count, status badge.">
          <div className="w-full"><MilestoneRow name="M3 Booking flow" due="Fri 18 Dec" done={14} total={22} badge="at-risk" />
            <MilestoneRow name="M3 Booking flow" due="Fri 18 Dec" done={14} total={22} badge="at-risk" selected />
            <MilestoneRow name="M1 Discovery" due="Fri 6 Nov" done={11} total={11} badge="done" />
            <MilestoneRow name="M5 Launch" due="12 Feb 2027" done={0} total={9} badge="not-started" />
            <GroupHeader name="Done 2" meta="M1 Discovery, M2 Design system" open={false} />
            <MilestoneRow name="M3 Booking flow" due="18 Dec" done={14} total={22} badge="at-risk"><span className="flex items-center gap-2 text-sm text-muted-foreground">Proposed 22 Dec<span className="inline-flex items-center gap-1 bg-hover px-2"><FlagIcon className="size-3" />Lukas, 10:27</span></span></MilestoneRow></div>
        </Part>
        <Part title="C45 Timeline row" note="The whole row is the target. The diamond is not a control.">
          <div className="w-full"><TimelineRow title="Fix the timezone bug in slot picker" status="in-progress" ai at={11} today={10} />
            <TimelineRow title="Booking confirmation email" status="in-progress" overdue="Overdue 3 days" at={3} today={10} />
            <TimelineRow title="Set up staging data for clinic staff test" status="todo" at={18} today={10} />
            <TimelineRow title="Fix the timezone bug in slot picker" status="in-progress" ai at={11} today={10} selected /></div>
        </Part>
        <Part title="C31 Section header" note="1 link at most, on the right."><SectionHeader title="Milestones" meta="2 of 5 done" action={link('Open timeline')} /></Part>
        <Part title="C29 Comment and activity line" note="A mention is the name in weight 500 on the hover ground.">
          <CommentLine author="Maya Okafor" at="Yesterday, 16:20">Can you check the daylight saving case too, <span className="bg-hover font-medium">Priya Nair</span>?</CommentLine>
          <CommentLine author="Maya Okafor" at="Yesterday, 16:20" onReply={() => {}}>Can you check the daylight saving case too?</CommentLine>
          <p className="flex items-center gap-2 text-muted-foreground"><AiBadge />AI added this task from Meridian weekly sync</p>
        </Part>
        <Part title="Decision row (D237)" note="1 row per decision, with who said it, why, and what followed.">
          <Decision title="Insurance card upload moves to phase 2" by="Lukas Brandt - Tue 1 Dec, 10:35" quote="Let's move the insurance card upload to phase two." state="done" followed={<span>Scope change: insurance card upload moved to phase 2. Done - Accepted by Maya Okafor, Tue 1 Dec, 10:50</span>} />
          <Decision title="SMS reminders go out 24 hours before the appointment" by="Maya Okafor - Tue 1 Dec, 10:10" quote="Reminders go out twenty-four hours before the appointment." state="not-started" followed={<><span className="text-muted-foreground">Nothing followed yet</span><Button variant="outline"><PlusIcon />Add task</Button></>} />
        </Part>
        <Part title="Context entry row (D238)" note="The entry, who changed it and when, and the decisions that used it.">
          <div className="w-full max-w-3xl"><GroupHeader name="Guardrails" meta="What the AI must never do" open />
            {[['Never use real patient data in tests, prompts or examples.', 'Hana Kimura - Mon 19 Oct', 'Used by 1 decision'], ['Every task has 1 owner and a due date.', 'Maya Okafor - Mon 19 Oct', 'Not used yet']].map(([entry, who, used]) => <div key={entry} className="flex min-h-row items-center gap-4 border-b border-border px-2"><span className="flex-1">{entry}</span><span className="w-48 text-sm text-muted-foreground">{who}</span><span className="w-32 text-sm">{used === 'Not used yet' ? used : link(used)}</span></div>)}</div>
        </Part>
        <Part title="Connection row (D239)" note="Settings, Connect AI. A person sees only their own connections.">
          <table className="w-full max-w-4xl text-sm"><thead><tr className="bg-sunken text-left text-xs text-muted-foreground">{['Name', 'Access', 'Model runs on', 'Projects', 'Last used', ''].map((head, index) => <th key={index} className="px-2 py-1 font-medium">{head}</th>)}</tr></thead>
            <tbody>{[['Claude on my laptop', 'Read only', 'A cloud service', 'Lumen brand refresh', 'Thu 3 Dec, 09:12'], ['Local model on my desktop', 'Read and propose', 'Your own machines', 'Meridian patient portal, Q1 planning', 'Thu 3 Dec, 09:14']].map((cells) => <tr key={cells[0]} className="border-b border-border">{cells.map((cell) => <td key={cell} className="px-2 py-2">{cell}</td>)}<td><Button variant="outline">Revoke</Button></td></tr>)}</tbody></table>
        </Part>
      </Board>
    </>
  )
}
