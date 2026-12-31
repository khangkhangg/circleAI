import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { cn } from 'cn'
import { SearchPicker } from '@/components/common/SearchPicker'
import { ActionSheet } from '@/components/ui/ActionSheet'
import { Button } from '@/components/ui/button'
import { ChoiceRow } from '@/components/ui/ChoiceRow'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { InlineEditableTitle } from '@/components/ui/InlineEditableTitle'
import { Kbd } from '@/components/ui/kbd'
import { PanelShell } from '@/components/ui/PanelShell'
import { PRESS } from '@/components/ui/press'
import { PropertyRow } from '@/components/ui/PropertyRow'
import { useLinger } from '@/components/ui/useExitTransition'
import { useIsPhone } from '@/features/chat/pages/useChatViewport'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t } from '@/features/circleai/i18n'
import { writeClipboard } from '@/lib/clipboard'
import { PANEL_HEADING } from '../components/SectionTitle'
import { StatusBadge } from '../components/labels'
import { CheckIcon, CloseIcon, MoreIcon, PlusIcon, TrashIcon } from '../shell/icons'
import { useSave, type Objective, type Objectives } from './api'
import { Comments } from './Comments'
import { Ring } from './KeyResultProgress'
import { keyResultStatus, todayIso } from './keyResultStatus'
import { LEVELS, LEVEL_NAME, levelName } from './levels'
import { popupOpen } from './popups'
import { periodName } from './words'
import { parseNumber, plain } from './parseNumber'

const VISIBLE: [string, string][] = [['everyone', 'Everyone'], ['admins', 'Owners and admins']]

function Head({ title, count, action }: { title: string; count?: number; action?: React.ReactNode }) {
  return (
    <div className="flex min-h-control items-center gap-2">
      <h3 className={cn('flex items-center gap-2', PANEL_HEADING)}>
        {title}
        {count ? <span className="font-normal text-muted-foreground">{count}</span> : null}
      </h3>
      <span className="ml-auto">{action}</span>
    </div>
  )
}

/** A short text property: plain at rest, an input on click. */
function TextRow({ label, value, placeholder, onSave }: { label: string; value: string; placeholder: string; onSave: (next: string) => void }) {
  const [text, setText] = useState(value)
  return (
    <PropertyRow
      label={label}
      onSave={() => (text === value ? false : onSave(text))}
      onCancel={() => setText(value)}
      renderEditor={() => (
        <input
          autoFocus
          aria-label={label}
          placeholder={placeholder}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="h-control w-full rounded-md border border-border bg-transparent px-2 text-sm outline-none focus-visible:shadow-focus"
        />
      )}
    >
      {value || <span className="text-muted-foreground">{placeholder}</span>}
    </PropertyRow>
  )
}

