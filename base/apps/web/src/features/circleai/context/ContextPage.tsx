import { plainFailure } from '@/features/circleai/components/failure'
import { HeaderActions } from '../shell/HeaderActions'
import { SectionTitle } from '../components/SectionTitle'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { undoToast } from '../home/undoToast'
import { RichText } from '../components/RichText'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { SimilarHint } from './similar'
import { RichField } from '../components/RichField'
import { useProjects } from '@/features/tasks/api/projects'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { GroupHeader } from '../components/lists'
import { MoreIcon, PlusIcon, TrashIcon } from '../shell/icons'
import { ChoiceRow } from '@/components/ui/ChoiceRow'
import { PanelPending } from '../planning/PanelPending'
import { PanelShell } from '@/components/ui/PanelShell'
import { PropertyRow } from '@/components/ui/PropertyRow'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useIsPhone } from '@/features/chat/pages/useChatViewport'
import { focusRow, usePanelEscape } from '../planning/panelEscape'
import { confirmAction } from '@/components/common/confirmAction'
import { useDeferredDelete } from '../planning/useDeferredDelete'
import { PRESS } from '@/components/ui/press'
import { EmptyState, LoadFailure, PageLoading, isMissing, MissingProject } from '../components/states'
import { PageTitle } from '../components/PageTitle'
import { shortDay } from '../inbox/words'
import { useRailWhile } from '../shell/panelRail'
import { useSwitches } from '../switches'
import { ai } from '../work/api'
import { PANEL } from '../work/work'
import { t, tn, lazy } from '@/features/circleai/i18n'

const SECTIONS = lazy(() => ([
  ['brief', t('Brief'), t('What the project is')],
  ['rules', t('Rules'), t('How the team works')],
  ['guardrails', t('Guardrails'), t('What the AI must never do')],
  ['policies', t('Policies'), t('What the client and the studio must do')],
  ['glossary', t('Glossary'), t('Words with one meaning here')],
] as const))

interface Entry { id: string; section: string; versions: { text: string; text_json?: unknown[] | null; by_name: string; at: string }[]; used_by: { id: string; title: string; by: string; at: string }[] }
interface Context {
  entries: Entry[]; can_edit: boolean
  rules: { access: string; guests: number | null; ai: string; audio_delete_days: number | null; remote: boolean; line: string }
}

const used = (count: number) => (count ? t('Used by {count}', { count: tn(count, '{count} decision', '{count} decisions') }) : t('Not used yet'))

