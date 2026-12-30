import { t } from '@/features/circleai/i18n'
import type { NoteType } from './api'

/** Who can open a note, read from the note itself: with no project only its recorder (and the other person of a 1:1). */
export function visibilityOf(note: { type: NoteType; project_id: string | null }) {
  if (note.type === 'one_to_one') {
    return { shared: false, label: t('Only the 2 people'), hint: t('A 1:1 is private to its 2 people.') }
  }
  if (note.type === 'voice_memo' || !note.project_id) {
    return { shared: false, label: t('Only you'), hint: t('Only you can see this note, its transcript and its audio.') }
  }
  return { shared: true, label: t('Project members'), hint: t('Everyone who can open the project. Guests never see transcripts or audio.') }
}