/** The pill collapses to one line; it opens to a name field. Enter adds, Esc folds it. */
function AddKeyResult({ open, setOpen, onAdd }: { open: boolean; setOpen: (next: boolean) => void; onAdd: (name: string, target: string) => Promise<unknown> }) {
  const [failed, setFailed] = useState(false)
  const [sending, setSending] = useState(false)
  const [name, setName] = useState('')
  const [target, setTarget] = useState('')
  const [bad, setBad] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-control w-full touch:min-h-11 items-center gap-2 rounded-xl bg-sunken px-3 text-left text-sm text-muted-foreground transition-colors duration-base ease-out motion-reduce:transition-none hover:bg-hover focus-visible:shadow-focus focus-visible:outline-none"
      >
        <PlusIcon />
        <span className="flex-1">{t('Add a key result')}</span>
        <span className="touch:hidden"><Kbd>C</Kbd></span>
      </button>
    )
  }
  const close = () => { setName(''); setOpen(false) }
  return (
    <form
      className="animate-appear flex flex-col gap-2 rounded-xl border border-border bg-surface p-3 ring-2 ring-primary"
      onSubmit={(event) => {
        event.preventDefault()
        if (!name.trim() || !target.trim()) return
        if (sending) return
        if (parseNumber(target) === null) { setBad(true); return }
        setSending(true)
        setFailed(false)
        // the typed text stays until the server has saved it; "stays open" for the next one
        void onAdd(name.trim(), plain(target.trim()))
          .then(() => { setName(''); setTarget(''); input.current?.focus() })
          .catch(() => setFailed(true))
          .finally(() => setSending(false))
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') { event.stopPropagation(); close() }
      }}
    >
      <input
        ref={input}
        autoFocus
        aria-label={t('Key result name')}
        placeholder={t('What number moves this objective?')}
        value={name}
        onChange={(event) => setName(event.target.value)}
        className="h-control w-full rounded-md bg-transparent px-1 text-sm outline-none"
      />
      <input
          aria-label={t('Target')}
          inputMode="decimal"
          placeholder={t('Target')}
          value={target}
          onChange={(event) => { setTarget(event.target.value); setBad(false) }}
          className="h-control w-full rounded-md bg-transparent px-1 text-sm outline-none"
        />
        {failed ? <p role="alert" className="text-xs text-destructive">{t('Not saved. Try again.')}</p> : null}
        <div className="flex items-center gap-2">
        {bad ? <span role="alert" className="mr-auto text-xs text-danger">{t('Target must be a number')}</span> : name.trim() && !target.trim()
            ? <span role="status" className="mr-auto text-xs text-warn">{t('Set a target first')}</span>
            : <span className="mr-auto text-xs text-muted-foreground">{t('Enter to add')}</span>}
        <Button type="button" variant="ghost" onClick={close}>{t('Cancel')}</Button>
        <Button type="submit" disabled={sending || !name.trim() || !target.trim()}>{sending ? t('Saving') : failed ? t('Retry') : t('Add')}</Button>
      </div>
    </form>
  )
}

