import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AiBadge, MenuButton, Tabs } from '../components/labels'
import { Toast } from '../components/overlays'
import { Answer, AskInput, HowMade, MemoryLine, SourceChip, SuggestionLine, type MemoryState } from '../components/more'
import { InsightRow, KeyResultRow, PaceBar, ProjectRow, ProjectTimelineRow, type ProjectData } from '../components/okr'
import { ConflictCard, PrivateSource, ProcessingSteps, ProofBlock, ProposalRow, ProposedBlock, QuoteChip, TranscriptLine, type Quote } from '../components/proof'
import { AddSubtask, BoardItem, ChangeReceipt, ConditionChip, DisplayPanel, FeatureRow, LinkedTasks, SelectionBar, SubtaskRow, TimelineBar, type CardData, type FeatureData } from '../components/work'
import { CalendarIcon, WarnIcon } from '../shell/icons'
import { Board, Part, States } from './Components'

const LOOKS = [['Default', ''], ['Hover', 'bg-hover'], ['Focus', 'shadow-focus']] as const
const nothing = () => {}
const feature: FeatureData = { name: 'Slot picker', owner: 'Priya Nair', done: 4, total: 6, badge: 'at-risk', reason: '1 task overdue' }
const card: CardData = { title: 'Fix the timezone bug in slot picker', status: 'in-progress', ai: true, owner: 'Priya Nair', feature: 'Slot picker', due: 'Fri 4 Dec', subtasks: '2 of 3' }
const told = 'Daniel Reyes, Priya Nair and Tomás Silva, under Mentions in their Inbox. Lukas Brandt got no message. He sees the new date on his project home.'
const moved = { title: 'M3 Booking flow moved', from: 'Fri 18 Dec', to: 'Tue 22 Dec', later: '4 days later', by: 'Accepted by you today at 09:02', told, notChanged: 'M4 stays Fri 22 Jan 2027. Launch stays Fri 12 Feb 2027. No task date moved.' }
const rows = (ordering = true) => [{ label: 'Grouping', value: 'Milestone' }, { label: 'Sub-grouping', value: 'None' }, ...(ordering ? [{ label: 'Ordering', value: 'Needs action', direction: true }] : []), { label: 'Show', value: 'Features and tasks' }, { label: 'Completed tasks', value: 'Past week' }]
const props: [string, boolean][] = [['Owner', true], ['Due', true], ['Feature', true], ['Milestone', false], ['Sub-tasks', true], ['Source', true], ['Priority', false]]

