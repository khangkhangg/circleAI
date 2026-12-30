import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from 'cn'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { Button } from '@/components/ui/button'
import { AiBadge, Avatar, ViewSwitch } from '../components/labels'
import { shortName } from './LoadStrip'
import type { TaskStatus } from '../components/lists'
import { BlockedIcon, ChevronDownIcon, ChevronRightIcon, DoneIcon, ProgressIcon, TodoIcon } from '../shell/icons'
import { focusRing } from '../shell/Sidebar'
import type { Link } from './links'
import { fitShift, isoDay, scale, SCALES, side, sortedByStart, timelineRows, type Row, type Zoom } from './timeline'
import { planState, shortDate, waitingFor, type Feature, type Group } from './work'
import { locale, t, tn } from '@/features/circleai/i18n'
import { shortDay } from '../inbox/words'

const ICONS = { todo: TodoIcon, 'in-progress': ProgressIcon, done: DoneIcon, blocked: BlockedIcon }
const NAME = 'sticky left-0 z-10 flex h-8 max-xl:h-11 w-48 shrink-0 sm:w-64 items-center gap-2 overflow-hidden border-r border-border pr-2 @4xl:w-80'
// the chart has no room for the weekday
const dayMonth = (date?: string | null) => shortDate(date).replace(/^\D+ /, '')
const plural = (count: number, word: string) => tn(count, `{count} ${word}`, `{count} ${word}s`)
const month = (day: number, options: Intl.DateTimeFormatOptions) => new Date(day * 86_400_000).toLocaleDateString(locale(), { timeZone: 'UTC', ...options })

export interface Info { status: TaskStatus; late?: number; owner?: string; ai?: boolean }

export function ZoomBar({ zoom, onZoom, onToday, names, className }: { zoom: Zoom; onZoom: (zoom: Zoom) => void; onToday: () => void; names: Record<Zoom, string>; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <ViewSwitch label="Zoom" views={(Object.keys(names) as Zoom[]).map((id) => ({ id, label: names[id] }))} value={zoom} onChange={(id) => onZoom(id as Zoom)} />
      <Button variant="ghost" onClick={onToday}>{t('Today')}</Button>
    </div>
  )
}

const Diamond = ({ x, mid, hollow }: { x: number; mid: number; hollow?: boolean }) => <path d={`M${x - 7} ${mid}l7 -7 7 7 -7 7z`} className={hollow ? 'fill-surface stroke-control-edge' : 'fill-foreground'} />
const Hatch = ({ from, to, mid, height }: { from: number; to: number; mid: number; height: number }) => <rect x={from} y={mid - height / 2} width={Math.max(0, to - from)} height={height} fill="url(#timeline-late)" />
/** HTML beside or over a bar, so badges and icons need no text measuring. */
const Label = ({ from, to, mid, end, ground, children }: { from: number; to: number; mid: number; end?: boolean; ground?: string; children: ReactNode }) => (
  <foreignObject x={from} y={0} width={Math.max(0, to - from)} height={mid * 2}>
    <div className={cn('flex h-full items-center overflow-hidden text-xs whitespace-nowrap', end && 'justify-end')}>
      {/* the ground hides a link line that would cross the words */}
      <span className={cn('flex min-w-0 items-center gap-1', ground)}>{children}</span>
    </div>
  </foreignObject>
)
const Owner = ({ name }: { name?: string }) => (name ? <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Avatar name={name} />{shortName(name)}</span> : null)
const Waiting = ({ reason }: { reason: string }) => <span className="flex min-w-0 items-center gap-1 font-medium text-destructive"><BlockedIcon className="size-3 shrink-0" /><span className="truncate">{reason}</span></span>

