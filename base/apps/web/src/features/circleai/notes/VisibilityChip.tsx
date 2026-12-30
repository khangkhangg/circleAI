import { LockIcon, UsersIcon } from '../shell/icons'
import type { NoteType } from './api'
import { visibilityOf } from './visibility'

export function VisibilityChip({ note }: { note: { type: NoteType; project_id: string | null } }) {
  const { shared, label, hint } = visibilityOf(note)
  const Icon = shared ? UsersIcon : LockIcon
  return (
    <span
      title={hint}
      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-hover px-2 text-xs font-medium whitespace-nowrap text-muted-foreground"
    >
      <Icon />
      {label}
    </span>
  )
}