/** Context-default-1440: what the team reads before it acts on a project (D238). */
export function ContextPage() {
  const { projectId = '' } = useParams()
  const { workspace } = useWorkspace()
  const queryClient = useQueryClient()
  const { off, known } = useSwitches(workspace.id)
  const found = useQuery({ queryKey: ['circleai', 'context', workspace.id, projectId], queryFn: () => ai<Context>(`${workspace.id}/projects/${projectId}/context`), retry: false, enabled: known && !off.includes('context') })
  const project = useProjects(workspace.id).data?.find((item) => item.id === projectId)
  const [params] = useSearchParams()
  const [picked, setPicked] = useState<string | undefined>(params.get('open') ?? undefined)
  const [expanded, setExpanded] = useState(false)
  const [closed, setClosed] = useState<string[]>([])
  const [editing, setEditing] = useState<{ id?: string; text: string; json?: unknown[] | null; section?: string }>()
  useRailWhile(Boolean(picked))
  const phone = useIsPhone()
  const removal = useDeferredDelete()
  const closePicked = () => { const id = picked; setPicked(undefined); if (id) focusRow(`[data-context-row="${id}"]`) }
  usePanelEscape(Boolean(picked) && !editing, closePicked)
  // N7-08: Esc in the Entry box closes the dialog, and asks first only when text is typed
  const askDiscard = async (draft: string) => {
    if (!draft.trim() || (await confirmAction({ title: t('Discard this entry?'), description: t('What you typed is not saved.'), confirmLabel: t('Discard'), cancelLabel: t('Keep writing'), danger: true }))) setEditing(undefined)
  }
  const saveNow = async (id: string, body: object) => {
    await ai(`${workspace.id}/context/${id}`, 'PATCH', body)
    void queryClient.invalidateQueries({ queryKey: ['circleai', 'context'] })
  }
  const act = useMutation({
    mutationFn: ({ id, method, body }: { id?: string; method: string; body?: object; announce?: boolean }) =>
      ai<{ id?: string }>(id ? `${workspace.id}/context/${id}` : `${workspace.id}/projects/${projectId}/context`, method, body),
    onSuccess: (data, vars) => {
      setEditing(undefined)
      void queryClient.invalidateQueries({ queryKey: ['circleai', 'context'] })
      if (vars.announce && data?.id) undoToast(t('Entry added'), () => act.mutate({ id: data.id, method: 'DELETE' }))
    },
  })
  if (off.includes('context')) return <Navigate to={`/projects/${projectId}/home`} replace />
  if (isMissing(found.error)) return <MissingProject />
  if (found.isError) return <LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} />
  if (!found.data) return <PageLoading title={t('Context')} />
  const { rules, can_edit: canEdit } = found.data
  const entries = found.data.entries.filter((item) => !removal.hidden.has(item.id))
  const onRemove = (entry: Entry) => {
    setPicked(undefined)
    removal.remove({ id: entry.id, message: t('Entry removed'), send: () => act.mutateAsync({ id: entry.id, method: 'DELETE' }) })
  }
  const open = entries.find((item) => item.id === picked)
  const data = [
    [t('Who can open it'), rules.access === 'invited' ? 'Invited people' : t('Everyone in the workspace'), ''],
    [t('Guests'), rules.guests === 0 ? t('Not allowed') : t('Allowed'), ''],
    ['AI', rules.ai === 'off' ? 'Off in this project' : t('As the workspace'), rules.ai === 'off' ? 'No summary and no proposed tasks.' : rules.remote ? rules.line : t('Local models run on this server.')],
    [t('Audio'), rules.audio_delete_days ? t('Deleted after {audio_delete_days} days', { audio_delete_days: rules.audio_delete_days }) : 'Kept', ''],
    ['Outside AI', t('Not allowed'), t('Cloud connections cannot see this project.')],
  ]
  const add = canEdit ? <Button onClick={() => setEditing({ text: '' })}><PlusIcon />{t('Add context')}</Button> : null
  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-6 overflow-y-auto p-6">
        <div className="flex flex-wrap items-center gap-3"><PageTitle>{t('Context')}</PageTitle>{entries.length ? <span className="ml-auto"><HeaderActions>{add}</HeaderActions></span> : null}</div>
        <p className="text-sm text-muted-foreground">{t('The team reads this before it acts on this project.')}</p>
        <section aria-label={t('Data rules')} className="rounded-lg border border-border p-3">
          <div className="flex flex-wrap items-center gap-2 pb-2">
            <SectionTitle>{t('Data rules')}</SectionTitle>
            {canEdit ? <Link to={`/tasks/projects/${projectId}/settings`} className="ml-auto text-sm text-primary hover:underline">{t('Change in project settings')}</Link> : null}
          </div>
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {data.map(([label, value, note]) => (
              <div key={label} className="text-sm">
                <dt className="text-xs text-muted-foreground">{t(label)}</dt>
                <dd className="text-base font-medium">{value}</dd>
                <dd className="text-muted-foreground">{note}</dd>
              </div>
            ))}
          </dl>
        </section>
        {entries.length ? (
          <div className="flex flex-col">
            {SECTIONS.map(([id, name, about]) => (
              <section key={id} aria-label={name}>
                <h2 className="text-base"><GroupHeader heading={false} wrap name={name} meta={about} open={!closed.includes(id)} onAdd={canEdit ? () => setEditing({ text: '', section: id }) : undefined} onToggle={() => setClosed((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]))} /></h2>
                {(closed.includes(id) ? [] : entries.filter((item) => item.section === id)).map((item) => {
                  const text = item.versions[0]?.text
                  const term = id === 'glossary' ? text.indexOf(':') + 1 : 0
                  return (
                    <div key={item.id} className="flex flex-wrap items-center gap-x-4 border-b border-border px-3 hover:bg-hover">
                      <button type="button" data-context-row={item.id} onClick={() => setPicked(item.id)} className="flex min-h-row min-w-0 flex-1 items-center gap-x-4 py-2 text-left max-sm:flex-wrap">
                        <span className="line-clamp-2 min-w-60 flex-1">{term ? <strong>{text.slice(0, term)}</strong> : null}<RichText blocks={term ? null : item.versions[0]?.text_json} text={text.slice(term)} /></span>
                        <span className="w-48 shrink-0 truncate text-sm text-muted-foreground">{item.versions[0]?.by_name} · {shortDay(item.versions[0]?.at)}</span>
                      </button>
                      {item.used_by.length
                        ? <Link to={`/projects/${projectId}/decisions`} className="w-28 text-sm text-primary hover:underline">{used(item.used_by.length)}</Link>
                        : <span title={t('No decision has cited this rule yet.')} className="w-28 text-sm text-muted-foreground">{used(0)}</span>}
                    </div>
                  )
                })}
                {!closed.includes(id) && !entries.some((item) => item.section === id) ? (
                  <div className="flex min-h-row items-center gap-3 px-3 text-sm text-muted-foreground">{t('Nothing in {name} yet', { name })}</div>
                ) : null}
              </section>
            ))}
            <p className="flex min-h-row items-center gap-3 border-b border-border px-3">
              <span className="font-semibold">{t('Memory')}</span><span className="text-sm text-muted-foreground">{t('What search reads from meetings and docs')}</span>
              <Link to={`/projects/${projectId}/memory`} className="ml-auto text-sm text-primary hover:underline">{t('Open Memory')}</Link>
            </p>
          </div>
        ) : <EmptyState art title={t('Nothing to remember yet')} sentence={t('Context is what the team agreed about this project: add a note.')} action={add} />}
      </div>
      {open ? (
        <div className={`flex min-h-0 flex-col bg-surface ${PANEL} ${expanded ? 'xl:w-2/3' : ''}`}>
          <PanelShell
            label={t('Context entry')}
            onExpand={() => setExpanded(!expanded)}
            phone={phone}
            crumb={<span className="truncate text-sm text-muted-foreground">{project?.name ?? ''} / {t('Context')}</span>}
            onClose={closePicked}
            menu={
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className={PRESS} aria-label={t('More')} />}>
                  <MoreIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => void navigator.clipboard?.writeText(`${window.location.origin}/projects/${projectId}/context?open=${open.id}`)}
                  >
                    {t('Copy link')}
                  </DropdownMenuItem>
                  {canEdit ? (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onClick={() => onRemove(open)}>
                        <TrashIcon />
                        {t('Delete')}
                      </DropdownMenuItem>
                    </>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>
            }
          >
            {canEdit ? (
              <EntryText
                key={open.id}
                id={open.id}
                text={open.versions[0]?.text ?? ''}
                json={open.versions[0]?.text_json}
                save={(body) => saveNow(open.id, body)}
                entries={entries}
                onOpenSimilar={(found) => setPicked(found)}
              />
            ) : (
              <h2 className="text-xl font-semibold"><RichText blocks={open.versions[0]?.text_json} text={open.versions[0]?.text} /></h2>
            )}
            <div className="flex flex-col">
              <ChoiceRow
                label={t('Section')}
                value={open.section}
                options={SECTIONS.map(([id, name]): [string, string] => [id, name])}
                readOnly={!canEdit}
                onChange={(next) => void saveNow(open.id, { section: next })}
              />
              <PropertyRow label={t('Changed by')} readOnly renderEditor={() => null}>
                {open.versions[0]?.by_name}, {shortDay(open.versions[0]?.at ?? '')}
              </PropertyRow>
              <PropertyRow label={t('Project')} readOnly renderEditor={() => null}>
                {project?.name}
              </PropertyRow>
            </div>
            <h3 className="font-semibold">{t('History')}</h3>
            {open.versions.map((version, index) => (
              <div key={index} className="flex flex-col gap-1 border-b border-border pb-2 text-sm">
                <RichText blocks={version.text_json} text={version.text} />
                <span className="text-muted-foreground">{version.by_name} · {shortDay(version.at)}{index ? '' : t(' · Current')}</span>
                {index && canEdit ? <Button variant="outline" className="self-start" disabled={act.isPending} onClick={() => act.mutate({ id: open.id, method: 'PATCH', body: { text: version.text, text_json: version.text_json } })}>{t('Restore')}</Button> : null}
              </div>
            ))}
            <h3 className="font-semibold">{used(open.used_by.length)}</h3>
            {open.used_by.map((item) => <Link key={item.id} className="text-sm text-primary hover:underline" to={`/projects/${projectId}/decisions`}>{item.title} · {item.by} · {shortDay(item.at)}</Link>)}
            
          </PanelShell>
        </div>
        ) : picked ? (
          <div className={`flex min-h-0 flex-col bg-surface ${PANEL}`}>
            <PanelPending settled={!found.isFetching} onClose={closePicked} message={t('This entry is not here any more.')} />
          </div>
      ) : null}
      {editing ? (
        <Dialog open onOpenChange={(next) => { if (!next) setEditing(undefined) }}>
          <DialogContent>
            <DialogHeader><DialogTitle>{t('Add entry')}</DialogTitle></DialogHeader>
            <form className="flex flex-col gap-3" onSubmit={(event) => {
              event.preventDefault()
              act.mutate({ method: 'POST', body: Object.fromEntries(new FormData(event.currentTarget)), announce: true })
            }}>
              <div className="flex flex-col gap-1 text-sm">
              {t('Section')}
              <Select name="section" defaultValue={editing.section || SECTIONS[0]?.[0]} items={SECTIONS.map(([id, name]) => ({ value: id, label: name }))}>
                <SelectTrigger aria-label={t('Section')}><SelectValue /></SelectTrigger>
                <SelectContent>{SECTIONS.map(([id, name]) => <SelectItem key={id} value={id}>{name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
              <div className="flex flex-col gap-1 text-sm">{t('Entry')}<EntryText key="new" text={editing.text} json={editing.json} entries={entries} onEscape={askDiscard} onOpenSimilar={(found) => { setEditing(undefined); setPicked(found) }} /></div>
              {act.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(act.error)}</p> : null}
              <Button type="submit" disabled={act.isPending}>{t('Add')}</Button>
            </form>
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  )
}

/** The entry text: autosaves for an existing entry, else it goes with the form as `text`. */
function EntryText({ id, text, json, save, entries, onOpenSimilar, onEscape }: { onEscape?: (draft: string) => void; entries?: Entry[]; onOpenSimilar?: (id: string) => void; id?: string; text: string; json?: unknown[] | null; save?: (body: object) => Promise<unknown> }) {
  const [draft, setDraft] = useState(text)
  const [draftBlocks, setDraftBlocks] = useState<unknown[] | null | undefined>(json)
  const field = useRef<HTMLInputElement>(null)
  return (
    <>
      <input ref={field} type="hidden" name="text" value={draft} />
      <input type="hidden" name="text_json" value={draftBlocks?.length ? JSON.stringify(draftBlocks) : ''} />
      <RichField id={`context-${id ?? 'new'}`} autoFocus={!id} value={text} blocks={json} label={t('Entry')} onEscape={onEscape ? () => onEscape(draft) : undefined} placeholder="entry" wide onChange={(markdown, blocks) => { setDraft(markdown); setDraftBlocks(blocks) }} onSubmit={id ? undefined : () => field.current?.form?.requestSubmit()} onSave={save ? (markdown, blocks) => save({ text: markdown, text_json: blocks }) : undefined} />
      {!id && entries && onOpenSimilar ? <SimilarHint entries={entries} text={draft} onOpen={onOpenSimilar} /> : null}
    </>
  )
}
