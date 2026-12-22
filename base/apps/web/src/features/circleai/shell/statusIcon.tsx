import type { StatusCategory } from '@/features/tasks/api/models'
import { BlockedIcon, DoneIcon, ProgressIcon, QaIcon, ReopenedIcon, TodoIcon } from './icons'

export function statusIcon(category: StatusCategory | undefined, name?: string) {
  // the quality kit's own shapes, as the Quality boards draw them
  if (name?.toLowerCase() === 'in qa') return <QaIcon />
  if (name?.toLowerCase() === 'reopened') return <ReopenedIcon />
  if (category === 'started') return <ProgressIcon />
  if (category === 'completed') return <DoneIcon />
  if (category === 'cancelled' || category === 'duplicate') return <BlockedIcon />
  return <TodoIcon />
}
