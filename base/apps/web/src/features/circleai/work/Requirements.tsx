import { useState } from 'react'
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

export interface FeatureFacts {
  links: { task_id: string; line: string }[]
  declined: string[]
  meetings: { note: { id: string; title: string; date: string }; quotes: { task_id: string; speaker: string; at: number }[] }[]
}

const failed = (error: Error) => toast.error(`Not saved. ${reason(error)}`)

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
export function Requirements({ feature, tasks, work, readOnly, onEdit }: { feature: TaskRecord; tasks: TaskRecord[]; work: ReturnType<typeof useWork>; readOnly?: boolean; onEdit?: () => void }) {
  const navigate = useNavigate()
  const facts = useFeatureFacts(work.workspace.id, feature.id, tasks.map((task) => task.id), !readOnly)
  const [proposing, setProposing] = useState(false)
  const [titles, setTitles] = useState<Record<string, string>>({})
  const [editing, setEditing] = useState<string>()
  const lines = requirementLines(feature.description)
  const tasksOf = (line: string) => (facts.data?.links ?? []).filter((link) => link.line === line).flatMap((link) => tasks.find((task) => task.id === link.task_id) ?? [])
  const open = facts.data ? lines.filter((line) => !tasksOf(line.text).length && !facts.data!.declined.includes(line.text)) : []
  const covered = lines.filter((line) => tasksOf(line.text).length).length

  async function accept(line: string) {
    const made = await work.add(titles[line]?.trim() || line, { parent_task_id: feature.id })
    if (made) await facts.link(made.id, line)
  }

  return (
    <div className="flex flex-col gap-2">
      {lines.length && facts.data ? <p className="text-sm text-muted-foreground">{lines.length} {lines.length === 1 ? 'requirement' : 'requirements'}, {covered} with a task</p> : null}
      <div className="text-lg" onClick={(event) => { if (!(event.target as Element).closest('button')) onEdit?.() }}>
        {feature.description.split('\n').map((text, at) => {
          const line = lines.find((item) => item.at === at)
          const made = line ? tasksOf(line.text) : []
          return (
            <p key={at} className="flex min-h-6 items-start justify-between gap-2 whitespace-pre-wrap">
              {/^#+\s/.test(text) ? <h3 className="font-semibold">{text.replace(/^#+\s+/, '')}</h3> : <span>{text}</span>}
              {made.length ? <Button variant="ghost" onClick={() => navigate(`/work/${feature.project_id}/${made[0]!.id}`)}>{made.length} {made.length === 1 ? 'task' : 'tasks'}, {made.every((task) => statusOf(task, work.statuses) === 'done') ? 'done' : 'to do'}</Button> : null}
            </p>
          )
        })}
      </div>
      {onEdit ? <Button variant="ghost" className="self-start" onClick={onEdit}>Edit</Button> : null}
      {!readOnly && !lines.length ? <p className="text-sm text-muted-foreground">To propose tasks from this doc, list them under a "Requirements" heading.</p> : null}
      {readOnly || !open.length ? null : !proposing ? <Button variant="outline" className="self-start" onClick={() => setProposing(true)}>Propose tasks</Button> : (
        <div aria-label="Proposed tasks" role="group" className="flex flex-col">
          {!tasks.length && open.length > 1 ? <Button variant="outline" className="self-start" onClick={() => void (async () => { for (const line of open) await accept(line.text) })().catch(() => {})}>Accept all {open.length}</Button> : null}
          {open.map(({ at, text }) => (
            <div key={at} className="flex min-h-row flex-wrap items-center gap-2 border-b border-border">
              {editing === text ? <Input aria-label="Task title" autoFocus className="min-w-0 flex-1" defaultValue={titles[text] ?? text} onChange={(event) => setTitles((old) => ({ ...old, [text]: event.target.value }))} />
                : <span className="min-w-0 flex-1">{titles[text] ?? text}</span>}
              <Button variant="outline" onClick={() => void accept(text).catch(() => {})}>Accept task</Button>
              <Button variant="outline" onClick={() => setEditing(editing === text ? undefined : text)}>Edit</Button>
              <Button variant="ghost" onClick={() => facts.decline(text)}>Decline</Button>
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
      <h2 className="text-xl font-semibold">From meetings <span className="text-sm font-normal text-muted-foreground">{facts.meetings.length}</span></h2>
      {facts.meetings.map(({ note, quotes }) => (
        <div key={note.id} className="flex min-h-row flex-wrap items-center justify-between gap-2 border-b border-border">
          <Link className="rounded-sm text-primary underline" to={`/notes/${note.id}`}>{note.title}, {shortDate(note.date)}</Link>
          <span className="text-sm text-muted-foreground">{quotes.length} {quotes.length === 1 ? 'task' : 'tasks'} · {quotes.map((quote) => `${quote.speaker}, ${clock(quote.at)}`).join(' · ')}</span>
        </div>
      ))}
    </section>
  )
}
