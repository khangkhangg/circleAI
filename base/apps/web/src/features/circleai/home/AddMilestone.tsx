import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCreateMilestone } from '@/features/tasks/api/milestones'
import { t } from '@/features/circleai/i18n'
import { plainFailure } from '../components/failure'
import { dateFromInput } from '../work/work'

type Pending = { key: number; name: string; done: boolean }

/** Add milestone: the row shows at once with a pending look, the server answer replaces it, a failure removes it and puts the typed text back. */
export function AddMilestone({ workspaceId, projectId, existing }: { workspaceId: string; projectId: string; existing: string[] }) {
  const create = useCreateMilestone(workspaceId, projectId)
  const [text, setText] = useState('')
  const [pending, setPending] = useState<Pending[]>([])
  const key = useRef(0)
  // a saved row stays until the refreshed list holds the real one, so the list never blinks
  const seen = existing.join('\n')
  useEffect(() => {
    setPending((rows) => {
      const next = rows.filter((row) => !(row.done && seen.split('\n').includes(row.name)))
      return next.length === rows.length ? rows : next
    })
  }, [seen])
  const add = (name: string) => {
    const mine = ++key.current
    setPending((rows) => [...rows, { key: mine, name, done: false }])
    create.mutateAsync({ name, target_at: dateFromInput('') }).then(
      () => setPending((rows) => rows.map((row) => (row.key === mine ? { ...row, done: true } : row))),
      (error) => {
        setPending((rows) => rows.filter((row) => row.key !== mine))
        setText((now) => now || name)
        toast.error(plainFailure(error), { duration: Infinity, closeButton: true })
      },
    )
  }
  return (
    <>
      {pending.map((row) => (
        <div key={row.key} aria-busy={!row.done} data-pending className="flex min-h-row items-center gap-3 border-b border-border px-2 text-muted-foreground">
          <span className="min-w-0 flex-1 truncate">{row.name}</span>
          {row.done ? null : <span className="text-xs">{t('Adding...')}</span>}
        </div>
      ))}
      <form
        className="flex min-h-row items-center gap-2 border-b border-border px-2"
        onSubmit={(event) => {
          event.preventDefault()
          if (!text.trim()) return
          add(text.trim())
          setText('')
        }}
      >
        <Input name="title" aria-label={t('Add milestone')} placeholder={t('Add milestone')} value={text} onChange={(event) => setText(event.target.value)} />
        <Button type="submit" variant="outline">{t('Add')}</Button>
      </form>
    </>
  )
}
