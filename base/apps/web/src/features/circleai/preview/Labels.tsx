import { Button } from '@/components/ui/button'
import { AiBadge, Avatar, Breadcrumb, FilterChips, MenuButton, ProgressBar, StatusBadge, StepMarker, Tabs, ViewSwitch, type BadgeKind } from '../components/labels'
import { Banner, EmptyState, LevelMeter, PrivacyLine, RecordingBar, Skeleton } from '../components/states'
import { Header } from '../shell/Header'
import { InboxIcon, TasksIcon } from '../shell/icons'
import { projectLinks } from '../shell/model'
import { Board, Part, States } from './Components'

const person = (name: string, extra: string | null = '', size: 24 | 32 = 24, guest?: boolean) => <span className="flex items-center gap-2"><Avatar name={name} size={size} guest={guest} />{extra === null ? null : name + extra}</span>
const BADGE_LIST: BadgeKind[] = ['todo', 'in-progress', 'done', 'blocked', 'overdue', 'at-risk', 'on-track', 'started', 'not-started', 'proposed', 'draft', 'accepted', 'declined', 'undone', 'new', 'private', 'processing']
const chips = (hover = '') => [{ id: 'open', label: 'Open 35' }, { id: 'overdue', label: 'Overdue 2', className: hover }, { id: 'blocked', label: 'Blocked 3' }]
const views = (board = '') => [{ id: 'list', label: 'List' }, { id: 'board', label: 'Board', className: board }, { id: 'timeline', label: 'Timeline' }]
const tabs = (mentions = '') => [{ id: 'decide', label: 'To decide 3' }, { id: 'mentions', label: 'Mentions 1', className: mentions }, { id: 'applied', label: 'Applied by AI 4' }]
const crumbs = (className = '') => [{ label: 'Meridian patient portal', to: '/p', className }, { label: 'Tasks' }]
const links = <Header label="Meridian patient portal" links={projectLinks('member', 'p')} current="Work" />

function Row({ className = '', label = 'Inbox', count = 3, dot }: { className?: string; label?: string; count?: number; dot?: boolean }) {
  return <span className={`flex h-control w-48 items-center gap-2 rounded-md px-3 text-sm ${className}`}>{label === 'Inbox' ? <InboxIcon /> : <TasksIcon />}{label}{dot ? <span className="size-2 rounded-full bg-primary" /> : null}<span className="ml-auto tabular-nums">{count}</span></span>
}

export function Labels() {
  return (
    <>
      <Board title="Components, labels">
        <Part title="C11 Avatar" note="Grey with initials. 24 px in rows, 32 px in the side panel and user menu. A guest gets a ring and the word Guest.">
          <States items={[['In a row, 24 px', person('Priya Nair')], ['Side panel, 32 px', person('Maya Okafor', '', 32)], ['Narrow column, alone', person('Tomás Silva', null)], ['Guest', person('Lukas Brandt', ', Guest', 24, true)], ['Several people', <span>5 people</span>]]} />
        </Part>
        <Part title="C12 Status badge" note="An icon and a word. The colour is extra. Applied by AI uses C13.">
          <div className="flex flex-wrap gap-4">{BADGE_LIST.map((kind) => <StatusBadge key={kind} kind={kind}>{kind === 'overdue' ? 'Overdue 3 days' : undefined}</StatusBadge>)}<StatusBadge kind="in-progress">In progress 0 of 1</StatusBadge></div>
        </Part>
        <Part title="C13 AI badge" note="Neutral grey. It always travels with C15 proof.">
          <States items={[['In a row', <AiBadge />], ['Side panel and inbox', <AiBadge>Applied by AI</AiBadge>], ['Proposal', <AiBadge>AI proposes</AiBadge>]]} />
        </Part>
        <Part title="C14 Progress bar" note="The count always stands beside the bar. The fill is black, and green only at 100 percent.">
          <States items={[['Part done', <ProgressBar done={14} total={22} />], ['Nothing done', <ProgressBar done={0} total={18} />], ['All done', <ProgressBar done={16} total={16} />]]} />
          <ProgressBar done={41} total={76} className="w-xl" />
        </Part>
        <Part title="C35 Step marker" note="Plain text above the step title, with a full-width bar under the page header."><StepMarker step={2} steps={3} title="Invite people" /></Part>
        <Part title="C10b Filter chips" note="1 chip is on. A count of 0 stays visible. A second question is a switch beside the chips.">
          <States items={[['Default', <FilterChips chips={chips()} value="open" />], ['Hover on Overdue 2', <FilterChips chips={chips('bg-hover')} value="open" />], ['Focus on Overdue 2', <FilterChips chips={chips('shadow-focus')} value="open" />], ['With the switch', <FilterChips chips={chips()} value="open" mine={false} />], ['A count of 0', <FilterChips chips={[{ id: 'o', label: 'Overdue 0' }]} value="" />]]} />
        </Part>
        <Part title="C44 View switch" note="3 joined buttons at the right end of the chip line.">
          <States items={[['Default', <ViewSwitch views={views()} value="list" />], ['Hover', <ViewSwitch views={views('bg-hover')} value="list" />], ['Focus', <ViewSwitch views={views('shadow-focus')} value="list" />], ['Narrow, under 544 px: 1 menu button', <MenuButton>List</MenuButton>]]} />
        </Part>
        <Part title="C10 Tabs" note="For the 3 Inbox tabs and for tabs inside a side panel.">
          <div className="flex flex-wrap gap-16"><Tabs tabs={tabs()} value="decide" /><Tabs tabs={tabs('bg-hover')} value="decide" /><Tabs tabs={tabs('shadow-focus')} value="decide" /></div>
        </Part>
        <Part title="C10a Project links" note="Pages of 1 project. They are links, not tabs.">
          <div className="w-full">{links}<Header label="Guest" links={projectLinks('guest', 'p')} current="Home" /></div>
          <Tabs tabs={[{ id: 'p', label: 'Projects' }, { id: 'o', label: 'Objectives' }, { id: 'i', label: 'Insights 3' }, { id: 'd', label: 'Decisions' }]} value="d" />
        </Part>
        <Part title="C25 Sidebar row" note="The count is plain text. The accent dot marks applied items and mentions not seen yet.">
          <States items={[['Default', <Row className="bg-sunken text-muted-foreground" />], ['Hover', <Row className="bg-hover" />], ['Focus', <Row className="shadow-focus" />], ['Current page', <Row className="bg-selected font-semibold shadow-bar" />], ['New items', <div className="bg-sunken"><Row dot /><Row label="My tasks" count={8} /></div>]]} />
        </Part>
        <Part title="C27 Breadcrumb" note="3 levels at most.">
          <States items={[['Default', <Breadcrumb items={crumbs()} />], ['Hover', <Breadcrumb items={crumbs('bg-hover')} />], ['Focus', <Breadcrumb items={crumbs('shadow-focus')} />]]} />
        </Part>
      </Board>
    </>
  )
}

