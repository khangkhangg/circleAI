import type { StatusCategory } from '@/features/tasks/api/models'
import { BlockedIcon, DoneIcon, ProgressIcon, TodoIcon } from './icons'

export function statusIcon(category: StatusCategory | undefined) {
  if (category === 'started') return <ProgressIcon />
  if (category === 'completed') return <DoneIcon />
  if (category === 'cancelled' || category === 'duplicate') return <BlockedIcon />
  return <TodoIcon />
}