export function WorkBoard() {
  return (
    <Board title="Components, work">
      <Part title="C46 Feature row" note="A tree row with a chevron, the reason when at risk, and a progress bar. The due cell stays empty.">
        <div className="w-full">
          {LOOKS.map(([label, look]) => <FeatureRow key={label} feature={feature} open={label === 'Default'} onAdd={nothing} className={look} />)}
          <FeatureRow feature={feature} open={false} onAdd={nothing} selected />
          <FeatureRow feature={{ name: 'Patient records view', owner: 'Priya Nair', done: 0, total: 7, blocked: 1 }} open={false} onAdd={nothing} />
          <FeatureRow feature={{ name: 'Slot picker', owner: 'Priya Nair', done: 6, total: 6, badge: 'done' }} open={false} onAdd={nothing} />
          <FeatureRow feature={{ name: 'Waiting list', owner: 'Priya Nair', done: 0, total: 0 }} open={false} onAdd={nothing} />
        </div>
      </Part>
      <Part title="C47 Sub-task row" note="A box, the title and a 44 px More menu with Rename, Set owner, Make it a task and Delete.">
        <div className="w-full max-w-2xl">
          <SubtaskRow title="Store slot times in the clinic's timezone" done onToggle={nothing} actions={[['Rename', nothing]]} />
          {LOOKS.map(([label, look]) => <SubtaskRow key={label} title="Check the daylight saving case" done={false} onToggle={nothing} actions={[['Rename', nothing], ['Set owner', nothing], ['Make it a task', nothing], ['Delete', nothing]]} moreClass={look} />)}
          <SubtaskRow title="Check the daylight saving case" done={false} owner="Tomás Silva" onToggle={nothing} actions={[['Rename', nothing]]} />
          <AddSubtask />
        </div>
      </Part>
      <Part title="C48 Section links" note="On the feature page at 1024 px and narrower. The section in view is underlined.">
        <Tabs value="b" tabs={[{ id: 'b', label: 'Breakdown 4 of 6' }, { id: 'p', label: 'PRD' }, { id: 'm', label: 'From meetings 2' }, { id: 'a', label: 'Activity' }]} />
      </Part>
      <Part title="C49 Change receipt" note="1 changed date or scope line, 3 rows at most, no primary button.">
        <ChangeReceipt {...moved} tell={{ label: 'Tell Lukas' }} />
        <ChangeReceipt {...moved} told="Lukas Brandt was told by email today at 09:03, with a link." tell={{ label: 'Tell Lukas again' }} />
        <ChangeReceipt title="" undone="Undone. M3 Booking flow is due Fri 18 Dec again." />
        <ChangeReceipt title="M3 Booking flow moved" from="Fri 18 Dec" to="Tue 22 Dec" />
        <ChangeReceipt {...moved} title="Insurance card upload moved to phase 2" from={undefined} later={undefined} notChanged="8 lines stay in scope." tell={{ label: 'Tell Lukas' }} />
      </Part>
      <Part title="C50 Display popover" note="320 px wide under the Display button. At 1024 it is a sheet (C40).">
        <States items={[['List', <DisplayPanel key="list-displaypanel" rows={rows()} emptyGroups={false} properties={props} />]]} />
        <States items={[['A setting that does not apply', <DisplayPanel key="a-setting-that-does-not-apply-displaypanel" rows={[{ label: 'Grouping', value: 'Milestone' }, { label: 'Sub-grouping', value: 'None', disabled: true, note: 'Features nest only under milestones.' }]} emptyGroups={false} properties={props} />]]} />
        <States items={[['Timeline, no Ordering row', <DisplayPanel key="timeline-no-ordering-row-displaypanel" rows={rows(false)} emptyGroups={false} properties={props} />]]} />
      </Part>
      <Part title="C51 Condition chip" note="Field, operator, value and remove in 1 edge.">
        <States items={LOOKS.map(([label, look]) => [label, <ConditionChip key="timeline-no-ordering-row-conditionchip" field="Owner" value="Priya Nair" valueClass={look} />])} />
        <div className="flex flex-wrap items-center gap-2"><ConditionChip field="Owner" value="Priya Nair" /><Button variant="ghost">+ Add filter</Button><Button variant="ghost">Reset</Button><Button variant="ghost">Save as new view</Button><Button variant="outline">Update view</Button></div>
      </Part>
      <Part title="C52 Board item" note="Status and avatar, then the title, then the feature and date. Columns are trays.">
        <States items={[['Default', <BoardItem key="default-boarditem" card={card} />], ['Hover', <BoardItem key="hover-boarditem" card={card} className="bg-hover" />], ['Open in the panel', <BoardItem key="open-in-the-panel-boarditem" card={card} selected />], ['Focus on the title', <BoardItem key="focus-on-the-title-boarditem" card={card} titleClass="shadow-focus" />], ['Overdue', <BoardItem key="overdue-boarditem" card={{ title: 'Error states for slot picker', status: 'todo', owner: 'Daniel Reyes', feature: 'Slot picker', due: 'Tue 1 Dec', overdue: 'Overdue 2 days' }} />], ['Priority chip on', <BoardItem key="priority-chip-on-boarditem" card={{ ...card, priority: 'High' }} />], ['Done', <BoardItem key="done-boarditem" card={{ ...card, status: 'done' }} />], ['Linked tasks (D236)', <BoardItem key="linked-tasks-d236-boarditem" card={{ ...card, waitsOn: 1, blocks: 2 }} />]]} />
        <States items={[['Empty column', <div key="empty-column-div" className="w-full rounded-lg bg-sunken p-2"><p className="font-medium">Blocked 0</p><p className="text-muted-foreground">No tasks</p></div>]]} />
      </Part>
      <Part title="C53 Timeline marks" note="A range bar, a feature summary line and a late stripe.">
        <div className="flex w-full max-w-xl flex-col gap-2"><TimelineBar from={60} width={8} /><TimelineBar from={40} width={16} late /><TimelineBar from={60} width={8} done /><TimelineBar from={60} width={8} grips /></div>
      </Part>
      <Part title="C54 Selection bar" note="Pinned to the bottom centre of the list while rows are selected. No delete and no primary button.">
        {[undefined, 'Status'].map((focus) => <SelectionBar key={String(focus)} count={3} focus={focus} actions={[['Status'], ['Owner'], ['Due'], ['Feature']]} />)}
        <SelectionBar count={3} ordering actions={[['Status'], ['Owner'], ['Due'], ['Feature']]} />
        <Toast actions={[{ label: 'Undo' }]}>3 tasks moved to Slot picker.</Toast>
      </Part>
      <Part title="C55 Drop marks" note="Mouse drag only. A mark is never the only signal, so a live region names the target.">
        <States items={[['Slot line', <div key="slot-line-div" className="w-full"><p className="border-b-2 border-primary py-2">Fix the timezone bug in slot picker</p><p className="py-2">Error states for slot picker</p></div>], ['Group outline', <div key="group-outline-div" className="w-full border-2 border-primary"><p className="p-2 font-semibold">Booking form and confirmation</p><p className="p-2">Booking confirmation email</p></div>], ['Slot box, board', <div key="slot-box-board-div" className="h-24 w-full rounded-lg border border-dashed border-primary" />]]} />
        <p role="status" className="text-sm text-muted-foreground">Live region: "Over Booking form and confirmation".</p>
      </Part>
      <Part title="Linked tasks (D236)" note="Under Sub-tasks on the task page and panel. A link never changes a status or a count.">
        <div className="w-full max-w-xl"><LinkedTasks onRemove={nothing} onAdd={nothing} blockedBy={[{ id: '1', title: 'Connect clinic calendar API', status: 'blocked', owner: 'Tomás Silva', due: 'Tue 15 Dec', warning: 'Due after this task' }]} blocks={[{ id: '2', title: 'Set up staging data for clinic staff test', status: 'in-progress', owner: 'Tomás Silva', due: 'Wed 9 Dec' }, { id: '3', title: 'Build reschedule and cancel screens', status: 'in-progress', owner: 'Priya Nair', due: 'Fri 11 Dec' }]} /></div>
      </Part>
    </Board>
  )
}

