import { CopyBlock, SpeakerField, UploadArea } from '../components/more'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { BlockedIcon, DoneIcon, ProgressIcon, TodoIcon, CheckIcon, CloseIcon, MoreIcon, PanelIcon, PauseIcon, PlayIcon, UndoIcon, WarnIcon } from '../shell/icons'
import { RecordButton } from '../shell/Sidebar'

// the parts of Components-actions-1440 and Components-inputs-1440 that exist in the app so far
export function Board({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="h-full overflow-y-auto bg-background px-6 py-6 text-base">
      <div className="border-b border-border pb-6">
        <h1 className="text-2xl font-semibold">{title} <span className="text-sm font-normal tracking-normal text-muted-foreground">Desktop sizes. On touch, controls are 44 px high and rows 48 px.</span></h1>
      </div>
      {children}
    </div>
  )
}

export function Part({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="flex flex-col items-start gap-4 border-b border-border py-8">
      <h2 className="flex items-baseline gap-3 text-xl font-semibold">{title} <span className="text-sm font-normal text-muted-foreground">{note}</span></h2>
      {children}
    </section>
  )
}

export function States({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className="flex flex-wrap items-start gap-4">
      {items.map(([label, node]) => (
        <div key={label} className="flex w-52 flex-col items-start gap-2">
          <span className="text-xs text-muted-foreground">{label}</span>
          {node}
        </div>
      ))}
    </div>
  )
}

const statuses = [['To do', TodoIcon], ['In progress', ProgressIcon], ['Blocked', BlockedIcon], ['Done', DoneIcon]] as const
const names = ['Maya Okafor', 'Daniel Reyes', 'Priya Nair', 'Tom\u00e1s Silva']

function Menu({ items = statuses, chosen = 'Done', hover, focus }: { items?: readonly (readonly [string, typeof TodoIcon?])[]; chosen?: string; hover?: string; focus?: string }) {
  return (
    <ul className="w-full rounded-xl border border-border bg-surface p-1 shadow-float">
      {items.map(([item, Icon]) => (
        <li key={item} className={`flex h-control items-center gap-2 rounded-md px-2 ${item === chosen ? 'bg-selected' : ''} ${item === hover ? 'bg-hover' : ''} ${item === focus ? 'shadow-focus' : ''}`}>
          {Icon ? <Icon /> : null}
          {item}
          {item === chosen ? <CheckIcon className="ml-auto" /> : null}
        </li>
      ))}
    </ul>
  )
}

