import { useState } from 'react'
import { cn } from 'cn'
import { DoneIcon, TodoIcon, QuoteIcon, UsersIcon } from '../shell/icons'
import { firstName } from '../inbox/words'
import { Link, useNavigate } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { clock } from '../notes/upload'
import { ai } from './api'
import { requirementLines } from './doclines'
import type { useWork } from './useWork'
import { reason, shortDate, statusOf } from './work'
import { t, tn } from '@/features/circleai/i18n'
import { SECTION_TITLE } from '../components/SectionTitle'

export interface FeatureFacts {
  links: { task_id: string; line: string }[]
  declined: string[]
  meetings: { note: { id: string; title: string; date: string }; quotes: { task_id: string; speaker: string; at: number }[] }[]
}

const failed = (error: Error) => toast.error(t('Not saved. {n1}', { n1: reason(error) }))

export function useFeatureFacts(workspaceId: string, featureId: string, taskIds: string[], enabled = true) {
  const client = useQueryClient()
  const key = ['circleai', 'requirements', workspaceId, featureId]
  const facts = useQuery({ queryKey: [...key, taskIds.join()], queryFn: () => ai<FeatureFacts>(`${workspaceId}/features/${featureId}/requirements?tasks=${taskIds.join()}`), enabled: enabled && Boolean(featureId) })
  const save = useMutation({
    mutationFn: ({ path, method, body }: { path: string; method: 'PUT' | 'POST'; body: object }) => ai(`${workspaceId}/${path}`, method, body),
    onSettled: () => client.invalidateQueries({ queryKey: key }),
    onError: failed,
  })
  return {
    data: facts.data,
    link: (taskId: string, line: string) => save.mutateAsync({ path: `tasks/${taskId}/requirement`, method: 'PUT', body: { feature_id: featureId, line } }),
    decline: (line: string) => save.mutate({ path: `features/${featureId}/declined`, method: 'POST', body: { line } }),
  }
}

/** Feature-default-1440: the doc with a chip on each requirement, and "Propose tasks". With no model the line is the title. */
/** The PRD heading note and how many lines still wait for a task. */
export function requirementStats(description: string, facts?: FeatureFacts) {
  const lines = requirementLines(description)
  const linked = (text: string) => (facts?.links ?? []).some((link) => link.line === text)
  const covered = lines.filter((line) => linked(line.text)).length
  const open = lines.filter((line) => !linked(line.text) && !facts?.declined.includes(line.text)).length
  const note = lines.length && facts ? t('{length}, {covered} with a task', { length: tn(lines.length, '{count} requirement', '{count} requirements'), covered }) : undefined
  return { note, open }
}

