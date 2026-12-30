import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { cn } from 'cn'
import { ActionSheet } from '@/components/ui/ActionSheet'
import { Button } from '@/components/ui/button'
import { ChoiceRow } from '@/components/ui/ChoiceRow'
import { Grow } from '@/components/ui/Grow'
import { PRESS } from '@/components/ui/press'
import { useLinger } from '@/components/ui/useExitTransition'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Kbd } from '@/components/ui/kbd'
import { InlineEditableTitle } from '@/components/ui/InlineEditableTitle'
import { PanelShell } from '@/components/ui/PanelShell'
import { PropertyRow } from '@/components/ui/PropertyRow'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { useIsPhone } from '@/features/chat/pages/useChatViewport'
import { useProjectsMilestones } from '@/features/tasks/api/milestones'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t } from '@/features/circleai/i18n'
import { CheckIcon, ChevronRightIcon, MoreIcon, PlusIcon, TrashIcon } from '../shell/icons'
import { RichField } from '../components/RichField'
import { RichText } from '../components/RichText'
import { PANEL_HEADING } from '../components/SectionTitle'
import { StatusBadge } from '../components/labels'
import { DateField } from '../work/ItemPage'
import { usePlanning, useSave, type CheckIn, type KeyResult, type Objectives } from './api'
import { CONFIDENCE } from './confidence'
import { keyResultStatus, todayIso } from './keyResultStatus'
import { BADGE, HOWS, TAG, UNITS } from './resultConstants'
import { ProgressHeader } from './KeyResultProgress'
import { expectedPercent } from './pace'
import { toast } from 'sonner'
import { writeClipboard } from '@/lib/clipboard'
import { parseNumber, plain, typed } from './parseNumber'
import { popupOpen } from './popups'
import { amount, day, periodName } from './words'

type Draft = { name: string; unit: string; how: string; tag: string; project_id: string; milestone_id: string; due: string; start: string; target: string; owner_id: string }
type Confidence = NonNullable<CheckIn['confidence']>

const CONFIDENCES: { id: Confidence; dot: string }[] = [
  { id: 'on_track', dot: 'bg-ok' },
  { id: 'at_risk', dot: 'bg-warn' },
  { id: 'off_track', dot: 'bg-danger' },
]
const COUNTED = ['project', 'milestone', 'on_time', 'bugs']
const SHOWN = 3
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.matches('input,textarea,select,[contenteditable]') || Boolean(target.closest('[contenteditable]')))
const sign = (n: number) => `${n > 0 ? '+' : ''}${Math.round(n * 100) / 100}`

function Section({ title, count, action, children }: { title: string; count?: number; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex min-h-control items-center gap-2">
        <h3 className={cn('flex items-center gap-2', PANEL_HEADING)}>
          {title}
          {count ? <span className="font-normal text-muted-foreground">{count}</span> : null}
        </h3>
        <span className="ml-auto">{action}</span>
      </div>
      {children}
    </section>
  )
}

function Empty({ title, sentence, action }: { title: string; sentence: string; action?: React.ReactNode }) {
  return (
    <div className="animate-appear flex flex-col items-start gap-2 rounded-xl border border-dashed border-control-edge p-4">
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-sm text-muted-foreground">{sentence}</p>
      {action}
    </div>
  )
}