function Owner({ className, disabled }: { className?: string; disabled?: boolean }) {
  return (
    <Select items={names.map((name) => ({ value: name, label: name }))} defaultValue="Priya Nair" disabled={disabled}>
      <SelectTrigger aria-label="Owner" className={className}><SelectValue /></SelectTrigger>
      <SelectContent>{names.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent>
    </Select>
  )
}

const waiting = <span className="text-sm text-muted-foreground">Waiting for Daniel Reyes</span>

export function Actions() {
  return (
    <Board title="Components, actions">
      <Part title="C1 Button" note="1 primary button per screen. Minimum width 64 px, 1 to 3 words. Pressed looks like hover.">
        <States items={[
          ['Default', <Button key="default-button">Accept change</Button>],
          ['Hover', <Button key="hover-button" className="border-primary-hover bg-primary-hover">Accept change</Button>],
          ['Focus', <Button key="focus-button" className="shadow-focus">Accept change</Button>],
          ['Disabled', <><Button disabled>Accept change</Button>{waiting}</>],
          ['Loading', <Button key="loading-button" className="w-32">Accepting...</Button>],
        ]} />
        <States items={[
          ['Default', <Button key="default-button" variant="outline">Edit</Button>],
          ['Hover', <Button key="hover-button" variant="outline" className="bg-hover">Edit</Button>],
          ['Focus', <Button key="focus-button" variant="outline" className="shadow-focus">Edit</Button>],
          ['Disabled', <><Button variant="outline" disabled>Edit</Button>{waiting}</>],
          ['Loading', <Button key="loading-button" variant="outline" className="w-32">Saving...</Button>],
        ]} />
        <States items={[
          ['Default', <Button key="default-button" variant="ghost">Decline</Button>],
          ['Hover', <Button key="hover-button" variant="ghost" className="bg-hover text-foreground">Decline</Button>],
          ['Focus', <Button key="focus-button" variant="ghost" className="shadow-focus">Decline</Button>],
          ['Disabled', <><Button variant="ghost" disabled>Decline</Button>{waiting}</>],
          ['Loading', <Button key="loading-button" variant="ghost" className="w-32">Declining...</Button>],
        ]} />
        <States items={[
          ['Default', <Button key="default-button" variant="destructive">Delete recording</Button>],
          ['Focus', <Button key="focus-button" variant="destructive" className="shadow-focus">Delete recording</Button>],
          ['Loading', <Button key="loading-button" variant="destructive" className="w-36">Deleting...</Button>],
        ]} />
        <States items={[
          ['With an icon, secondary', <Button key="with-an-icon-secondary-button" variant="outline"><PlayIcon />Play 10 seconds</Button>],
          ['With an icon, quiet', <Button key="with-an-icon-quiet-button" variant="ghost"><UndoIcon />Undo</Button>],
        ]} />
      </Part>
      <Part title="C2 Icon button" note="For Close, More, Play, Pause and Collapse sidebar only.">
        <States items={[
          ['Close panel', <Button key="close-panel-button" variant="ghost" size="icon" aria-label="Close panel"><CloseIcon /></Button>],
          ['More', <Button key="more-button" variant="ghost" size="icon" aria-label="More"><MoreIcon /></Button>],
          ['Play', <Button key="play-button" variant="ghost" size="icon" aria-label="Play"><PlayIcon /></Button>],
          ['Pause', <Button key="pause-button" variant="ghost" size="icon" aria-label="Pause"><PauseIcon /></Button>],
          ['Collapse sidebar', <Button key="collapse-sidebar-button" variant="ghost" size="icon" aria-label="Collapse sidebar"><PanelIcon /></Button>],
          ['Hover', <Button key="hover-button" variant="ghost" size="icon" aria-label="Close" className="bg-hover"><CloseIcon /></Button>],
          ['Focus', <Button key="focus-button" variant="ghost" size="icon" aria-label="Close" className="shadow-focus"><CloseIcon /></Button>],
          ['Disabled', <Button key="disabled-button" variant="ghost" size="icon" aria-label="Close" disabled><CloseIcon /></Button>],
        ]} />
      </Part>
      <Part title="C3 Link" note="Always underlined.">
        <States items={[
          ['Default', <Button key="default-button" variant="link" className="h-auto min-w-0 border-0 px-0">Open in meeting note</Button>],
          ['Hover', <Button key="hover-button" variant="link" className="h-auto min-w-0 border-0 bg-hover px-0">Open in meeting note</Button>],
          ['Focus', <Button key="focus-button" variant="link" className="h-auto min-w-0 border-0 px-0 shadow-focus">Open in meeting note</Button>],
        ]} />
      </Part>
      <Part title="C4 Menu" note="Opens under its button, or above when less than 240 px is free. The chosen item has the selected ground and a check.">
        <States items={[
          ['Default, Done chosen', <Menu key="default-done-chosen-menu" />],
          ['Hover on In progress', <Menu key="hover-on-in-progress-menu" hover="In progress" />],
          ['Focus on Blocked', <Menu key="focus-on-blocked-menu" focus="Blocked" />],
        ]} />
      </Part>
      <Part title="C36 Record button" note="In the sidebar under Search. Guests do not get it.">
        <States items={[
          ['Default', <RecordButton key="default-recordbutton" className="w-full" />],
          ['Hover', <RecordButton key="hover-recordbutton" className="w-full bg-hover" />],
          ['Focus', <RecordButton key="focus-recordbutton" className="w-full shadow-focus" />],
          ['64 px rail, 44 px square', <Button key="64-px-rail-44-px-square-button" variant="outline" size="icon" aria-label="Record" className="size-11"><span className="size-2.5 rounded-full bg-destructive" /></Button>],
        ]} />
      </Part>
    </Board>
  )
}

function Field({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  return (
    <label className="flex w-64 flex-col gap-1">
      <span className="font-medium">{label}</span>
      {children}
      {help ? <span className="text-sm text-muted-foreground">{help}</span> : null}
    </label>
  )
}

function Box({ children, ...props }: { children: ReactNode; checked?: boolean; disabled?: boolean; className?: string }) {
  return (
    <label className="flex min-h-control items-center gap-2">
      <Checkbox {...props} />
      <span className={props.disabled ? 'text-disabled' : undefined}>{children}</span>
    </label>
  )
}

const agreed = 'Everyone in this meeting agreed to be recorded'

export function Inputs() {
  return (
    <Board title="Components, inputs">
      <Part title="C5 Field" note="The label is always visible. Text areas are at least 96 px high.">
        <div className="flex flex-wrap items-start gap-8">
          <Field label="Due date" help={'Said as "by Friday" on Tuesday 1 Dec.'}><Input defaultValue="Fri 4 Dec" /></Field>
          <Field label="Due date" help={'Said as "by Friday" on Tuesday 1 Dec.'}><Input defaultValue="Fri 4 Dec" className="shadow-focus" /></Field>
          <Field label="Due date" help="Waiting for Daniel Reyes"><Input defaultValue="Fri 4 Dec" disabled /></Field>
          <Field label="Due date"><Input defaultValue="Fri 9 Oct" aria-invalid /><span className="flex items-center gap-1 text-sm text-destructive"><WarnIcon />Pick a date from 19 Oct on.</span></Field>
          <Field label="Email addresses, one per line" help="2 people will get an email with a link."><Textarea defaultValue={'aiko@harborfinch.example\nben@harborfinch.example'} /></Field>
          <Field label="Email addresses, one per line" help="1 person will get an email with a link."><Textarea defaultValue="aiko@harborfinch.example" className="shadow-focus" /></Field>
        </div>
      </Part>
      <Part title="C4 Select (menu button)" note="A button with a chevron that opens the C4 menu.">
        <States items={[
          ['Default', <Owner key="default-owner" />],
          ['Hover', <Owner key="hover-owner" className="bg-hover" />],
          ['Focus', <Owner key="focus-owner" className="shadow-focus" />],
          ['Open', <><Owner /><Menu items={names.map((name) => [name] as const)} chosen="Priya Nair" /></>],
          ['Disabled', <><Owner disabled />{waiting}</>],
        ]} />
      </Part>
      <Part title="C6 Checkbox and switch" note="A switch is only for a setting that takes effect at once. The whole label is the hit area.">
        <div className="flex flex-wrap gap-8">
          <Box>{agreed}</Box>
          <Box checked>{agreed}</Box>
          <Box className="shadow-focus">{agreed}</Box>
          <div><Box disabled>{agreed}</Box><span className="text-sm text-muted-foreground">Waiting for Maya Okafor</span></div>
        </div>
        <div className="flex gap-24">
          {([{}, { checked: true }, { className: 'shadow-focus' }, { disabled: true }] as const).map((props, index) => (
            <label key={index} className="flex min-h-control items-center gap-2">
              <Switch {...props} />
              <span className={'disabled' in props ? 'text-disabled' : undefined}>Mine</span>
            </label>
          ))}
          <span className="self-center text-sm text-muted-foreground">Nothing is yours yet</span>
        </div>
      </Part>
      <Part title="C33 Speaker field" note="1 tap per voice (D51).">
        <div className="w-full">
          <SpeakerField onPlay={() => {}} label="Speaker 2" at="10:03" sample="The slot picker shows the wrong hour for some patients." state={{ kind: 'open', me: true, people: ['Daniel Reyes', 'Priya Nair', 'Tom\u00e1s Silva', 'Lukas Brandt'] }} />
          <SpeakerField onPlay={() => {}} label="Speaker 1" at="10:02" sample="The revised booking screens are almost done." state={{ kind: 'open', hint: 'From last week', suggested: 'Daniel Reyes', people: ['Daniel Reyes', 'Priya Nair', 'Tom\u00e1s Silva', 'Lukas Brandt'] }} />
          <SpeakerField onPlay={() => {}} label="Speaker 2" at="10:03" sample="The slot picker shows the wrong hour for some patients." state={{ kind: 'named', name: 'Priya Nair', note: 'Confirmed by Priya Nair' }} />
          <SpeakerField onPlay={() => {}} label="Speaker 1" at="10:02" sample="The revised booking screens are almost done." state={{ kind: 'named', name: 'Daniel Reyes', change: true }} />
          <SpeakerField onPlay={() => {}} label="Speaker 5" at="10:21" sample="We can send you the old booking forms." state={{ kind: 'outside', value: 'Dr. Weber', note: '1 outside speaker' }} />
          <SpeakerField onPlay={() => {}} label="Recorder" state={{ kind: 'named', name: 'Maya Okafor', note: "From the recorder's microphone" }} />
        </div>
      </Part>
      <Part title="C34 Upload area" note="The dashed border is the only dashed line in the system.">
        <div className="grid w-full grid-cols-3 gap-4"><UploadArea /><UploadArea className="shadow-focus" /><UploadArea over />
          <UploadArea file="Meridian weekly sync.m4a" percent={64} /><UploadArea file="Meridian weekly sync.m4a" error="The upload stopped because the connection dropped." /></div>
      </Part>
      <Part title="Copy block (D239)" note="A value shown once, in a box, with a Copy button.">
        <CopyBlock label="Server address" value="https://circleai.harborfinch.example/mcp" />
        <CopyBlock label="Key" value={'cai_' + '\u2022'.repeat(8)} />
      </Part>
    </Board>
  )
}
