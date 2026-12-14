import { Link } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { AiBadge, StatusBadge } from '../components/labels'
import { useDecide, useInbox } from './api'
import { fromMeetings, shortDay } from './words'

/** The first group of Tasks-mytasks-default-1440. */
export function FromMeetings() {
  const { workspace } = useWorkspace()
  const inbox = useInbox(workspace.id, true).data // only the applied tab is checked for an ended Undo
  const decide = useDecide(workspace.id)
  const items = fromMeetings(inbox?.applied ?? [], new Date().toLocaleDateString('en-CA'))
  if (!items.length) return null
  return (
    <section aria-label="From meetings this week" className="px-4 pb-4">
      <h2 className="border-b border-border py-1 text-sm font-medium">From meetings this week <span className="text-muted-foreground">{items.length}</span></h2>
      {items.map((item) => (
        <div key={item.id} className="flex min-h-row flex-wrap items-center gap-3 border-b border-border px-2">
          <Link to={`/tasks/${item.task_id}`} className="min-w-40 flex-1 hover:underline max-md:basis-full max-md:pt-2">{item.title}</Link>
          {item.state === 'applied' ? <AiBadge>Applied by AI</AiBadge> : <StatusBadge kind="accepted" />}
          <span className="text-sm text-muted-foreground tabular-nums">{item.due ? shortDay(item.due) : 'No date'}</span>
          {item.undo_ended ? <span className="text-sm text-muted-foreground">{item.undo_ended}</span>
            : <Button variant="ghost" disabled={decide.isPending} onClick={() => decide.mutate({ id: item.id, action: 'undo' }, { onError: (error) => toast.error(error.message) })}>Undo</Button>}
        </div>
      ))}
    </section>
  )
}