export function Requirements({ feature, tasks, work, readOnly, onEdit, proposing }: { feature: TaskRecord; tasks: TaskRecord[]; work: ReturnType<typeof useWork>; readOnly?: boolean; onEdit?: () => void; proposing: boolean }) {
  const navigate = useNavigate()
  const facts = useFeatureFacts(work.workspace.id, feature.id, tasks.map((task) => task.id), !readOnly)
  const [titles, setTitles] = useState<Record<string, string>>({})
  const [editing, setEditing] = useState<string>()
  const lines = requirementLines(feature.description)
  const tasksOf = (line: string) => (facts.data?.links ?? []).filter((link) => link.line === line).flatMap((link) => tasks.find((task) => task.id === link.task_id) ?? [])
  const open = facts.data ? lines.filter((line) => !tasksOf(line.text).length && !facts.data!.declined.includes(line.text)) : []

  async function accept(line: string) {
    const made = await work.add(titles[line]?.trim() || line, { parent_task_id: feature.id })
    if (made) await facts.link(made.id, line)
  }

  return (
    <div className="flex flex-col gap-2">
      
      <div className="text-lg" onClick={(event) => { if (!(event.target as Element).closest('button')) onEdit?.() }}>
        {feature.description.split('\n').map((text, at) => {
          const line = lines.find((item) => item.at === at)
          const made = line ? tasksOf(line.text) : []
          const heading = /^#+\s/.test(text)
          return (
            <div key={at} className={cn('flex min-h-6 items-start gap-2 whitespace-pre-wrap', heading && 'pt-3')}>
              {heading ? <h3 className="font-semibold">{text.replace(/^#+\s+/, '')}</h3> : (
                <>
                  {line ? <span className="w-5 shrink-0 tabular-nums">{lines.indexOf(line) + 1}.</span> : null}
                  <span className="min-w-0 flex-1">{line?.text ?? text}</span>
                </>
              )}
              {made.length ? <button type="button" className="inline-flex shrink-0 items-center gap-1 rounded-md bg-hover px-2 text-xs text-muted-foreground" onClick={() => navigate(`/work/${feature.project_id}/${made[0]!.id}`)}>{made.every((task) => statusOf(task, work.statuses) === 'done') ? <DoneIcon className="size-3" /> : <TodoIcon className="size-3" />}{made.length} {made.length === 1 ? t('task') : t('tasks')}, {made.every((task) => statusOf(task, work.statuses) === 'done') ? t('done') : t('to do')}</button> : null}
            </div>
          )
        })}
      </div>
      {onEdit ? <Button variant="ghost" className="self-start" onClick={onEdit}>{t('Edit')}</Button> : null}
      {!readOnly && !lines.length ? <p className="text-sm text-muted-foreground">{t('To propose tasks from this doc, list them under a "Requirements" heading.')}</p> : null}
      {readOnly || !open.length ? null : !proposing ? null : (
        <div aria-label={t('Proposed tasks')} role="group" className="flex flex-col">
          {!tasks.length && open.length > 1 ? <Button variant="outline" className="self-start" onClick={() => void (async () => { for (const line of open) await accept(line.text) })().catch(() => {})}>{t('Accept all {length}', { length: open.length })}</Button> : null}
          {open.map(({ at, text }) => (
            <div key={at} className="flex min-h-row flex-wrap items-center gap-2 border-b border-border">
              {editing === text ? <Input aria-label={t('Task title')} autoFocus className="min-w-0 flex-1" defaultValue={titles[text] ?? text} onChange={(event) => setTitles((old) => ({ ...old, [text]: event.target.value }))} />
                : <span className="min-w-0 flex-1">{titles[text] ?? text}</span>}
              <Button variant="outline" onClick={() => void accept(text).catch(() => {})}>{t('Accept task')}</Button>
              <Button variant="outline" onClick={() => setEditing(editing === text ? undefined : text)}>{t('Edit')}</Button>
              <Button variant="ghost" onClick={() => facts.decline(text)}>{t('Decline')}</Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/** Feature-default-1440 "From meetings": the notes behind this feature's tasks. */
export function Meetings({ facts }: { facts?: FeatureFacts }) {
  if (!facts?.meetings.length) return null
  return (
    <section className="flex flex-col gap-2">
      <h2 className={SECTION_TITLE}>{t('From meetings')} <span className="text-sm font-normal text-muted-foreground">{facts.meetings.length}</span></h2>
      {facts.meetings.map(({ note, quotes }) => (
        <div key={note.id} className="flex flex-col gap-1 border-b border-border px-2 py-3">
            <Link className="flex items-center gap-3 rounded-sm font-medium hover:underline" to={`/notes/${note.id}`}><UsersIcon className="text-muted-foreground" />{note.title}, {shortDate(note.date)}</Link>
            <span className="flex flex-wrap items-center justify-between gap-2 pl-8 text-muted-foreground">{quotes.length} {quotes.length === 1 ? t('task') : t('tasks')}<span className="inline-flex items-center gap-1 rounded-md border border-border bg-sunken px-2 text-xs"><QuoteIcon className="size-3" />{quotes.map((quote) => `${firstName(quote.speaker)}, ${clock(quote.at)}`).join(' · ')}</span></span>
          </div>
      ))}
    </section>
  )
}