const quote: Quote = { text: "I'll fix the timezone bug in the slot picker by Friday.", speaker: 'Priya Nair', said: 'Tue 1 Dec, 10:14', meeting: 'Meridian weekly sync' }
const lukas = { who: 'Lukas', at: '10:27', text: "Our staff can't test before the twenty-first..." }
const line = "Our staff can't test before the twenty-first, so the eighteenth won't work for us."
const move = 'Move M3 Booking flow from Fri 18 Dec to Tue 22 Dec'
const why = <p className="flex items-center gap-2 pb-2"><AiBadge>Applied by AI</AiBadge>Priya said this about her own work.</p>

export function ProofBoard() {
  return (
    <Board title="Components, proof and AI">
      <Part title="C15 Proof" note="Quote, speaker, time, then 10 seconds of audio. The line above has the AI badge and the reason.">
        <div className="grid w-full grid-cols-2 gap-4">
          {LOOKS.map(([label, look]) => <div key={label}>{why}<ProofBlock quote={quote} onUndo={nothing} playClass={look} note="Undo removes this task." /></div>)}
          <div>{why}<ProofBlock quote={quote} onUndo={nothing} playing note="Undo removes this task." /></div>
          <ProofBlock quote={quote} onUndo={nothing} note="Accepted by Maya Okafor, 3 Dec" />
          <ProofBlock quote={quote} onRestore={nothing} note="Undone by Maya Okafor, 3 Dec" />
          <ProofBlock quote={quote} />
          <ProofBlock quote={{ ...quote, speaker: 'Speaker 2' }} sample={{}} />
          <ProofBlock quote={quote} plainMeeting />
          <ProofBlock quote={quote} note="Full recording deleted on 31 Dec. This clip stays." />
          <ProofBlock quote={quote} clip={false} note="Audio deleted on 31 Dec. The quote stays." />
          <PrivateSource />
        </div>
      </Part>
      <Part title="C15 Quote chip" note="The short form, used in rows. On touch the hit area is 44 px.">
        <States items={LOOKS.map(([label, look]) => [label, <QuoteChip key="slot-box-board-quotechip" {...lukas} className={look} />])} />
      </Part>
      <Part title="C16 Proposal row" note="1 change that waits for a person. The actions are always visible.">
        <div className="w-full">
          {LOOKS.map(([label, look]) => <ProposalRow key={label} title={move} quote={lukas} primary className={look} />)}
          <ProposalRow title={move} quote={lukas} primary loading />
          <ProposalRow title={move} quote={lukas} />
          <ProposalRow title={move} quote={lukas} primary error="Could not save. Try again." />
          <ProposalRow title={move} quote={lukas} waitingFor="Daniel Reyes" />
          <ProposalRow title={move} quote={lukas} result="Accepted. M3 is now due Tue 22 Dec." />
          <ProposalRow title={move} quote={lukas} result="Declined." />
          <ProposalRow title={move} quote={lukas} actions={false} />
        </div>
      </Part>
      <Part title="C32 Transcript line" note="The speaker name shows only when the speaker changes.">
        <div className="grid w-full grid-cols-2 gap-4">
          {[{}, { className: 'bg-hover' }, { timeClass: 'shadow-focus' }, { backs: true }, { playing: true }].map((look, index) => <TranscriptLine key={index} speaker="Lukas Brandt" at="10:27" text={line} onPlay={nothing} {...look} />)}
          <TranscriptLine onPlay={nothing} at="10:28" text="We can start on Monday the twenty-first." />
        </div>
      </Part>
      <Part title="C38 Processing steps" note="3 named steps, each an icon and words.">
        <div><p className="text-xs text-muted-foreground">First step running</p><ProcessingSteps states={['running', 'waiting', 'waiting']} /></div>
        <div><p className="text-xs text-muted-foreground">Second step running</p><ProcessingSteps states={['done', 'running', 'waiting']} /></div>
        <div><p className="text-xs text-muted-foreground">Waiting for the speaker check</p><ProcessingSteps states={['done', 'done', 'waiting']} /></div>
        <div><p className="text-xs text-muted-foreground">Failed</p><ProcessingSteps states={['done', 'failed', 'waiting']} /></div>
      </Part>
      <Part title="C28 Command palette" note="640 px wide, 96 px from the top. Groups come in this order: Do, Go to, Tasks, Notes, Said in meetings.">
        <p>The palette covers the page, so it has its own preview: /preview/shell?palette</p>
      </Part>
      <Part title="Conflicts with and Based on (D238)" note="A task or decision that breaks a rule or guardrail says which one. The AI never applies it.">
        <ConflictCard rule="Never use real patient data in tests, prompts or examples." kind="Guardrail" />
        <ProposedBlock title="Based on" lines={['Rule']} link="The clinic staff test runs on staging, not production." />
        <ProposedBlock title="Move the due date of Error states for slot picker from Tue 1 Dec to Fri 4 Dec" lines={['Via Local model on my desktop, Thu 3 Dec, 09:14', 'Waits for you. Nothing has changed yet.']} link="Open in Inbox" />
      </Part>
    </Board>
  )
}