export function ObjectivePanel({ objective, data, onClose, onDelete, onOpenResult }: {
  objective: Objective
  data: Objectives
  onClose: () => void
  onDelete: () => void
  onOpenResult: (id: string) => void
  onAdd?: (name: string, target: string) => void // shortcut: unused, the panel saves itself; drop it from ObjectivesPage
}) {
  const { workspace } = useWorkspace()
  const save = useSave(workspace.id)
  const queryClient = useQueryClient()
  const phone = useIsPhone()
  const [sheet, setSheet] = useState(false)
  const [adding, setAdding] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [saved, setSaved] = useState(false)
  const chip = useLinger(saved)
  const canEdit = data.can_edit
  const teams = data.teams ?? []
  const results = objective.key_results
  const linked = data.projects.filter((project) => objective.project_ids.includes(project.id))
  // counted from the rows shown below, by the same reading the rows use, so the sentence and the rows agree
  const today = todayIso()
  const onTrack = results.filter((row) => ['on_track', 'achieved', 'done'].includes(keyResultStatus(row, today))).length
  const percent = results.length ? Math.round((onTrack / results.length) * 100) : 0

  useEffect(() => {
    if (!saved) return
    const id = window.setTimeout(() => setSaved(false), 2000)
    return () => window.clearTimeout(id)
  }, [saved])

  // C opens the add pill from anywhere in the panel; the global C must not also run
  useEffect(() => {
    if (!canEdit) return
    const open = (event: KeyboardEvent) => {
      const target = event.target
      const typing = target instanceof HTMLElement && target.matches('input,textarea,select,[contenteditable]')
      if (event.key?.toLowerCase() !== 'c' || event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented || typing || popupOpen()) return
      event.preventDefault()
      event.stopPropagation()
      setAdding(true)
    }
    window.addEventListener('keydown', open, true)
    return () => window.removeEventListener('keydown', open, true)
  }, [canEdit])

  // the new level or parent shows at once, and the refetch after the save puts the old one back if it was refused
  const change = (body: object) => {
    queryClient.setQueryData<Objectives>(['circleai', 'planning', workspace.id, `objectives?period=${data.period}`], (old) => old
      && { ...old, objectives: old.objectives.map((row) => (row.id === objective.id ? { ...row, ...body } : row)) })
    save.mutate({ path: `objectives/${objective.id}`, method: 'PATCH', body }, { onSuccess: () => setSaved(true) })
  }

  const copy = () => void writeClipboard(`${window.location.origin}/objectives?period=${data.period}&objective=${objective.id}`).then(
    () => toast.success(t('Link copied')),
    () => toast.error(t('Could not copy to the clipboard.')),
  )
  const menu = phone ? (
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
          ...(canEdit ? [{ label: t('Delete objective'), onClick: onDelete, danger: true }] : []),
        ]}
      />
    </>
  ) : (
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
                {t('Delete objective')}
              </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <PanelShell
      label={t('Objective')}
      crumb={periodName(data.period)}
      phone={phone}
      className={expanded ? 'w-full xl:w-2/3' : 'w-full'}
      onExpand={() => setExpanded(!expanded)}
      onClose={onClose}
      menu={menu}
      primary={chip ? (
        <span role="status" className={cn('inline-flex h-5 items-center gap-1 rounded-md bg-ok-tint px-1.5 text-xs text-ok', saved ? 'animate-tick' : 'opacity-0 transition-opacity duration-base motion-reduce:transition-none')}>
          <CheckIcon />
          <span className="sr-only">{t('Saved')}</span>
        </span>
      ) : null}
      footer={canEdit ? <AddKeyResult open={adding} setOpen={setAdding} onAdd={(name, target) => save.mutateAsync({ path: `objectives/${objective.id}/key-results`, body: { name, target }, quiet: true })} /> : undefined}
    >
      <div className="flex flex-col gap-5">
        {canEdit ? (
          <div className="group relative min-h-7">
            <h2 aria-hidden className="line-clamp-2 break-words rounded-md px-1 text-xl font-semibold group-hover:bg-hover group-focus-within:hidden" title={objective.name}>{objective.name}</h2>
            <InlineEditableTitle
              className="absolute inset-0 h-full opacity-0 group-focus-within:static group-focus-within:h-auto group-focus-within:opacity-100"
              label={t('Name')}
              value={objective.name}
              onSave={(name) => change({ name })}
            />
          </div>
        ) : <h2 className="line-clamp-2 break-words text-xl font-semibold" title={objective.name}>{objective.name}</h2>}

        <section aria-label={t('Progress')} className="flex items-center gap-4 rounded-xl bg-sunken p-4">
          <Ring percent={percent} pace={null} />
          <p className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
{objective.state ? (
<span className="order-last">
<StatusBadge kind={objective.state === 'at_risk' ? 'at-risk' : 'on-track'}>
{objective.state === 'at_risk' ? t('At risk') : t('On track')}
</StatusBadge>
</span>
) : null}
            <span className="text-xl font-semibold tabular-nums">{results.length ? t('{n1} of {n2}', { n1: onTrack, n2: results.length }) : t('No key results yet')}</span>
            {results.length ? <span className="text-sm text-muted-foreground">{t('key results on track')}</span> : null}
          </p>
        </section>

        <section className="flex flex-col gap-1">
          <Head title={t('Details')} />
          <PropertyRow label={t('Period')} readOnly renderEditor={() => null}>{periodName(data.period)}</PropertyRow>
          <ChoiceRow
            label={t('Owner')}
            value={objective.owner.id}
            readOnly={!canEdit}
            onChange={(owner_id) => change({ owner_id })}
            options={data.members.map((member): [string, string] => [member.id, member.name ?? ''])}
          />
          <ChoiceRow
            label={t('Visible to')}
            value={objective.visible}
            readOnly={!canEdit}
            onChange={(visible) => change({ visible })}
            options={VISIBLE.map(([id, name]): [string, string] => [id, t(name)])}
          />
          {canEdit ? (
            <ChoiceRow
              label={t('Level')}
              value={objective.level ?? 'company'}
              onChange={(level) => change({ level, team_id: level === 'team' ? teams[0]?.id ?? null : null, parent_id: null })}
              options={LEVELS.filter((level) => level !== 'team' || teams.length > 0 || objective.level === 'team').map((level): [string, string] => [level, LEVEL_NAME[level]])}
            />
          ) : <PropertyRow label={t('Level')} readOnly renderEditor={() => null}>{levelName(objective, teams)}</PropertyRow>}
          {canEdit && objective.level === 'team' ? (
            <ChoiceRow label={t('Team')} value={objective.team_id ?? ''} onChange={(team_id) => change({ team_id })} options={teams.map((team): [string, string] => [team.id, team.name])} />
          ) : null}
          {canEdit && objective.level && objective.level !== 'company' ? (
            <ChoiceRow
              label={t('Parent')}
              value={objective.parent_id ?? ''}
              onChange={(id) => change({ parent_id: id || null })}
              options={[['', t('No parent')], ...data.objectives
                .filter((other) => other.id !== objective.id && LEVELS.indexOf(other.level) < LEVELS.indexOf(objective.level))
                .map((other): [string, string] => [other.id, other.name])]}
            />
          ) : null}
          {canEdit ? (
            <>
              <TextRow key={objective.risk_reason ?? ''} label={t('Risk reason')} value={objective.risk_reason ?? ''} placeholder={t('Why a child at risk is fine')} onSave={(risk_reason) => change({ risk_reason })} />
              <p className="pl-28 text-xs text-muted-foreground">{t('Keeps a child at risk from making this objective At risk. Its own key results still count.')}</p>
            </>
          ) : null}
        </section>

        <section className="flex flex-col gap-1">
          <Head title={t('Key results')} count={results.length} />
          {results.length ? (
            <ul className="flex flex-col">
              {results.map((result) => (
                <li key={result.id}>
                  <button
                    type="button"
                    onClick={() => onOpenResult(result.id)}
                    className="flex h-10 w-full items-center gap-3 rounded-md px-2 text-left text-sm transition-colors duration-base ease-out motion-reduce:transition-none hover:bg-hover focus-visible:shadow-focus focus-visible:outline-none touch:h-12"
                  >
                    <span className="min-w-0 flex-1 truncate">{result.name}</span>
                    <span aria-hidden className="h-1 w-12 shrink-0 overflow-hidden rounded-full bg-hover">
                      <span className="block h-full bg-primary" style={{ width: `${Math.min(100, Math.max(0, result.percent ?? 0))}%` }} />
                    </span>
                    <span className="w-10 shrink-0 text-right text-xs tabular-nums text-muted-foreground">{result.percent === null ? '' : `${Math.round(result.percent)}%`}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-control-edge p-4 text-sm text-muted-foreground">{t('No key results yet. Add the first one below.')}</p>
          )}
        </section>

        <section className="flex flex-col gap-1">
          <Head
            title={t('Linked work')}
            count={linked.length}
            action={canEdit ? (
              <SearchPicker
                multiple
                label={t('Projects')}
                placeholder={t('Search projects')}
                emptyText={t('No projects match.')}
                options={data.projects.map((project) => ({ value: project.id, label: project.name }))}
                selected={objective.project_ids}
                onSelect={(id) => change({ project_ids: objective.project_ids.includes(id) ? objective.project_ids.filter((x) => x !== id) : [...objective.project_ids, id] })}
                trigger={(
                  <button type="button" className="inline-flex h-8 touch:min-h-11 items-center gap-1 rounded-md px-1.5 text-xs text-muted-foreground hover:bg-hover hover:text-foreground">
                    <PlusIcon className="size-3" />
                    {t('Link')}
                  </button>
                )}
              />
            ) : null}
          />
          {linked.length ? (
            <ul className="flex flex-col">
              {linked.map((project) => (
                <li key={project.id} className="group flex h-10 items-center gap-3 rounded-md px-2 text-sm hover:bg-hover touch:h-12">
                  <span className="min-w-0 flex-1 truncate">{project.name}</span>
                  {canEdit ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 touch:size-11 touch:opacity-100"
                      aria-label={t('Unlink {name}', { name: project.name })}
                      onClick={() => change({ project_ids: objective.project_ids.filter((id) => id !== project.id) })}
                    >
                      <CloseIcon />
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-control-edge p-4 text-sm text-muted-foreground">{t('No project linked. Link one so its tasks move these numbers.')}</p>
          )}
        </section>

        <Comments kind="objective" id={objective.id} />
      </div>
    </PanelShell>
  )
}
