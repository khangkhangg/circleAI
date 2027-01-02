import { Pill } from '@/components/common/Pill'
import { LockIcon, UsersIcon } from '../shell/icons'
import type { NoteType } from './api'
import { visibilityOf } from './visibility'

export function VisibilityChip({ note }: { note: { type: NoteType; project_id: string | null } }) {
  const { shared, label, hint } = visibilityOf(note)
  const Icon = shared ? UsersIcon : LockIcon
  return (
    <Pill title={hint}>
      <Icon />
      {label}
    </Pill>
  )
}