const PRESETS = ['Blank', 'Client project', 'Product release', 'Audit or compliance review', 'Case or matter', 'Research study', 'Hiring']
const RULES = [['Who can open it', 'Everyone in the workspace', 'The workspace default is everyone.'], ['Guests', 'Allowed', 'The workspace allows guests.'], ['AI', 'As the workspace', 'Local models. No data leaves this server.'], ['Audio', 'As the workspace, 30 days', 'Recordings here are deleted for good after 30 days.']]
const owns = { action: 'Assign to Tomás', source: 'Clinic calendar sync' }

export function CreateBoard() {
  return (
    <Board title="Components, create">
      <Part title="C56 Suggestion line" note="1 value for 1 field, under that field. Its button is the next tab stop.">
        <div className="grid w-full grid-cols-2 gap-4">
          {LOOKS.map(([label, look]) => <SuggestionLine key={label} {...owns} buttonClass={look}>Tom&aacute;s Silva owns this feature.</SuggestionLine>)}
          <SuggestionLine {...owns} ai>Tom&aacute;s Silva as owner, because he owns this feature.</SuggestionLine>
          <p className="text-muted-foreground">Looking for a task like this.</p>
          <label className="flex flex-col gap-1">Owner<Input defaultValue={'Tomás Silva'} /><span className="text-sm text-muted-foreground">Suggested, set by you.</span></label>
          <SuggestionLine action="Due Mon 7 Dec">The title has 'Monday'.</SuggestionLine>
          <SuggestionLine action="Link to requirement" source="Slot picker PRD">AI suggests a link to requirement 2 of the PRD: both name the clinic's timezone.</SuggestionLine>
        </div>
      </Part>
      <Part title="Preset row and data rule row" note="C7 with a radio, and C7 with a label, a menu and 1 line. On the New project page.">
        <fieldset className="w-90"><legend className="text-xs text-muted-foreground">Presets, Blank chosen</legend>{PRESETS.map((preset) => <label key={preset} className="flex min-h-row items-center gap-3 border-b border-border px-3 has-checked:bg-selected has-checked:shadow-bar"><input type="radio" name="preset" defaultChecked={preset === 'Blank'} />{preset}</label>)}</fieldset>
        <div className="w-full max-w-3xl">{RULES.map(([name, value, help]) => <div key={name} className="flex min-h-row items-center gap-4 border-b border-border px-3"><span className="w-32 font-medium">{name}</span><MenuButton className="w-60">{value}</MenuButton><span className="text-sm text-muted-foreground">{help}</span></div>)}</div>
      </Part>
    </Board>
  )
}

