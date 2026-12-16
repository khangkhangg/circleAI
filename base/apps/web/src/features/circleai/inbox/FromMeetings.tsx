import { Link } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { AiBadge, StatusBadge } from '../components/labels'
import { useDecide, useInbox } from './api'
import { firstName, fromMeetings, shortDay } from './words'
import { useCurrentUser } from '@/features/auth/api'
import { QuoteIcon, UndoIcon } from '../shell/icons'
import { t } from '@/features/circleai/i18n'
import { undoEnded } from './undoEnded'
import { plainFailure } from '../components/failure'

/** The first group of Tasks-mytasks-default-1440. */
export function FromMeetings() {
  const { workspace } = useWorkspace()
  const inbox = useInbox(workspace.id, true).data // only the applied tab is checked for an ended Undo
  const decide = useDecide(workspace.id)
  const me = useCurrentUser().data?.id
  const items = fromMeetings(inbox?.applied ?? [], new Date().toLocaleDateString('en-CA'))
  if (!items.length) return null
  return (
    <section aria-label={t('From meetings this week')}>
      <h2 className="border-b border-border py-2 text-xl font-semibold">{t('From meetings this week')} <span className="text-sm font-normal text-muted-foreground">{items.length}</span></h2>
      {items.map((item) => (
        <div key={item.id} className="flex flex-col items-start gap-2 border-b border-border px-3 py-3">
          <Link to={`/tasks/${item.task_id}`} className="hover:underline">{item.title}</Link>
          <div className="flex flex-wrap items-center gap-3">
            {item.state === 'applied' ? <AiBadge>{t('Applied by AI')}</AiBadge> : <StatusBadge kind="accepted" />}
            {item.quote && item.note ? <Link to={`/notes/${item.note.id}`} className="inline-flex items-center gap-1 rounded-md bg-hover px-2 text-xs text-muted-foreground hover:underline"><QuoteIcon className="size-3" />{item.quote.person_id && item.quote.person_id === me ? t('You') : firstName(item.quote.speaker)}, {shortDay(item.note.date)}</Link> : null}
            <span className="tabular-nums">{item.due ? shortDay(item.due) : t('No date')}</span>
            {item.undo_ended ? <span className="text-sm text-muted-foreground">{undoEnded(item.undo_ended)}</span>
              : <Button variant="ghost" disabled={decide.isPending} onClick={() => decide.mutate({ id: item.id, action: 'undo' }, { onError: (error) => toast.error(plainFailure(error)) })}><UndoIcon />{t('Undo')}</Button>}
          </div>
        </div>
      ))}
    </section>
  )
}