const retry = (className = '') => <Button variant="outline" className={className}>Try again</Button>
const AUDIO = 'Meridian weekly sync, microphone and tab audio'

export function StatesBoard() {
  return (
    <Board title="Components, states">
      <Part title="C22 Skeleton" note="A loading list shows 6 still rows under the real header. After 10 seconds it shows the empty state with Try again.">
        <Skeleton />
        <EmptyState title="This is taking longer than usual." action={<Button>Try again</Button>} />
      </Part>
      <Part title="C23 Banner" note="A full-width line under the page header. The sentence is always in the text colour.">
        {['', 'bg-hover', 'shadow-focus'].map((state) => <Banner key={state} tone="error" action={retry(state)}>Tasks could not load. Your changes are safe.</Banner>)}
        <Banner tone="warning">Transcripts leave this server</Banner>
        <Banner tone="note">Maya is recording Meridian weekly sync</Banner>
      </Part>
      <Part title="C24 Empty state and no access" note="A title, 1 sentence and the primary button of the screen. No drawing.">
        <div className="grid w-full grid-cols-3">
          <EmptyState title="No tasks yet" sentence="Record a meeting and CircleAI adds the tasks people take on, each with the words that were said." action={<Button>Record a meeting</Button>} />
          <EmptyState locked title="You cannot see this task." action={<Button variant="outline">Ask for access</Button>} />
          <EmptyState locked title="You cannot see this task." />
        </div>
      </Part>
      <Part title="C17 Recording bar" note="56 px high, above the page header, on every page while a recording runs.">
        {['', 'bg-hover', 'shadow-focus'].map((state) => <RecordingBar key={state} state="recording" time="12:04" title={AUDIO} stopClass={state} />)}
        <RecordingBar state="paused" time="12:04" title={AUDIO} />
        <RecordingBar state="uploading" percent={64} title={AUDIO} />
        <RecordingBar state="processing" eta="About 6 minutes." />
        <RecordingBar state="lost" time="12:04" />
      </Part>
      <Part title="C37 Level meter" note="5 bars that follow the sound. After 10 seconds of silence they turn grey."><States items={[['Sound', <LevelMeter />], ['No sound', <LevelMeter silent />]]} /></Part>
      <Part title="C18 Privacy line" note="At the foot of the sidebar and on top of the record and upload screens. Every role sees it.">
        <States items={[['Self-hosted, local models', <PrivacyLine />], ['Hover', <PrivacyLine className="bg-hover" />], ['Focus', <PrivacyLine className="shadow-focus" />], ['Hosted by CircleAI', <PrivacyLine text="Hosted by CircleAI in [REGION]. Models run on CircleAI servers." />], ['Remote model set', <PrivacyLine warning text="Transcripts leave this server" />], ['A project allows Outside AI (D240)', <PrivacyLine text="Local models. Outside AI on for 1 project" />]]} />
      </Part>
    </Board>
  )
}