const MEMORY: [string, MemoryState, string, string?][] = [
  ['Up to date', 'ok', 'Memory is up to date.', 'Checked today at 09:00.'], ['Reading', 'reading', 'Reading 1 change.', 'The last one took 2 seconds here.'],
  ['Behind', 'behind', '3 changes have waited 4 minutes.', 'Answers do not use them yet.'], ['Waits for names', 'names', 'Memory is up to date, except 1 recording that waits for names.'],
  ['Could not read', 'failed', '1 doc could not be read.', 'Answers use the version of Wed 2 Dec, 14:10.'], ['Rebuilding', 'rebuilding', 'Reading everything again.', 'Answers use the memory of 09:00 until it is done.'],
  ['AI off', 'off', 'AI is off.', 'Search finds words in everything below. Nothing is sent to a model.'],
]
const fact = { text: 'Clinic staff cannot test before Mon 21 Dec, so Lukas said Fri 18 Dec will not work.', sources: [1] }
const staging = { text: 'The team agreed that the staff test runs on staging.', sources: [2] }
const FROM = "From this project's memory. Written on this server."
const MADE: [string, string][] = [['Searched for', '"Lukas", "move M3", "Booking flow date"'], ['Read', '9 pieces of text you can read: 5 from meeting notes, 3 tasks, 1 proposal'], ['Used', '4, shown as sources'], ['Steps', '1 search, 1 count by rule, 1 answer'], ['Written by', '[LANGUAGE MODEL] on this server. Nothing left this server'], ['Sources', "4 sources found, and you can open each one. The wording is the AI's. 0 sentences removed"]]
const SUMMARY = '9 pieces of text read, 4 used, 38 seconds, on this server'

