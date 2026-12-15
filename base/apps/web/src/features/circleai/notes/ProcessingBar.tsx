import { useNavigate } from 'react-router'
import { useCurrentUser } from '@/features/auth/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { RecordingBar } from '../components/states'
import { useNotes } from './api'
import { t, tn } from '@/features/circleai/i18n'

/** Record-processing board: a bar above the page while your own note is being made. */
export function ProcessingBar() {
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const me = useCurrentUser().data?.id
  const note = useNotes(workspace.id).data?.notes.find((item) => item.created_by === me && (item.state === 'queued' || item.state === 'running'))
  if (!note) return null
  return <RecordingBar state="processing" eta={note.minutes_left ? t('About {minutes_left} left', { minutes_left: tn(note.minutes_left, '{count} minute', '{count} minutes') }) : note.title} onOpen={() => navigate(`/notes/${note.id}`)} />
}
