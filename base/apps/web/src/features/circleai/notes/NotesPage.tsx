import { OfflineBanner } from './OfflineBanner'
import { PageTitle } from '../components/PageTitle'
import { ChevronDownIcon, ChevronUpIcon, DocIcon, MicIcon, UsersIcon } from '../shell/icons'
import { HeaderActions } from '../shell/HeaderActions'
import { useState, type ReactNode } from 'react'
import { cn } from 'cn'
import { useCreatePage, usePageTree } from '@/features/docs/api/pages'
import { useCreateTeamspace, useTeamspaces, useUpdateTeamspace } from '@/features/docs/api/teamspaces'
import { TemplatePicker } from '@/features/docs/templates/TemplatePicker'
import { useCreateFromTemplate } from '@/features/docs/templates/useCreateFromTemplate'
import { useProjects } from '@/features/tasks/api/projects'
import { pageTitle } from '@/features/docs/pageTree'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'
import { plainFailure } from '../components/failure'
import { useRecord } from '../record/context'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { FilterChips, StatusBadge } from '../components/labels'
import { rowState, TableHeader } from '../components/lists'
import { EmptyState, ListSkeleton, LoadFailure, PageLoading } from '../components/states'
import { TYPE_LABEL, useNotes, type NoteSummary, type NoteType } from './api'
import { SpeechBanner } from './SpeechBanner'
import { VisibilityChip } from './VisibilityChip'
import { locale, t, tn } from '@/features/circleai/i18n'

const CHIPS: { id: NoteType | 'all'; label: string }[] = [{ id: 'all', label: 'All' }, { id: 'meeting', label: 'Meetings' }, { id: 'one_to_one', label: '1:1s' }, { id: 'voice_memo', label: 'Voice memos' }]
const GRID = 'grid-cols-(--note-columns) gap-3 px-3'

function Result({ note, admin }: { note: NoteSummary; admin: boolean }) {
  if (note.state === 'failed') return <span className="text-destructive">{t('Transcript failed')}</span>
  if (note.state === 'not_transcribed') return <span className="text-muted-foreground">{t('Not transcribed')}</span>
  if (note.state === 'done') {
    const counts = [note.tasks ? `${note.tasks} ${note.tasks === 1 ? 'task' : 'tasks'}` : '', note.drafts ? tn(note.drafts, '{count} draft', '{count} drafts') : '', note.to_decide ? t('{to_decide} to decide', { to_decide: note.to_decide }) : ''].filter(Boolean)
    if (!counts.length && note.no_model) return <span className="text-muted-foreground">{t('No language model set, so no proposals.')}{admin ? ` ${t('Set one in settings.')}` : ''}</span>
    return <span>{counts.join(', ')}</span>
  }
  return <span><StatusBadge kind="processing" /></span>
}

export function NotesPage() {
  const { projectId } = useParams()
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const notes = useNotes(workspace.id, projectId)
  const [byPeople, setByPeople] = useState(false)
  const [params, setParams] = useSearchParams()
  const type: string = [...CHIPS.map((chip) => chip.id), 'doc'].find((id) => id === params.get('type')) ?? 'all'
  const setType = (next: string) => setParams(next === 'all' ? {} : { type: next }, { replace: true })
  const docsOnly = type === 'doc'
  // the Docs list has no people or result to show, so those columns are left out of it
  const columnsFor = (columns: ReactNode[]) => (docsOnly ? columns.slice(0, 3) : columns)
  const teamspaces = useTeamspaces(workspace.id).data ?? []
  const tree = usePageTree(workspace.id, Boolean(projectId)).data ?? []
  // a project's docs are the pages of its teamspace
  const space = teamspaces.find((item) => item.project_id === projectId)
  const docs = projectId && space ? tree.filter((page) => page.teamspace_id === space.id) : []
  const record = useRecord()
  const createPage = useCreatePage(workspace.id)
  const createSpace = useCreateTeamspace(workspace.id)
  const linkSpace = useUpdateTeamspace(workspace.id)
  const projects = useProjects(workspace.id)
  const createFromTemplate = useCreateFromTemplate(workspace.id)
  /** A project without a docs space gets one on its first doc, so the release gate and Move to can find its docs. */
  const spaceId = async () => {
    if (!projectId || space) return space?.id
    const name = projects.data?.find((item) => item.id === projectId)?.name ?? t('Docs')
    const created = await createSpace.mutateAsync({ name: name.slice(0, 100) })
    await linkSpace.mutateAsync({ teamspaceId: created.id, version: created.version, projectId })
    return created.id
  }
  const writeDoc = () =>
    spaceId()
      .then((id) => createPage.mutateAsync({ teamspace_id: id }))
      .then((page) => navigate(`/docs/${page.id}`))
      .catch((error) => toast.error(plainFailure(error)))
  const add = workspace.role === 'guest' ? undefined : (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button>{t('New note')}<ChevronDownIcon /></Button>} />
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => record.open()}>{t('Record a meeting')}</DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate(`/notes/upload${projectId ? `?project=${projectId}` : ''}`)}>{t('Upload a recording')}</DropdownMenuItem>
        <DropdownMenuItem onClick={writeDoc}>{t('Write a doc in Docs')}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
  const addTemplate =
    workspace.role === 'guest' ? null : (
      <TemplatePicker
        onPick={(template) => void spaceId().then((id) => createFromTemplate(template, id))}
        trigger={<Button variant="outline">{t('New from template')}</Button>}
      />
    )
  if (notes.isError) return <LoadFailure error={notes.error as Error} onRetry={() => void notes.refetch()} />
  if (!notes.data) return <PageLoading title={t('Notes')}><ListSkeleton className="gap-4" /></PageLoading>
  const all = notes.data.notes
  if (!all.length && !docs.length) return <div className="flex flex-1 flex-col gap-4 p-6"><PageTitle>{t('Notes')}</PageTitle><EmptyState title={t('No notes yet')} sentence={t('Start from a template, or upload a recording and read what was said.')} action={<>{add}{addTemplate}</>} /></div>
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6">
      <PageTitle>{t('Notes')}</PageTitle>
      <SpeechBanner />