export function MemoryBoard() {
  return (
    <Board title="Components, memory and Ask">
      <Part title="C60 Memory line" note="A link in a page header and under an answer, plain status text on the memory page. The words carry the state.">
        <States items={LOOKS.map(([label, look]) => [label, <MemoryLine key="sources-memoryline" state="ok" title="Memory is up to date." detail="Checked today at 09:00." onOpen={nothing} className={look} />])} />
        {MEMORY.map(([label, state, title, detail]) => <div key={label}><span className="text-xs text-muted-foreground">{label}</span><MemoryLine state={state} title={title} detail={detail} /></div>)}
      </Part>
      <Part title="C61 Source chip" note="A 24 px number at the end of its sentence. On touch the target is 44 px.">
        <States items={[['Closed', <SourceChip key="closed-sourcechip" n={2} />], ['Hover', <SourceChip key="hover-sourcechip" n={2} className="bg-hover" />], ['Focus', <SourceChip key="focus-sourcechip" n={2} className="shadow-focus" />], ['Open', <SourceChip key="open-sourcechip" n={1} open />], ['Private source', <SourceChip key="private-source-sourcechip" n={2} locked />]]} />
      </Part>
      <Part title="C62 Answer" note="The AI badge line, then paragraphs with source chips. No blinking cursor.">
        <Answer line={FROM} sentences={[fact, staging, { text: "A move of M3 Booking flow to Tue 22 Dec is proposed and waits for Maya Okafor's decision.", sources: [3] }, { text: 'M3 has 8 open tasks today. 2 are overdue and 1 is blocked.', sources: [4] }]} />
        <Answer line="Writing the answer. The last jobs of this kind took 38 seconds here." sentences={[]} action={{ label: 'Stop' }} />
        <Answer line={FROM} sentences={[fact]} action={{ label: 'Stop' }} />
        <Answer line="1 recording is being processed on this server. Your question is next. The sources are ready now." sentences={[]} />
        <Answer line={`${FROM} Stopped by you.`} sentences={[fact]} />
        <Answer line={FROM} sentences={[fact]} note="1 sentence was removed, because its source was not found." />
        <Answer line="Written on this server." sentences={[{ text: "Not enough in this project's memory to answer." }]} note="The search found these sources. No sentence was written from them." />
        <Answer line={FROM} sentences={[fact, staging]} action={{ label: 'Ask again' }} />
        <Answer badge="Recommendation by AI" line={FROM} sentences={[{ text: 'Move M3 Booking flow to Tue 22 Dec.', sources: [1] }]} note="The decision is a person's." />
        <Answer badge="Draft by AI" line={FROM} sentences={[{ text: 'M3 has 8 open tasks today. 2 are overdue and 1 is blocked.' }]} />
      </Part>
      <Part title="C63 Ask input" note="With the AI off the form is not drawn, because the Ask page does not exist.">
        <AskInput placeholder="Ask about this project" scope="Meridian patient portal" audience="Only you" />
        <AskInput placeholder="Ask a follow-up" scope="Meridian patient portal" disabled />
      </Part>
      <Part title="C64 How this was made" note="A folded row. Open, it lists what was searched, read and used.">
        {LOOKS.map(([label, look]) => <HowMade key={label} summary={SUMMARY} rows={MADE} className={look} />)}
        <HowMade summary={SUMMARY} rows={MADE} open />
      </Part>
    </Board>
  )
}

const meridian: ProjectData = { rank: 1, name: 'Meridian patient portal', serves: 'Deliver on the promised dates', more: 1, done: 41, total: 76, badge: 'at-risk', due: '12 Feb 2027', lead: 'Maya Okafor', value: '$240,000', roi: '60%', reason: '2 tasks overdue and 1 blocked in M3 Booking flow, and a date change is proposed' }
const hired = { title: 'People hired is behind', detail: '0 of 2. 1 was expected by today. Its project Hiring is on track by its tasks, 2 of 8.', owner: 'Hana Kimura' }
const invoiced = { name: 'Invoiced in Q4', actual: '$122,400', target: '$180,000', percent: 68, pace: 70, badge: 'at-risk' as const, source: 'Typed Mon 30 Nov', owner: 'Hana Kimura', note: '$122,400 of $180,000. $125,217 was expected by today.' }