/** A typed property: plain text at rest, an input on click. A bad number stays in the editor with its reason. */
function FieldRow({ label, value, show, readOnly, numeric, onSave, reason }: { label: string; value: string; show: React.ReactNode; readOnly?: boolean; numeric?: boolean; onSave: (next: string) => void; reason?: string }) {
  const [text, setText] = useState(value)
  const [bad, setBad] = useState(false)
  useEffect(() => setText(value), [value])
  const invalid = (next: string) => Boolean(numeric && next.trim() && parseNumber(next) === null)
  const guard = (event: { stopPropagation: () => void }, next: string) => {
    if (!invalid(next)) return false
    event.stopPropagation()
    setBad(true)
    return true
  }
  return (
    <>
      <PropertyRow
        label={label}
        readOnly={readOnly}
        onSave={() => {
          setBad(false)
          if (text === value) return false // nothing changed, so no Saved chip
          onSave(text)
        }}
        onCancel={() => {
          setBad(false)
          setText(value)
        }}
        renderEditor={() => (
          <input
            autoFocus
            aria-label={label}
            aria-invalid={bad || undefined}
            inputMode={numeric ? 'decimal' : undefined}
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setBad(false)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') guard(event, text)
            }}
            onBlur={(event) => {
              guard(event, text)
            }}
            className={cn('h-control w-full rounded-md border bg-transparent px-2 text-sm outline-none focus-visible:shadow-focus', bad ? 'border-danger bg-danger-tint' : 'border-border')}
          />
        )}
      >
        {show}
      </PropertyRow>
      {bad ? (
        <p role="alert" className="pl-28 text-xs text-destructive">
          {reason ?? t('Enter a number.')}
        </p>
      ) : null}
    </>
  )
}

/** The panel's own loading shape: header, ring card and seven property rows. */
export function PanelSkeleton() {
  return (
    <div aria-hidden className="flex h-full flex-col animate-skeleton-in">
      <div className="flex h-header shrink-0 items-center border-b border-border px-4">
        <span className="h-4 w-40 rounded-md bg-hover" />
      </div>
      <div className="flex flex-col gap-5 p-5">
        <div className="flex items-center gap-4 rounded-xl bg-sunken p-4">
          <span className="size-16 shrink-0 rounded-full bg-hover" />
          <span className="h-7 w-24 rounded-md bg-hover" />
        </div>
        {[0, 1, 2, 3, 4, 5, 6].map((row) => (
          <span key={row} className="h-8 rounded-md bg-hover" />
        ))}
      </div>
    </div>
  )
}

/** The check-in note: the docs editor, sent with the form as `note`. */
function NoteField({ round, onText }: { round: number; onText: (text: string, json: string) => void }) {
  const field = useRef<HTMLDivElement>(null)
  return (
    <div ref={field} className="flex min-w-0 flex-col gap-1 text-sm">
      <RichField
        key={round}
        id="check-in-note"
        value=""
        label={t('Note, optional')}
        placeholder="note"
        onChange={(text, blocks) => onText(text, blocks && blocks.length ? JSON.stringify(blocks) : '')}
        onSubmit={() => field.current?.closest('form')?.requestSubmit()}
      />
    </div>
  )
}