<OfflineBanner />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <FilterChips value={type} onChange={setType} chips={[...CHIPS.map((chip) => ({ id: chip.id, label: chip.label, count: chip.id === 'all' ? all.length + docs.length : all.filter((note) => note.type === chip.id).length })).filter((chip) => chip.count > 0 || chip.id === 'all' || chip.id === type).map((chip) => ({ id: chip.id, label: `${t(chip.label)} ${chip.count}` })), ...(projectId ? [{ id: 'doc', label: t('Docs {length}', { length: docs.length }) }] : [])]} />
        {add ? <HeaderActions>{add}{addTemplate}</HeaderActions> : null}
      </div>
      <div role="table" aria-label={t('Notes')} className={cn('note-list overflow-x-auto', docsOnly && 'note-list-docs')}>
        <TableHeader className={GRID} columns={columnsFor([t('Type'), t('Note'), t('When'), <button key="people" type="button" aria-label={t('Sort by people')} aria-pressed={byPeople} onClick={() => setByPeople(!byPeople)} className={cn('inline-flex items-center gap-1 text-left', byPeople && 'font-semibold')}>{t('People')}{byPeople ? <ChevronUpIcon /> : <ChevronDownIcon />}</button>, t('Result')])} />
        {[...all.filter((note) => type === 'all' || note.type === type).map((note) => ({ at: note.created_at, people: note.people, row: (
          <Link role="row" key={note.id} to={`/notes/${note.id}`} className={`grid min-h-row items-center border-b border-border ${GRID} ${rowState()}`}>
            <span role="cell" className="flex items-center gap-2">{note.type === 'voice_memo' ? <MicIcon /> : <UsersIcon />}{t(TYPE_LABEL[note.type])}</span>
            <span role="cell" className="flex min-w-0 items-center gap-2 max-sm:flex-col max-sm:items-start max-sm:gap-0.5"><span className="truncate font-medium" title={pageTitle(note)}>{pageTitle(note)}</span><VisibilityChip note={note} /></span>
            <span role="cell" className="truncate whitespace-nowrap tabular-nums">{new Date(note.created_at).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' })}, {new Date(note.created_at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })}{note.seconds ? t(', {n1} min', { n1: Math.ceil(note.seconds / 60) }) : ''}</span>
            <span role="cell" className="truncate">{note.names?.length && note.names.length <= 2 ? note.names.join(' and ') : note.people ? t('{people} people', { people: note.people }) : ''}</span>
            <span role="cell"><Result note={note} admin={workspace.role === 'owner' || workspace.role === 'admin'} /></span>
          </Link>
        ) })),
        ...(type === 'all' || type === 'doc' ? docs : []).map((page) => ({ at: page.updated_at, people: 0, row: (
          <Link role="row" key={page.id} to={`/docs/${page.id}`} className={`grid min-h-row items-center border-b border-border ${GRID} ${rowState()}`}>
            <span role="cell" className="flex items-center gap-2"><DocIcon />{t('Doc')}</span>
            <span role="cell" className="truncate font-medium" title={pageTitle(page)}>{pageTitle(page)}</span>
            <span role="cell" className="tabular-nums">{t('Edited')} {new Date(page.updated_at).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' })}</span>
            {docsOnly ? null : <><span role="cell" /><span role="cell" /></>}
          </Link>
        ) }))].sort((a, b) => (byPeople ? b.people - a.people : 0) || b.at.localeCompare(a.at)).map((entry) => entry.row)}
      </div>
    </div>
  )
}
