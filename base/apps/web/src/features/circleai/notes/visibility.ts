import { t } from '@/features/circleai/i18n'
import type { NoteType } from './api'

/** Who can open a note, read from the note itself: with no project only its recorder (and the other person of a 1:1). */
export function visibilityOf(note: { type: NoteType; project_id: string | null; shared?: 'workspace' | null }) {
  if (note.shared === 'workspace') return { shared: true, label: t('Whole workspace'), hint: t('Every member can open it. Guests never see transcripts or audio.') }
  if (note.type === 'one_to_one') {
    return { shared: false, label: t('Only the 2 people'), hint: t('A 1:1 is private to its 2 people.') }
  }
  if (note.type === 'voice_memo' || !note.project_id) {
    return { shared: false, label: t('Only you'), hint: t('Only you can see this note, its transcript and its audio.') }
  }
  return { shared: true, label: t('Project members'), hint: t('Everyone who can open the project. Guests never see transcripts or audio.') }
}

export type Level = 'me' | 'project' | 'workspace'
const RANK: Record<Level, number> = { me: 0, project: 1, workspace: 2 }
export const widens = (from: Level, to: Level) => RANK[to] > RANK[from]

/** The words of the question for a change to `to`. */
export function widenWords(to: Level, name: string, workspaceName: string) {
  if (to === 'workspace') return { title: t('Share with the whole workspace?'), body: t('Every member of {name} will see this note, its transcript and its audio. Guests will not.', { name: workspaceName }), action: t('Share with everyone') }
  if (to === 'project') return { title: t('Share with project members?'), body: t('Everyone who can open {name} will see this note. Guests will not see its transcript or audio.', { name }), action: t('Share') }
  return { title: t('Make this note private?'), body: t('Only the person who recorded it can open it. People who could see it now will lose access.'), action: t('Make private') }
}