/** The pill collapses to one line; open it is value, how sure, note and an action bar. Ctrl+Enter adds. */
function Composer({ result, expected, open, setOpen, onCheckIn, onAdded }: { result: KeyResult; expected: number | null; open: boolean; setOpen: (next: boolean) => void; onCheckIn: (value: string, note: string | undefined, confidence: string | undefined, noteJson: string | undefined) => Promise<unknown> | void; onAdded: () => void }) {
  const [value, setValue] = useState('')
  const [note, setNote] = useState({ text: '', json: '' })
  const [confidence, setConfidence] = useState('')
  const [round, setRound] = useState(0)
  const [adding, setAdding] = useState(false)
  const [ticked, setTicked] = useState(false)
  const pill = useRef<HTMLButtonElement>(null)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])
  useEffect(() => {
    if (!ticked) return
    const id = window.setTimeout(() => setTicked(false), 1200)
    return () => window.clearTimeout(id)
  }, [ticked])

  const bad = value.trim() !== '' && parseNumber(value) === null
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (adding || !value.trim() || bad) return
    setAdding(true)
    // the form keeps what was typed until the save is accepted
    void Promise.resolve(onCheckIn(value, note.text, confidence || undefined, note.json || undefined))
      .then(() => {
        setValue('')
        setNote({ text: '', json: '' })
        setConfidence('')
        setRound((n) => n + 1)
        setTicked(true)
        setOpen(false)
        onAdded()
        window.setTimeout(() => pill.current?.focus(), 0)
      })
      .catch(() => {})
      .finally(() => setAdding(false))
  }
  const hint = [result.actual === null ? '' : t('Last value {value}.', { value: amount(result.actual, result.unit) }), expected === null ? '' : t('Expected {percent}% today.', { percent: expected })].filter(Boolean).join(' ')

  if (!open) {
    return (
      <button
        ref={pill}
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-control w-full items-center gap-2 rounded-xl bg-sunken px-3 text-left text-sm text-muted-foreground transition-colors duration-base ease-out hover:bg-hover focus-visible:shadow-focus focus-visible:outline-none motion-reduce:transition-none"
      >
        {ticked ? <CheckIcon className="animate-tick text-ok" /> : <PlusIcon />}
        <span className="flex-1">{t('Add a check-in')}</span>
        <span className="touch:hidden"><Kbd>C</Kbd></span>
      </button>
    )
  }
  return (
    <Grow><form
      id="check-in-form"
      onSubmit={submit}
      onKeyDown={(event: ReactKeyEvent<HTMLFormElement>) => {
        if (event.key === 'Escape') {
          event.stopPropagation()
          setOpen(false)
          window.setTimeout(() => pill.current?.focus(), 0)
        } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
          event.preventDefault()
          event.currentTarget.requestSubmit()
        }
      }}
      className="animate-appear flex flex-col gap-3 rounded-xl border border-border bg-surface p-3 ring-2 ring-primary"
    >
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-xs font-semibold text-muted-foreground">{t('New value')}</span>
        <input ref={input} name="value" value={value} onChange={(event) => setValue(event.target.value)} inputMode="decimal" placeholder={t('Type a number')} className="h-control w-full rounded-md border border-input bg-background px-2 outline-none focus-visible:shadow-focus" />
      </label>
      {bad ? <p role="alert" className="-mt-2 text-xs text-destructive">{t('Enter a number.')}</p> : hint ? <p className="-mt-2 text-xs text-muted-foreground">{hint}</p> : null}
      <SegmentedControl
        label={t('How sure are you?')}
        value={confidence}
        onValueChange={setConfidence}
        options={CONFIDENCES.map(({ id, dot }) => ({ value: id, label: CONFIDENCE[id], dot }))}
      />
      <NoteField round={round} onText={(text, json) => setNote({ text, json })} />
      <div className="flex items-center gap-2">
        <span className="mr-auto text-xs text-muted-foreground">{value.trim() ? t('Ctrl+Enter to add') : t('Type a number')}</span>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          {t('Cancel')}
        </Button>
        <Button type="submit" disabled={adding || !value.trim() || bad}>
          {adding ? t('Saving') : t('Add check-in')}
        </Button>
      </div>
    </form></Grow>
  )
}

const CHIP = 'inline-flex h-5 items-center rounded-md bg-sunken px-1.5 text-xs'

/** One line: value, change, confidence dot, the note cut short (full text in the tooltip, opens on click) and the date at the right. */
function Entry({ entry, unit, who, change, fresh }: { entry: CheckIn; unit: string; who: string; change: number | null; fresh: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <li className={cn('flex flex-col', fresh && 'animate-appear')}>
      <div className="flex min-h-8 items-center gap-2 text-sm touch:min-h-11">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sunken text-muted-foreground">
          <CheckIcon className="size-3.5" />
        </span>
        <p className="shrink-0 whitespace-nowrap">
          {who}: {entry.text ?? amount(entry.value, unit)}
        </p>
        {change === null ? null : <span className={CHIP}>{sign(change)}</span>}
        {entry.confidence ? (
          <span
            title={CONFIDENCE[entry.confidence]}
            className={cn('size-2 shrink-0 rounded-full', CONFIDENCES.find(({ id }) => id === entry.confidence)?.dot)}
          >
            <span className="sr-only">{CONFIDENCE[entry.confidence]}</span>
          </span>
        ) : null}
        {entry.note ? (
          <button
            type="button"
            title={entry.note}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="min-w-0 flex-1 truncate text-left text-xs text-muted-foreground hover:text-foreground"
          >
            {entry.note}
          </button>
        ) : (
          <span className="flex-1" />
        )}
        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{day(entry.at)}</span>
      </div>
      {open && entry.note ? (
        <div className="mb-2 ml-8 border-l-2 border-border pl-3 text-sm">
          <RichText blocks={entry.note_json} text={entry.note} />
        </div>
      ) : null}
    </li>
  )
}