/** Roadmap-default-1440 and Work-timeline-1440: a Gantt chart of milestones, features and tasks. */
export function TimelineView({ groups, today, info, onOpen, links = [], kind = 'work', zoom = 'month', jump = 0, proposed = {}, only, picked = [], selected, onPick, ticked, onTick, onOpenMilestone }: {
  groups: Group[]; today: string; info: (task: TaskRecord) => Info; onOpen: (task: TaskRecord) => void; links?: readonly Link[]
  kind?: 'roadmap' | 'work'; zoom?: Zoom; jump?: number; proposed?: Record<string, string>; only?: ReadonlySet<string>
  /** the tasks of the chosen chain, and the one that was pressed */
  picked?: readonly string[]; selected?: string; onPick?: (task: TaskRecord) => void
  /** set while selecting, and each task has a checkbox */
  ticked?: ReadonlySet<string>; onTick?: (id: string) => void
  /** Roadmap: a milestone's name opens its panel. */
  onOpenMilestone?: (id: string) => void
}) {
  const roadmap = kind === 'roadmap'
  const box = useRef<HTMLDivElement>(null)
  const names = useRef<HTMLDivElement>(null)
  // the sizes stand in where nothing is laid out yet
  const [view, setView] = useState(850)
  const [left, setLeft] = useState(0)
  const openKey = roadmap ? `circleai.roadmap.open.${groups.find((group) => group.milestone)?.milestone?.project_id ?? ''}` : ''
  const [toggled, setToggled] = useState<Record<string, boolean | undefined>>(() => {
    try { return openKey ? JSON.parse(localStorage.getItem(openKey) ?? '{}') : {} } catch { return {} }
  })
  // the open milestones and features stay as left, per project
  useEffect(() => { if (openKey) try { localStorage.setItem(openKey, JSON.stringify(toggled)) } catch { /* private mode */ } }, [openKey, toggled])

  const [tall, setTall] = useState(false)
  // the arrows move the window, and Today or another zoom moves it back
  const home = `${zoom} ${jump}`
  const [moved, setMoved] = useState({ home, days: 0 })
  const shift = moved.home === home ? moved.days : 0

  const tasks = groups.flatMap((group) => [...group.features.flatMap((feature) => feature.children), ...group.tasks])
  const targets = groups.flatMap((group) => (group.milestone?.target_at ? [group.milestone.target_at.slice(0, 10)] : [])).sort()
  const launch = roadmap ? targets.at(-1) : undefined
  const px = SCALES[kind][zoom]
  // untouched, the window opens far enough right to show the next milestone
  const open = moved.home === home ? shift : fitShift(today, targets, px, SCALES[kind].past, view)
  const { x, width, start } = scale(today, px, SCALES[kind].past, view, open)
  const now = x(today) + px / 2
  // the Today pill rides the left edge instead of clipping when the chart is scrolled past today
  const pill = Math.max(now, left + 28)
  // rows are 44 px for touch below 1280 px, as the 1024 board draws them
  const H = tall ? 44 : 32
  const mid = H / 2

  useLayoutEffect(() => {
    const element = box.current!
    const measure = () => {
      const own = names.current?.offsetWidth
      if (!own || element.clientWidth <= own) return
      setView(element.clientWidth - own)
      setTall(window.innerWidth < 1280)
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(element)
    return () => watch.disconnect()
  }, [])
  useEffect(() => {
    // the scroll event that follows moves the labels and arrows
    if (box.current) box.current.scrollLeft = 0
  }, [home])

  const linked = new Set(links.flatMap((link) => [link.blocker, link.blocked]))
  // finished milestones leave the Work timeline and a chosen chain
  // the boards keep a quarter's loose tasks to the milestone in progress and to linked ones
  const current = groups.find((group) => group.milestone && group.done < group.total)
  const listed = (roadmap && !picked.length ? groups : groups.filter((group) => !group.total || group.done < group.total)).map((group) => ({ ...group, features: sortedByStart(group.features) }))
  const baseOpens = (feature: Feature) => Boolean(only) || picked.length > 0 || (roadmap && zoom !== 'quarter' ? feature.children.some((task) => linked.has(task.id) && info(task).status !== 'done') : feature.children.some((task) => ['in-progress', 'blocked'].includes(info(task).status)))
  const rows = timelineRows(listed, {
    toggled,
    fold: picked.length > 0,
    only,
    focus: picked.length ? new Set(picked) : undefined,
    shown: (task) => (picked.length ? picked.includes(task.id) : Boolean(only)) || (!picked.length && info(task).status !== 'done' && (!roadmap || linked.has(task.id) || Boolean(current?.features.some((feature) => feature.children.includes(task))) || (!task.parent_task_id && (zoom !== 'quarter' || Boolean(current?.tasks.includes(task)))))),
    opens: (feature, group) => (roadmap ? group.milestone?.id === current?.milestone?.id && baseOpens(feature) : baseOpens(feature)),
    defaultOpen: roadmap ? (group) => group.milestone?.id === current?.milestone?.id : undefined,
  })
  const undated = roadmap ? [] : tasks.filter((task) => !task.due_at && (!only || only.has(task.id)))

  // the header: months over week numbers, or quarters over months
  const days = Array.from({ length: Math.ceil(width / px) + 1 }, (_, index) => Math.floor(start) + index)
  const mondays = days.filter((day) => new Date(day * 86_400_000).getUTCDay() === 1)
  const firsts = days.filter((day) => isoDay(day).endsWith('-01'))
  const at = (day: number) => (day - start) * px
  const quarter = (day: number) => `Q${Math.floor(Number(isoDay(day).slice(5, 7)) / 3.01) + 1} ${isoDay(day).slice(0, 4)}`
  const named = (day: number, first: boolean) => {
    if (zoom === 'quarter') return quarter(day)
    // the first month of week zoom has its year, and so does a month of another year
    return month(day, { month: 'long', ...((zoom === 'week' && first) || isoDay(day).slice(0, 4) !== today.slice(0, 4) ? { year: 'numeric' } : {}) })
  }
  const starts = zoom === 'quarter' ? firsts.filter((day) => /-(01|04|07|10)-01$/.test(isoDay(day))) : firsts
  const after = starts.filter((day) => at(day) >= left)
  // the period the window opens inside is named at its left edge, when there is room before the next one
  const opening = Math.ceil(left / px + start)
  const top = (after[0] !== undefined && at(after[0]) < left + 130 ? after : [opening, ...after]).map((day, index) => ({ day, text: named(day, index === 0) }))
  const ticks = (zoom === 'quarter' ? firsts : mondays).map((day) => ({ day, text: zoom === 'quarter' ? month(day, { month: 'short' }) : String(Number(isoDay(day).slice(8))) })).filter((tick) => Math.abs(at(tick.day) + 12 - now) > 34 && at(tick.day) >= left && at(tick.day) + 6 + tick.text.length * 7 < left + view)
  const launchAt = launch ? x(launch) + px / 2 : undefined
  const launchOff = launchAt !== undefined && launchAt > left + view - 12
  // the launch label wins over a month name it would print on
  const narrow = view < 700
  const launchLabel = launch ? `Launch ${dayMonth(launch)}${launchOff ? (narrow ? ', later' : ', off chart') : ''}` : ''
  const launchText = launchOff ? left + view - 16 - launchLabel.length * 7 : (launchAt ?? Infinity) - 45
  const marks = groups.flatMap((group) => { const m = group.milestone; return m?.target_at && x(m.target_at) >= left - 8 && x(m.target_at) <= left + view ? [{ id: m.id, name: m.name, date: m.target_at }] : [] })

  const Grid = () => (
    <>
      {mondays.map((day) => <line key={day} x1={at(day)} x2={at(day)} y1={0} y2={H} className="stroke-border/55" />)}
      {launchAt === undefined ? null : <line x1={launchAt} x2={launchAt} y1={0} y2={H} strokeDasharray="2 2" className="stroke-foreground" />}
      <line x1={now} x2={now} y1={0} y2={H} className="stroke-primary" />
    </>
  )
  /** An arrow on a row that runs off the window. Pressing it brings the row in. */
  // a label needs 8 px a letter, and the grid lines keep clear of it
  const shownTop = top.filter((item) => (launchOff ? Math.max(at(item.day), left) + item.text.length * 8 + 16 < launchText : Math.max(at(item.day), left) < launchText - 75 || at(item.day) > launchText + 130) && Math.max(at(item.day), left) + 16 + item.text.length * 8 < left + view)
  const crossed = (day: number) => shownTop.some((item) => at(day) > Math.max(at(item.day), left) - 2 && at(day) < Math.max(at(item.day), left) + 12 + item.text.length * 8)
  const Off = ({ from, to }: { from: number; to: number }) => {
    // a chip, so the arrow stays clear of the bar under it
    const arrow = (x: number, glyph: string, days: number, label?: string) => (
      <g onClick={() => setMoved({ home, days: shift + days })} className="cursor-pointer">
        <rect x={x - 11} y={mid - 11} width={label ? 40 + label.length * 7 : 22} height={22} rx={5} className="fill-surface stroke-border" />
        <text x={x + (label ? 4 + label.length * 3.5 : 0)} y={mid + 5} textAnchor="middle" className="fill-foreground text-base">{label ? `${glyph} ${label}` : glyph}</text>
      </g>
    )
    return (
      <>
        {from < left ? arrow(left + 11, '\u2190', (from - left - view * 0.3) / px, to < left ? t('Earlier: {a} to {b}', { a: dayMonth(isoDay(start + from / px)), b: dayMonth(isoDay(start + to / px)) }) : undefined) : null}
        {to > left + view ? arrow(left + view - 11, '\u2192', (from - left - view * 0.3) / px) : null}
      </>
    )
  }
  const beside = (from: number, to: number, need: number, content: ReactNode, ground = 'bg-surface', before?: boolean, lean?: (room: number) => ReactNode) => {
    // nothing to name when the bar is outside the window
    if (to < left || from > left + view) return null
    // an arrow chip takes 22 px at its edge, so words start and end clear of it
    const room = side(from, to, need, left + (from < left ? 22 : 0), left + view - (to > left + view ? 22 : 0), before)
    // the name column has the title, so a short space keeps only the badges
    return <Label {...room} mid={mid} ground={ground}>{lean && room.to - room.from < need ? lean(room.to - room.from) : content}</Label>
  }

  /** The state of a milestone or feature in one word, for the row text. */
const stateWord = (done: number, total: number, blocked: boolean, late: boolean, started: boolean) => { const kind = planState(done, total, started, blocked, late); return kind === 'done' ? t('Done') : kind === 'at-risk' ? (blocked ? t('At risk') : t('Late')) : kind === 'started' ? t('Started') : t('Not started') }

/** The bar of a milestone or a feature: the done part black, the rest pale. */
  const Summary = ({ from, to, share, diamond, late }: { from: number; to: number; share: number; diamond?: boolean; late?: boolean }) => (
    <>
      {to > from ? <rect x={from} y={mid - 3} width={to - from} height={6} rx={3} className="fill-hover stroke-control-edge" /> : null}
      {to > from && share > 0 ? <rect x={from} y={mid - 3} width={(to - from) * share} height={6} rx={3} fill="url(#timeline-done)" /> : null}
      {late && now > to ? <Hatch from={to + 4} to={now} mid={mid} height={6} /> : null}
      {diamond ? <Diamond x={to} mid={mid} /> : null}
    </>
  )
  const span = (items: TaskRecord[], end?: string | null) => {
    const own = items.flatMap((task) => (task.due_at ? [(task.due_start_at ?? task.due_at).slice(0, 10)] : [])).sort()
    const last = end?.slice(0, 10) ?? items.flatMap((task) => (task.due_at ? [task.due_at.slice(0, 10)] : [])).sort().at(-1)
    return last ? { from: x(own[0] && own[0] < last ? own[0] : last) + (own[0] && own[0] < last ? 0 : px / 2), to: x(last) + px / 2 } : undefined
  }
  const chips = (feature: Feature) => {
    const own = new Set(feature.children.map((task) => task.id))
    const blocks = links.filter((link) => own.has(link.blocker) && !own.has(link.blocked)).length
    const waits = links.filter((link) => own.has(link.blocked) && !own.has(link.blocker)).length
    return [blocks ? t('Blocks {blocks}', { blocks }) : '', waits ? t('Waits on {waits}', { waits }) : ''].filter(Boolean)
  }

  const milestone = ({ group }: Row & { kind: 'milestone' }) => {
    const found = span([...group.features.flatMap((feature) => feature.children), ...group.tasks], group.milestone?.target_at)
    if (!found) return null
    const { from, to } = found
    const next = group.milestone ? proposed[group.milestone.name] : undefined
    const nextAt = next ? x(next) + px / 2 : undefined
    const count = `${group.done} of ${group.total}`
    const lateIn = [...group.features.flatMap((feature) => feature.children), ...group.tasks].some((task) => info(task).late)
    const word = stateWord(group.done, group.total, group.blocked > 0, lateIn, [...group.features.flatMap((feature) => feature.children), ...group.tasks].some((task) => info(task).status !== 'todo'))
    const text = `${word}, ${count}${group.milestone?.target_at ? t(', due {day}', { day: shortDay(group.milestone.target_at.slice(0, 10)) }) : ''}${next ? t('. Proposed {n1}', { n1: dayMonth(next) }) : ''}`
    const end = nextAt === undefined ? to : Math.max(to, nextAt)
    return (
      <>
        <Summary from={from} to={to} share={group.total ? group.done / group.total : 0} diamond={Boolean(group.milestone?.target_at)} />
        {nextAt === undefined ? null : <Diamond x={nextAt} mid={mid} hollow />}
        {beside(from, end + 8, text.length * 6.5, <span title={text} className="truncate text-muted-foreground">{text}</span>, 'bg-sunken')}
        <Off from={from} to={end} />
      </>
    )
  }
  const feature = ({ feature, open, group }: Row & { kind: 'feature' }) => {
    // a feature with no dates takes the span of its milestone, so every feature row has its bar
    const dated = span(feature.children.length ? feature.children : [feature.task])
    const whole = dated || !feature.children.length ? undefined : span([...group.features.flatMap((item) => item.children), ...group.tasks], group.milestone?.target_at)
    const found = dated ?? (whole ? { from: Math.min(now, whole.to - 12), to: whole.to } : undefined)
    if (!found) return null
    const { from, to } = found
    const late = feature.children.filter((task) => info(task).late).length
    const reason = feature.done ? undefined : feature.children.map((task) => (info(task).status === 'blocked' ? waitingFor(task.description) : undefined)).find(Boolean)
    // the roadmap draws an open feature's late tasks as rows, so it names them only when closed
    const flagged = late > 0 && (!roadmap || !open)
    const lastDue = feature.children.flatMap((task) => task.due_at ? [task.due_at.slice(0, 10)] : []).sort().at(-1)
    const word = stateWord(feature.done, feature.total, feature.children.some((task) => info(task).status === 'blocked'), late > 0, feature.children.some((task) => info(task).status !== 'todo'))
    const text = `${word}, ${feature.done} of ${feature.total}${flagged ? t(', {late} overdue', { late }) : ''}${lastDue ? t(', due {day}', { day: shortDay(lastDue) }) : ''}`
    const marks = open ? [] : chips(feature)
    const end = late ? Math.max(to, now) : to
    return (
      <>
        <Summary from={from} to={to} share={feature.total ? feature.done / feature.total : 0} diamond={to - from < 1} late={late > 0} />
        {reason && roadmap ? beside(from, end, reason.length * 6.5 + 20, <Waiting reason={reason} />) : beside(from - (to - from < 1 ? 8 : 0), end + (to - from < 1 ? 8 : 0), text.length * 6.5 + marks.length * 70, <><span className={cn('truncate', flagged ? 'font-medium text-destructive' : 'text-muted-foreground')}>{text}</span>{marks.map((mark) => <AiBadge key={mark}>{mark}</AiBadge>)}</>, 'bg-surface', roadmap && flagged && !marks.length)}
        <Off from={from} to={end} />
      </>
    )
  }
  const bar = (task: TaskRecord) => {
    const due = x(task.due_at!)
    const begins = task.due_start_at ? x(task.due_start_at) : undefined
    return { due, from: begins !== undefined && begins <= due ? begins : undefined }
  }
  const taskRow = ({ task }: Row & { kind: 'task' }) => {
    const { status, late, owner, ai } = info(task)
    const finished = status === 'done'
    const found = bar(task)
    const from = finished ? undefined : found.from
    const to = found.due + (from === undefined ? px / 2 : px)
    const Icon = ICONS[status]
    const reason = status === 'blocked' ? (roadmap ? waitingFor(task.description) ?? t('Blocked') : t('Blocked')) : undefined
    const badge = late ? <span className="font-medium text-destructive">{t('Overdue {n1}', { n1: plural(late, 'day') })}</span> : null
    // a short space shows the days only
    const brief = late ? <span className="font-medium text-destructive">{`${late}d`}</span> : null
    const who = <>{ai && !roadmap ? <AiBadge /> : null}<Owner name={owner} /></>
    // a late link leaves the blocker and enters its target from the right, so both names go left
    const back = links.some((link) => link.late && (link.blocked === task.id || link.blocker === task.id))
    // a narrow space cuts the badges before the name
    const title = <span title={task.title} className="min-w-16 truncate">{task.title}</span>
    if (from === undefined) {
      // a blocked diamond names what it waits on, and the name column has its title
      const text = reason
        ? <><BlockedIcon className="size-3 shrink-0 text-destructive" /><span className="text-muted-foreground">{dayMonth(task.due_at)}</span>{who}{badge}<span className="min-w-0 truncate font-medium text-destructive">{reason}</span></>
        : <>{title}<span className="text-muted-foreground">{dayMonth(task.due_at)}</span>{who}{badge}</>
      return (
        <>
          <Diamond x={to} mid={mid} />
          {beside(to - 8, to + 8, (reason ?? task.title).length * 6.5 + 80 + (badge ? 100 : 0), text, 'bg-surface', back, (room) => <>{title}{room > task.title.length * 6.5 + 60 ? brief : null}{reason ? <BlockedIcon className="size-3 text-destructive" /> : null}</>)}
          <Off from={to} to={to} />
        </>
      )
    }
    const wide = Math.max(12, to - from)
    // the roadmap names a bar inside only when the whole name fits
    // only the part on screen counts, less the arrow chip
    const seen = Math.min(from + wide, left + view) - Math.max(from, left) - (from < left ? 22 : 0)
    const inside = (roadmap && status === 'blocked') || seen >= task.title.length * 6.5 + 70
    const end = late ? Math.max(from + wide, now) : from + wide
    const red = status === 'blocked' || Boolean(late)
    const after = <>{badge}{reason ? <Waiting reason={reason} /> : null}</>
    return (
      <>
        <rect x={from} y={mid - 12} width={wide} height={24} rx={6} strokeWidth={picked.includes(task.id) ? 2 : 1} className={cn(red ? 'fill-danger-tint' : 'fill-hover', picked.includes(task.id) ? 'stroke-foreground' : red ? 'stroke-destructive' : 'stroke-control-edge')} />
        {late && now > from + wide ? <Hatch from={from + wide + 4} to={now} mid={mid} height={24} /> : null}
        {inside ? (
          <>
            {/* the words stay inside the part of the bar that is on screen */}
            <Label from={Math.max(from, left + (from < left ? 22 : 0)) + 8} to={Math.min(from + wide, left + view) - 8} mid={mid}><Icon className={cn('size-3 shrink-0', status === 'blocked' && 'text-destructive')} />{title}{who}</Label>
            {reason || badge ? beside(from, end, (reason?.length ?? 0) * 6.5 + 110, after, 'bg-surface', back, () => <>{brief}{reason ? <BlockedIcon className="size-3 text-destructive" /> : null}</>) : null}
          </>
        ) : beside(from, left + view - end - 10 < task.title.length * 7 + 40 ? from + wide : end, task.title.length * 7 + 40 + (badge ? 140 : 0) + (reason?.length ?? 0) * 6.5, <>{title}{who}{after}</>, 'bg-surface', back, (room) => <>{title}{room > task.title.length * 6.5 + 60 ? brief : null}{reason ? <BlockedIcon className="size-3 text-destructive" /> : null}</>)}
        <Off from={from} to={end} />
      </>
    )
  }

  // arrows between 2 bars that are both on screen
  const place = new Map(rows.flatMap((row, index) => (row.kind === 'task' ? [[row.task.id, { ...bar(row.task), y: index * H + H / 2 }] as const] : [])))
  const arrows = links.flatMap(({ blocker, blocked, late }): { key: string; late: boolean; line: string; head: string }[] => {
    const [a, b] = [place.get(blocker), place.get(blocked)]
    if (!a || !b) return []
    const startOf = b.from ?? b.due
    // a blocker that ends late comes back to the right end of the task it blocks
    if (late) {
      const [out, into] = [a.due + px, b.due + px]
      return [{ key: `${blocker} ${blocked}`, late, line: `M${out} ${a.y}H${Math.max(out, into) + 8}V${b.y}H${into}`, head: `M${into} ${b.y}l7 -4v8z` }]
    }
    const down = b.y > a.y ? 1 : -1
    return [{ key: `${blocker} ${blocked}`, late, line: `M${(a.from ?? a.due) + 8} ${a.y + down * 12}V${b.y - down * 16}H${startOf + 8}V${b.y - down * 12}`, head: `M${startOf + 8} ${b.y - down * 12}l-4 ${-down * 7}h8z` }]
  })

  const chevron = (id: string, open: boolean, title: string) => (
    <button type="button" aria-label={`${open ? t('Close') : t('Open')} ${title}`} aria-expanded={open} onClick={() => setToggled((old) => ({ ...old, [id]: !open }))} className={cn('h-control w-5 shrink-0 rounded-md touch:w-11', focusRing)}>
      {open ? <ChevronDownIcon /> : <ChevronRightIcon />}
    </button>
  )
  const cell = cn(NAME, tall && 'h-11')
  const nameCell = (row: Row) => {
    if (row.kind === 'milestone') {
      const title = row.group.milestone?.name ?? t('No milestone')
      const milestoneId = row.group.milestone?.id
      return <div className={cn(cell, 'bg-sunken pl-2 font-semibold')}>{chevron(row.id, row.open, title)}{onOpenMilestone && milestoneId ? <button type="button" data-milestone-row={milestoneId} className={cn('truncate rounded-sm text-left touch:min-h-11', focusRing)} onClick={() => onOpenMilestone(milestoneId)}>{title}</button> : <span className="truncate">{title}</span>}</div>
    }
    if (row.kind === 'feature') {
      return (
        <div className={cn(cell, 'bg-surface pl-6 font-medium')}>
          {chevron(row.id, row.open, row.feature.task.title)}
          <button type="button" className={cn('truncate rounded-sm text-left touch:min-h-11', focusRing)} onClick={() => onOpen(row.feature.task)}>{row.feature.task.title}</button>
        </div>
      )
    }
    if (row.kind === 'fold') {
      const finished = row.hidden.filter((task) => info(task).status === 'done').length
      const open = row.hidden.length - finished
      const words = open ? `${open} to do${finished ? t(' and {n1}', { n1: plural(finished, 'done task') }) : ''}` : plural(finished, 'done task')
      return <div className={cn(cell, 'bg-surface pl-15 text-muted-foreground')}>{words}</div>
    }
    const { status, late } = info(row.task)
    const Icon = ICONS[status]
    const press = () => (ticked ? onTick?.(row.task.id) : (onPick ?? onOpen)(row.task))
    const look = cn(cell, row.depth === 2 ? 'pl-10' : 'pl-6', 'text-left touch:min-h-11', focusRing, selected === row.task.id || ticked?.has(row.task.id) ? 'bg-selected shadow-bar' : 'bg-surface hover:bg-hover')
    const title = <span className="truncate">{row.task.title}</span>
    if (ticked) {
      return <label className={look}><Checkbox aria-label={t('Select {title}', { title: row.task.title })} checked={ticked.has(row.task.id)} onCheckedChange={press} />{title}</label>
    }
    return (
      <button type="button" onClick={press} className={look}>
        <Icon className={cn((late || status === 'blocked') && 'text-destructive')} />{title}
      </button>
    )
  }

  return (
    <div className="flex flex-col text-sm">
      <div ref={box} onScroll={(event) => setLeft(event.currentTarget.scrollLeft)} className="@container overflow-x-auto">
        {/* the chart is at least as wide as its dates, and narrow windows scroll it */}
        <div className="relative w-max">
          <div className="flex h-18 bg-sunken text-xs">
            <div ref={names} className={cn(NAME, 'h-18 max-xl:h-18 items-end bg-sunken px-2 pb-2 text-muted-foreground')}>{roadmap ? t('Milestone, feature, task') : t('Task')}</div>
            <svg width={width} height={72} aria-hidden="true" className="shrink-0">
            {/* the milestone row: a diamond at each milestone date with its name */}
            {/* a name that would run into the next diamond is cut to fit, or left out */}
          {!roadmap && [...marks].sort((a, b) => a.date.localeCompare(b.date)).map((mark, index, list) => {
            const at = x(mark.date)
            const next = list[index + 1]
            const fit = Math.floor(((next ? x(next.date) - 8 : left + view - 4) - at - 12) / 6.5)
            const name = mark.name
            const shown = name.length <= fit ? name : fit >= 4 ? `${name.slice(0, fit - 1)}\u2026` : ''
            return <g key={mark.id}><title>{name}</title><Diamond x={at} mid={10} />{shown ? <text x={at + 12} y={14} className="fill-foreground text-xs font-medium">{shown}</text> : null}</g>
          })}
            <g transform="translate(0 20)">
              {shownTop.map((item) => <text key={item.day} x={Math.max(at(item.day), left) + 8} y={18} className="fill-foreground font-semibold">{item.text}</text>)}
              {firsts.filter((day) => !crossed(day)).map((day) => <line key={day} x1={at(day)} x2={at(day)} y1={0} y2={28} className="stroke-border" />)}
              {ticks.map((tick) => <text key={tick.day} x={at(tick.day) + 6} y={43} className="fill-muted-foreground">{tick.text}</text>)}
              {launch ? <text x={launchOff ? left + view - 8 : launchAt!} y={18} textAnchor={launchOff ? 'end' : 'middle'} className="fill-foreground font-semibold">{`Launch ${dayMonth(launch)}${launchOff ? (narrow ? ', later' : ', off chart') : ''}`}</text> : null}
              <rect x={pill - 24} y={29} width={48} height={20} rx={10} className="fill-primary" />
              <text x={pill} y={43} textAnchor="middle" className="fill-primary-foreground font-semibold">{dayMonth(today)}</text>
            </g>
            </svg>
          </div>
          <div className="relative">
            {rows.map((row) => (
              <div key={row.id} className={cn('flex h-8 border-b', row.kind === 'task' ? 'border-border/50' : 'border-border', tall && 'h-11', row.kind === 'milestone' && 'bg-sunken')}>
                {nameCell(row)}
                {/* above the link lines, so bars and words hide them */}
                <svg width={width} height={H} aria-hidden="true" className="relative z-1 shrink-0 overflow-hidden">
                  <Grid />
                  {row.kind === 'milestone' ? milestone(row) : row.kind === 'feature' ? feature(row) : row.kind === 'task' ? taskRow(row) : null}
                </svg>
              </div>
            ))}
            {/* clipped to the track, so no line runs through the names */}
            <div className="pointer-events-none absolute top-0 left-48 z-0 sm:left-64 @4xl:left-80">
              <svg width={width} height={rows.length * H} aria-hidden="true" className="block overflow-hidden">
                <defs>
                  <pattern id="timeline-late" width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width={3} height={7} className="fill-destructive opacity-30" />
                  </pattern>
            <pattern id="timeline-done" width={5} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width={3} height={7} className="fill-foreground" />
            </pattern>
                </defs>
                {arrows.map((arrow) => (
                  <g key={arrow.key} data-link={arrow.key} className={arrow.late ? 'stroke-destructive text-destructive' : 'stroke-muted-foreground text-muted-foreground'}>
                    <path d={arrow.line} fill="none" />
                    <path d={arrow.head} fill="currentColor" />
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>
      </div>
      {undated.length ? (
        <details>
          <summary className={cn('flex h-8 touch:h-11 cursor-pointer items-center px-6 text-muted-foreground', focusRing)}>{t('No dates ({length})', { length: undated.length })}</summary>
          {undated.map((task) => <button key={task.id} type="button" className="block h-8 touch:h-11 w-full border-b border-border px-6 text-left hover:bg-hover" onClick={() => onOpen(task)}>{task.title}</button>)}
        </details>
      ) : null}
    </div>
  )
}