export function OkrBoard() {
  return (
    <Board title="Components, objectives and portfolio">
      <Part title="C70 Project row" note="Rank, name, serves, progress, state, due, lead, value and ROI. Line 2 gives the reason.">
        <div className="w-full">
          {LOOKS.map(([label, look]) => <ProjectRow key={label} project={meridian} onRank={nothing} className={look} />)}
          <ProjectRow project={meridian} onRank={nothing} selected />
          <ProjectRow project={meridian} />
          <ProjectRow onRank={nothing} project={{ rank: 2, name: 'Lumen brand refresh', serves: 'Deliver on the promised dates', done: 20, total: 24, badge: 'on-track', due: '11 Dec', lead: 'Daniel Reyes', value: '$60,000', roi: '43%', reason: '8 days left, 4 tasks open' }} />
          <ProjectRow onRank={nothing} project={{ rank: 3, name: 'Hiring', serves: 'Hire for a fourth project', done: 2, total: 8, badge: 'on-track', due: '29 Jan 2027', lead: 'Hana Kimura', value: 'Not set' }} />
          <ProjectRow onRank={nothing} project={{ rank: 4, name: 'Q1 planning', serves: 'No objective', done: 1, total: 6, badge: 'on-track', due: '18 Dec', lead: 'Hana Kimura', value: 'Not set' }} />
        </div>
      </Part>
      <Part title="C71 Key result row" note="Under an objective row. The Actual cell of a typed result is a button that turns into a number field.">
        <div className="w-full">
          {LOOKS.map(([label, look]) => <KeyResultRow key={label} {...invoiced} onEdit={nothing} className={look} />)}
          <KeyResultRow {...invoiced} editing />
          <KeyResultRow {...invoiced} />
          <KeyResultRow name="M3 Booking flow tasks done" actual="14 of 22" percent={64} pace={70} badge="at-risk" source="From M3 Booking flow" owner="Maya Okafor" note="2 tasks overdue and 1 blocked in M3 Booking flow" />
          <KeyResultRow name="Invoiced in Q4" actual="No value" target="$180,000" pace={70} badge="not-started" owner="Hana Kimura" />
        </div>
      </Part>
      <Part title="C72 Pace bar" note="C14 with a 2 px mark for where the period stands today.">
        <States items={[['Behind the pace', <PaceBar key="behind-the-pace-pacebar" percent={68} pace={70} />], ['No progress', <PaceBar key="no-progress-pacebar" percent={0} pace={70} />], ['Behind, counted', <PaceBar key="behind-counted-pacebar" percent={64} pace={70} />], ['Ahead of the pace', <PaceBar key="ahead-of-the-pace-pacebar" percent={83} pace={70} />]]} />
        <p>Pace today: 70%. Expected by today: $125,217.</p>
      </Part>
      <Part title="C73 Insight row" note="An icon for the kind, a linked sentence, the owner and 1 button. Line 2 gives the numbers.">
        <div className="w-full">
          {LOOKS.map(([label, look]) => <InsightRow key={label} {...hired} icon={<WarnIcon className="text-warn" />} action="Add a value" className={look} />)}
          <InsightRow icon={<CalendarIcon />} title="Lumen brand refresh is due in 8 days" detail="8 days left, 4 tasks open." owner="Daniel Reyes" action="Open project" />
          <InsightRow icon={<span>&#8599;</span>} title="Q1 planning serves no objective" detail="3 of 4 projects serve an objective in Q4 2026." owner="Hana Kimura" action="Link objective">
            <SuggestionLine ai action="Needs none" source="Project brief">No objective of Q4 2026 fits. Q1 planning plans the year 2027.</SuggestionLine>
          </InsightRow>
          <InsightRow {...hired} icon={<WarnIcon className="text-warn" />} waitingFor="Hana Kimura" />
          <InsightRow {...hired} icon={<WarnIcon className="text-warn" />} action="Add a value" selected />
        </div>
      </Part>
      <Part title="C74 Project timeline row" note="A project bar with milestone diamonds and the count after it. Read only, and the row is the 1 target.">
        <div className="w-full">
          {LOOKS.map(([label, look]) => <ProjectTimelineRow key={label} rank={1} name="Meridian patient portal" badge="at-risk" detail="M3 Booking flow, Fri 18 Dec, at risk. Proposed Tue 22 Dec." from={3} to={95} done={54} diamonds={[{ at: 18, state: 'Started' }, { at: 35, state: 'Started' }, { at: 52, state: 'Started' }, { at: 78, state: 'Started' }, { at: 95, state: 'Started' }]} proposed={55} today={40} className={look} />)}
          <ProjectTimelineRow rank={2} name="Lumen brand refresh" badge="on-track" detail="8 days left, 4 tasks open" from={12} to={44} done={83} diamonds={[{ at: 20, state: 'Started' }, { at: 34, state: 'Started' }, { at: 44, state: 'Started' }]} today={40} />
          <ProjectTimelineRow rank={3} name="Hiring" badge="on-track" from={25} to={85} done={25} diamonds={[]} today={40} />
        </div>
      </Part>
    </Board>
  )
}