/** Newest first, three shown; each row says who, when, the change, how sure and the note. */
function Timeline({ result, history, freshFirst }: { result: KeyResult; history: CheckIn[]; freshFirst: boolean }) {
  const [all, setAll] = useState(false)
  const rows = all ? history : history.slice(0, SHOWN)
  return (
    <>
      <ol className="flex flex-col">
        {rows.map((entry, i) => {
          const before = history[i + 1]
          const change = before ? entry.value - before.value : null
          const who = entry.by_id && entry.by_id !== result.owner.id ? t('entered by {by} for {owner}', { by: entry.by_name, owner: result.owner.name ?? '' }) : entry.by_name
          return (
            <Entry key={entry.id} entry={entry} unit={result.unit} who={who} change={change} fresh={i === 0 && freshFirst} />
          )
        })}
      </ol>
      {history.length > SHOWN && !all ? (
        <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => setAll(true)}>
          {t('Show all {count}', { count: history.length })}
        </Button>
      ) : null}
    </>
  )
}

function WorkList({ result, canEdit }: { result: KeyResult; canEdit: boolean }) {
  const moves = result.moves ?? []
  const kind = { project: t('Project'), milestone: t('Milestone'), feature: t('Feature') }
  const link = canEdit ? (
    <Button variant="ghost" size="sm" render={<Link to="/projects" />} nativeButton={false}>
      <PlusIcon />
      {t('Link')}
    </Button>
  ) : null
  return (
    <Section title={t('Work that moves this')} count={moves.length} action={moves.length ? link : null}>
      {moves.length ? (
        <ul className="flex flex-col">
          {moves.map((move) => (
            <li key={`${move.kind}${move.ref_id}`}>
              <Link
                to={move.kind === 'project' ? `/projects/${move.project_id}/work` : `/projects/${move.project_id}/work?${move.kind === 'milestone' ? 'milestone' : 'task'}=${move.ref_id}`}
                className="flex h-10 items-center gap-3 rounded-md px-2 text-sm transition-colors duration-base ease-out hover:bg-hover touch:h-12 motion-reduce:transition-none"
              >
                <span className="w-20 shrink-0 text-xs text-muted-foreground">{kind[move.kind]}</span>
                <span className="min-w-0 flex-1 truncate">{move.name}</span>
                <span aria-hidden className="h-1 w-12 shrink-0 overflow-hidden rounded-full bg-hover">
                  <span className="block h-full bg-primary" style={{ width: `${move.total ? Math.round((move.done * 100) / move.total) : 0}%` }} />
                </span>
                <span className="w-10 shrink-0 text-right text-xs tabular-nums text-muted-foreground">{t('{done}/{total}', { done: move.done, total: move.total })}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty title={t('Nothing linked yet')} sentence={t('Link a project, milestone or feature and its tasks move this result.')} action={link} />
      )}
    </Section>
  )
}

export function ResultPanel({
  result,
  data,
  onClose,
  onCheckIn,
  onDelete,
  fresh,
}: {
  fresh?: boolean
  result: KeyResult
  data: Objectives
  onClose: () => void
  onCheckIn: (result: KeyResult, value: string, note?: string, confidence?: string, noteJson?: string) => Promise<unknown> | void
  onDelete: () => void
}) {
  const { workspace } = useWorkspace()
  const phone = useIsPhone()
  const save = useSave(workspace.id)
  // the page carries the last two check-ins, the whole list is read when the panel opens
  const fullHistory = usePlanning<{ history: CheckIn[] }>(workspace.id, `key-results/${result.id}/history`)
  const history = fullHistory.data?.history ?? result.history
  const expected = expectedPercent(result)
  const canEdit = data.can_edit
  const focus = useSearchParams()[0].get('focus') ?? (fresh ? 'name' : null)
  const [composing, setComposing] = useState(focus === 'value')
  const [added, setAdded] = useState(false)
  const [saved, setSaved] = useState(false)
  const chip = useLinger(saved)
  const [sheet, setSheet] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const objective = data.objectives.find((item) => item.key_results.some((row) => row.id === result.id))

  const initial: Draft = {
    name: result.name,
    unit: result.unit as string,
    how: result.how as string,
    tag: result.tag ?? '',
    project_id: result.project_id ?? '',
    milestone_id: result.milestone_id ?? '',
    due: result.due ?? '',
    start: typed(result.start),
    target: result.target === null ? '' : typed(result.target),
    owner_id: result.owner.id,
  }
  const [draft, setDraft] = useState(initial)
  const draftRef = useRef(draft)
  const sent = useRef(JSON.stringify(draft))
  const milestones = useProjectsMilestones(workspace.id, draft.how === 'milestone' && draft.project_id ? [draft.project_id] : [])

  // C75: an edit is saved the moment it is committed: no Save button
  const apply = (change: Partial<Draft>) => {
    const before = draftRef.current
    const next = { ...before, ...change }
    draftRef.current = next
    setDraft(next)
    const keys = Object.keys(change) as (keyof Draft)[]
    if (keys.every((key) => before[key] === next[key])) return
    if (!next.name.trim() || [next.start, next.target].some((n) => n.trim() && parseNumber(n) === null)) return
    const full = { ...next, tag: next.tag || null, project_id: next.project_id || null, due: next.due || null, milestone_id: next.milestone_id || null, start: plain(next.start), target: next.target ? plain(next.target) : null }
    // only the fields that changed go out, so two people editing different fields do not overwrite each other
    const body = Object.fromEntries(keys.map((key) => [key, full[key]]))
    const text = JSON.stringify(body)
    if (text === sent.current) return
    sent.current = text
    save.mutate({ path: `key-results/${result.id}`, method: 'PATCH', body }, {
      onSuccess: () => setSaved(true),
      onError: () => {
        // a failed edit goes back to the stored value and can be sent again
        sent.current = ''
        draftRef.current = { ...draftRef.current, ...Object.fromEntries(keys.map((key) => [key, before[key]])) }
        setDraft(draftRef.current)
      },
    })
  }

  useEffect(() => {
    if (focus !== 'due' && focus !== 'name') return
    const field = document.querySelector<HTMLElement>(focus === 'due' ? '[data-focus="due"] button' : 'input[aria-label="Name"]')
    field?.focus()
    if (fresh && field instanceof HTMLInputElement) field.select()
    field?.scrollIntoView?.({ block: 'center' })
  }, [focus, result.id])
  useEffect(() => {
    if (!saved) return
    const id = window.setTimeout(() => setSaved(false), 2000)
    return () => window.clearTimeout(id)
  }, [saved])
  // C opens the composer from anywhere in the panel
  useEffect(() => {
    if (!result.can_type) return
    const open = (event: KeyboardEvent) => {
      if (event.key?.toLowerCase() !== 'c' || event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented || isTyping(event.target) || popupOpen()) return
      event.preventDefault()
      event.stopPropagation() // the global C (New task) must not also run
      setComposing(true)
    }
    // window capture runs before the shortcut engine's document listener
    window.addEventListener('keydown', open, true)
    return () => window.removeEventListener('keydown', open, true)
  }, [result.can_type])

  const [kind, label] = BADGE[keyResultStatus(result, todayIso())] ?? ['declined', '']
  const trend = history.slice(0, 5).map((entry) => entry.value).reverse()
  const counted = COUNTED.includes(draft.how)
  const isEmpty = history.length === 0
  const copy = () => void writeClipboard(`${window.location.origin}/objectives?period=${data.period}&result=${result.id}`).then(() => toast.success(t('Link copied')), () => toast.error(t('Could not copy to the clipboard.')))

  const desktopMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className={PRESS} aria-label={t('More')} />}>
        <MoreIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={copy}>{t('Copy link')}</DropdownMenuItem>
        {canEdit ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={onDelete}>
              <TrashIcon />
              {t('Delete key result')}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
  const sheetMenu = (
    <>
      <Button variant="ghost" size="icon" className={cn(PRESS, 'size-11')} aria-label={t('More')} onClick={() => setSheet(true)}>
        <MoreIcon />
      </Button>
      <ActionSheet
        open={sheet}
        onOpenChange={setSheet}
        title={t('More')}
        actions={[
          { label: t('Copy link'), onClick: copy },
          ...(canEdit ? [{ label: t('Delete key result'), onClick: onDelete, danger: true }] : []),
        ]}
      />
    </>
  )
  const menu = phone ? sheetMenu : desktopMenu

  return (
    <PanelShell
      label={t('Key result')}
      crumb={
        <span className="flex min-w-0 items-center gap-1.5">
          {phone ? null : <><span className="shrink-0">{t('Objectives')}</span>
          <ChevronRightIcon className="size-3 shrink-0 text-muted-foreground" aria-hidden /></>}
          {objective ? (
            <>
              {/* replace, so Back does not step through the panels one by one */}
              <Link replace to={`/objectives?period=${data.period}&objective=${objective.id}`} className="min-w-0 truncate hover:underline">
                {objective.name}
              </Link>
              <ChevronRightIcon className="size-3 shrink-0 text-muted-foreground" aria-hidden />
            </>
          ) : null}
          <b className="shrink-0 font-medium text-foreground">{t('Key result')}</b>
        </span>
      }
      phone={phone}
      className={expanded ? 'w-full xl:w-2/3' : 'w-full'}
      onClose={onClose}
      onExpand={() => setExpanded(!expanded)}
      menu={menu}
      primary={
        chip ? (
          <span role="status" className={cn(saved ? 'animate-tick' : 'opacity-0 transition-opacity duration-(--dur-fast) motion-reduce:transition-none', 'inline-flex h-5 items-center gap-1 rounded-md bg-ok-tint px-1.5 text-xs text-ok')}>
            <CheckIcon />
            <span className="sr-only">{t('Saved')}</span>
          </span>
        ) : null
      }
      footer={
        result.can_type ? (
          <Composer
            result={result}
            expected={expected}
            open={composing}
            setOpen={setComposing}
            onCheckIn={(value, note, confidence, noteJson) => onCheckIn(result, value, note, confidence, noteJson)}
            onAdded={() => {
              setAdded(true)
              setSaved(true)
            }}
          />
        ) : null
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          {canEdit ? (
            <div>
              <div className="group relative min-h-control">
              <h2 aria-hidden className="line-clamp-2 break-words rounded-md px-1 text-panel font-semibold group-hover:bg-hover group-focus-within:hidden" title={draft.name}>{draft.name}</h2>
              <InlineEditableTitle
                className="absolute inset-0 h-full opacity-0 group-focus-within:static group-focus-within:h-auto group-focus-within:opacity-100"
                label={t('Name')}
                value={draft.name}
                onSave={(name) => apply({ name })}
              />
            </div>
            </div>
          ) : <h2 className="line-clamp-2 break-words text-panel font-semibold" title={result.name}>{result.name}</h2>}
          <p data-meta className="flex flex-wrap items-center gap-2 text-sm">
            {result.state ? <StatusBadge kind={kind}>{label}</StatusBadge> : null}
            <span className={CHIP}>{result.owner.name}</span>
<span className={CHIP}>{periodName(data.period)}</span>
            {result.tag ? <span className={CHIP}>{TAG[result.tag]}</span> : null}
            {result.due ? <span className={CHIP}>{day(result.due, true)}</span> : null}
{result.reason ? <span className="text-muted-foreground">{result.reason}</span> : null}
          </p>
          {canEdit ? null : <p className="text-sm text-muted-foreground">{t('Read only. {owner} owns this.', { owner: result.owner.name ?? '' })}</p>}
        </div>

        <ProgressHeader result={result} expected={expected} trend={trend} />

        <Section title={t('Details')}>
          <div className="flex flex-col">
            {canEdit ? (
              <ChoiceRow label={t('Owner')} value={draft.owner_id} onChange={(owner_id) => apply({ owner_id })} readOnly={false} options={data.members.map((member): [string, string] => [member.id, member.name ?? ''])} />
            ) : (
              <div className="flex min-h-row items-center gap-2">
                <span className="w-24 shrink-0 text-sm text-muted-foreground">{t('Owner')}</span>
                <span className="flex items-center gap-2 px-2 text-sm">
                  {result.owner.name}
                </span>
              </div>
            )}
            <div data-focus="due">
              {canEdit ? (
<DateField label={t('Due date')} value={draft.due} onPick={(due) => apply({ due })} disabled={!canEdit} inline dense />
) : (
<PropertyRow label={t('Due date')} readOnly renderEditor={() => null}>
{result.due ? day(result.due) : t('None')}
</PropertyRow>
)}
            </div>
            <ChoiceRow label={t('Tag')} value={draft.tag} onChange={(tag) => apply({ tag })} readOnly={!canEdit} options={[['', t('None')], ['committed', TAG.committed], ['stretch', TAG.stretch]]} />
            {counted ? null : (
              <FieldRow label={t('Target')} numeric readOnly={!canEdit} value={draft.target} onSave={(target) => apply({ target })} reason={t('Enter a number. The target stays {target} until you do.', { target: amount(Number(result.target ?? 0), result.unit) })} show={draft.target ? amount(parseNumber(draft.target) ?? 0, draft.unit) : t('Not set')} />
            )}
            {draft.target !== '' && (parseNumber(draft.start) ?? 0) > (parseNumber(draft.target) ?? 0) ? <p className="pl-28 text-xs text-muted-foreground">{t('Lower is better')}</p> : null}
            <FieldRow label={t('Start')} numeric readOnly={!canEdit} value={draft.start} onSave={(start) => apply({ start })} show={amount(parseNumber(draft.start) ?? 0, draft.unit)} />
            <ChoiceRow label={t('Unit')} value={draft.unit} onChange={(unit) => apply({ unit })} readOnly={!canEdit} options={UNITS} />
            <ChoiceRow
              label={t('How it is set')}
              value={draft.how}
              onChange={(how) => apply({ how })}
              readOnly={!canEdit}
              options={data.period.includes('-Q') ? HOWS.filter(([id]) => id !== 'sum') : HOWS}
            />
            {counted ? (
              <ChoiceRow label={t('Project')} value={draft.project_id} onChange={(project_id) => apply({ project_id })} readOnly={!canEdit} options={[['', t('Pick the project')], ...data.projects.map((project): [string, string] => [project.id, project.name])]} />
            ) : null}
            {draft.how === 'milestone' && draft.project_id ? (
              <ChoiceRow label={t('Milestone')} value={draft.milestone_id} onChange={(milestone_id) => apply({ milestone_id })} readOnly={!canEdit} options={[['', t('Pick the milestone')], ...milestones.map((milestone): [string, string] => [milestone.id, milestone.name])]} />
            ) : null}
          </div>
          {result.text ? (
                <p className="pl-28 text-xs text-muted-foreground">{t('Expected by today {n1}. Pace today {n2}%.', { n1: result.text.expected, n2: Math.round(result.pace ?? 0) })}</p>
              ) : null}
              {result.parts?.length ? (
                <div className="flex flex-col gap-1 pl-28 text-sm">
                  <b className="font-medium">{t('Sum of quarters')}</b>
                  <ul>
                    {result.parts.map((part) => (
                      <li key={part.id} className="flex justify-between gap-3 text-muted-foreground">
                        <span>{periodName(part.period)}</span>
                        <span className="tabular-nums">{part.target_text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {result.admins_only ? <p className="pl-28 text-sm text-muted-foreground">{t('Only owners and admins can see this key result.')}</p> : null}
              {result.how === 'typed' || !result.source ? null : <p className="text-sm text-muted-foreground">{t('{source}. This number is counted. Open the project to change it.', { source: result.source })}</p>}
        </Section>

        <WorkList result={result} canEdit={canEdit} />

        <Section title={t('Check-ins')} count={history.length}>
          {isEmpty ? (
            <Empty title={t('No check-ins yet')} sentence={t('Add the first value below. Each one shows who entered it and how sure they were.')} />
          ) : (
            <Timeline result={result} history={history} freshFirst={added} />
          )}
        </Section>
      </div>
    </PanelShell>
  )
}
