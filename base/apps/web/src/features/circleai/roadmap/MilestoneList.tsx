import { SectionTitle } from '../components/SectionTitle'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ItemMenu, copyLink } from '../components/ItemMenu'
import { useRemoveMilestone } from '../home/useRemoveMilestone'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { Avatar, StatusBadge, type BadgeKind } from '../components/labels'
import { milestoneRows, SHOWN } from './milestoneRows'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCreateMilestone, useUpdateMilestone } from '@/features/tasks/api/milestones'
import { DateWords, MilestoneName } from '../home/MilestoneEdit'
import { AddRow } from '../work/WorkPage'
import { t } from '@/features/circleai/i18n'
import { PlusIcon } from '../shell/icons'
import { dateFromInput, shortDate, type Group } from '../work/work'

/** Every milestone with its date (or a way to set one), how much is done, and a way to start an empty one. */
export function MilestoneList({ groups, workspaceId, projectId, canEdit, onAdd, info, focusId }: { groups: Group[]; workspaceId: string; projectId: string; canEdit: boolean; onAdd: (title: string, milestoneId: string) => void; focusId?: string; info?: (task: TaskRecord) => { status: BadgeKind; owner?: string } }) {
  const update = useUpdateMilestone(workspaceId, projectId)
  const create = useCreateMilestone(workspaceId, projectId)
  const [editing, setEditing] = useState<string>()
  const editor = useRef<HTMLDivElement>(null)
  const dateFirst = useRef(false)
  const navigate = useNavigate()
  const removal = useRemoveMilestone(workspaceId, projectId, groups.flatMap((group) => [...group.features.flatMap((feature) => [feature.task, ...feature.children]), ...group.tasks]))
  const openEditor = (id: string, date = false) => { dateFirst.current = date; setEditing(id) }
  useEffect(() => { if (editing && dateFirst.current) editor.current?.querySelector<HTMLInputElement>('input[placeholder]')?.focus() }, [editing])
  const focused = useRef<HTMLLIElement>(null)
  useEffect(() => { focused.current?.scrollIntoView?.({ block: 'center' }) }, [focusId])
  const [adding, setAdding] = useState<string>()
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set())
  const [more, setMore] = useState<ReadonlySet<string>>(new Set())
  const flip = (set: ReadonlySet<string>, id: string) => { const next = new Set(set); if (!next.delete(id)) next.add(id); return next }
  const rows = groups.filter((group) => group.milestone)
  if (!rows.length) return null
  return (
    <section aria-label={t('Milestones')} className="flex flex-col pt-3">
      <SectionTitle>{t('Milestones')}</SectionTitle>
      <ul>
        {rows.map((group) => {
          const milestone = group.milestone!
          return (
            <li key={milestone.id} ref={milestone.id === focusId ? focused : undefined} data-focused={milestone.id === focusId ? 'true' : undefined} className={`flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border py-2 text-sm ${milestone.id === focusId ? 'rounded-md bg-muted px-2 ring-2 ring-ring' : ''}`}>
              {canEdit ? <button type="button" aria-label={t('Edit {name}', { name: milestone.name })} aria-expanded={editing === milestone.id} onClick={() => setEditing(editing === milestone.id ? undefined : milestone.id)} className="min-h-control min-w-40 flex-1 text-left font-medium hover:underline">{milestone.name}</button> : <span className="min-w-40 flex-1 font-medium">{milestone.name}</span>}
              {canEdit ? (
            <Button variant="ghost" className="text-muted-foreground tabular-nums" onClick={() => openEditor(milestone.id, true)}>
              {milestone.target_at ? shortDate(milestone.target_at) : t('No date')}
            </Button>
          ) : <span className="text-muted-foreground tabular-nums">{milestone.target_at ? shortDate(milestone.target_at) : t('No date')}</span>}
          <Link to={`/projects/${projectId}/work?milestone=${milestone.id}`} className="tabular-nums text-muted-foreground hover:underline touch:inline-flex touch:min-h-11 touch:items-center">{t('{length} of {length2} done', { length: group.done, length2: group.total })}</Link>
          <ItemMenu name={milestone.name} items={[
            { label: t('Open'), onSelect: () => openEditor(milestone.id) },
            ...(canEdit ? [{ label: t('Rename'), onSelect: () => openEditor(milestone.id) }] : []),
            { label: t('Open on Work'), onSelect: () => navigate(`/projects/${projectId}/work?milestone=${milestone.id}`) },
            { label: t('Copy link'), onSelect: copyLink(`/projects/${projectId}/roadmap?milestone=${milestone.id}`) },
            ...(canEdit ? [{ label: t('Delete'), onSelect: () => void removal.remove(milestone as never), danger: true }] : []),
          ]} />
              {group.total === 0 ? (
                <span className="flex basis-full items-center gap-3 text-muted-foreground">
                  {t('No tasks yet')}
                  {canEdit && adding !== milestone.id ? <Button variant="ghost" onClick={() => setAdding(milestone.id)}><PlusIcon />{t('Add task')}</Button> : null}
                </span>
              ) : null}
              {editing === milestone.id ? (
            <div ref={editor} className="flex basis-full flex-col gap-3 pb-3" onKeyDown={(event) => { if (event.key === 'Escape') setEditing(undefined) }}>
              <MilestoneName workspaceId={workspaceId} projectId={projectId} milestone={milestone} canEdit={canEdit} onNext={() => editor.current?.querySelector<HTMLInputElement>('input[placeholder]')?.focus()} />
              <DateWords value={milestone.target_at} pending={update.isPending} action={t('Change date')} onCancel={() => setEditing(undefined)} onSave={(day) => update.mutate({ milestoneId: milestone.id, body: { target_at: dateFromInput(day), expected_version: milestone.version } }, { onSuccess: () => setEditing(undefined) })} />
            </div>
          ) : null}
          {adding === milestone.id ? (
                <form
                  className="flex basis-full items-center gap-2"
                  onSubmit={(event) => {
                    event.preventDefault()
                    const title = String(new FormData(event.currentTarget).get('title') ?? '').trim()
                    if (title) onAdd(title, milestone.id)
                    setAdding(undefined)
                  }}
                >
                  <Input name="title" autoFocus aria-label={t('New task')} placeholder={t('New task')} onKeyDown={(event) => event.key === 'Escape' && setAdding(undefined)} />
                  <Button type="submit">{t('Add')}</Button>
                </form>
              ) : null}
              {info && group.total ? (
                <div className="flex basis-full flex-col">
                  <Button variant="ghost" className="self-start" aria-expanded={open.has(milestone.id)} onClick={() => setOpen((set) => flip(set, milestone.id))}>
                    {open.has(milestone.id) ? t('Hide tasks') : t('Show tasks')}
                  </Button>
                  {open.has(milestone.id) ? (
                    <ul className="flex flex-col">
                      {milestoneRows(group).slice(0, more.has(milestone.id) ? undefined : SHOWN).map(({ task, depth }) => {
                        const facts = info(task)
                        return (
                          <li key={task.id} className={`flex min-h-control items-center gap-2 ${depth ? 'pl-6' : ''}`}>
                            <StatusBadge kind={facts.status} />
                            <span className="min-w-0 flex-1 truncate">{task.title}</span>
                            {facts.owner ? <Avatar name={facts.owner} /> : null}
                            <span className="tabular-nums text-muted-foreground">{task.due_at ? shortDate(task.due_at) : ''}</span>
                          </li>
                        )
                      })}
                      {milestoneRows(group).length > SHOWN && !more.has(milestone.id) ? (
                        <li><Button variant="ghost" onClick={() => setMore((set) => flip(set, milestone.id))}>{t('+{n} more', { n: milestoneRows(group).length - SHOWN })}</Button></li>
                      ) : null}
                    </ul>
                  ) : null}
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>
      {canEdit ? <AddRow label="Add milestone" onAdd={(name) => create.mutate({ name, target_at: dateFromInput('') }, { onSuccess: (made) => setEditing(made.id) })} /> : null}
    </section>
  )
}
