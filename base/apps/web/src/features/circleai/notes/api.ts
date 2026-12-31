import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Item } from '../inbox/api'
import { toast } from 'sonner'
import { ai } from '../work/api'
import { t, lazy } from '@/features/circleai/i18n'

export type NoteType = 'meeting' | 'one_to_one' | 'voice_memo'
export const TYPE_LABEL: Record<NoteType, string> = lazy(() => ({ meeting: t('Meeting'), one_to_one: '1:1', voice_memo: 'Voice memo' }))
export type NoteState = 'uploading' | 'queued' | 'running' | 'done' | 'failed' | 'not_transcribed'

export interface NoteSummary { id: string; title: string; type: NoteType; project_id: string | null; shared?: 'workspace' | null; created_at: string; state: NoteState; created_by: string; people: number; tasks?: number; to_decide?: number; drafts?: number; seconds?: number | null; names?: string[]; minutes_left?: number; no_model?: boolean }
export interface Line { seq: number; speaker: string; start: number; end: number; text: string }
export interface Note extends NoteSummary {
  second_person: string | null
  error: string | null
  held: boolean
  stage?: string | null
  names_confirmed: boolean
  heard_by?: string | null
  audio_deleted?: boolean
  can_name: boolean
  lines: Line[]
  voices: Record<string, { name: string; person_id: string | null; confirmed_by: string }>
  suggested: string[]
  summary?: string | null
  items?: Item[]
}
export interface Said { note_id: string; seq: number; speaker: string; start: number; text: string; title: string }

export function useNotes(workspaceId: string, projectId?: string) {
  return useQuery({
    queryKey: ['circleai', 'notes', workspaceId, projectId ?? ''],
    queryFn: () => ai<{ notes: NoteSummary[] }>(`${workspaceId}/notes${projectId ? `?project=${projectId}` : ''}`),
    retry: false,
    refetchInterval: (query) => (query.state.data?.notes?.some((note) => note.state === 'queued' || note.state === 'running') ? 5000 : false),
  })
}

export function useNote(workspaceId: string, noteId: string) {
  return useQuery({
    queryKey: ['circleai', 'note', workspaceId, noteId],
    queryFn: () => ai<Note>(`${workspaceId}/notes/${noteId}`),
    // a slow server can fail the first load, and a refusal is not worth asking again
    retry: (count, error) => count < 1 && ![403, 404].includes((error as Error & { status?: number }).status ?? 0),
    refetchInterval: (query) => (['uploading', 'queued', 'running'].includes(query.state.data?.state ?? '') ? 2000 : false),
  })
}

export function useNoteAction(workspaceId: string, noteId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ path, method = 'POST', body = {} }: { path: string; method?: string; body?: object }) => ai(`${workspaceId}/notes/${noteId}/${path}`, method, body),
    // the button waits for this note only, and the other lists load behind it
    onSuccess: (_, { path, body }) => {
      void queryClient.invalidateQueries({ queryKey: ['circleai'] })
      // names show from what was sent: loading the note again takes as long as saving them on a slow server
      if (path === 'names') {
        const names = (body as { names: Note['voices'] }).names
        queryClient.setQueryData<Note>(['circleai', 'note', workspaceId, noteId], (old) => old && { ...old, names_confirmed: true, voices: { ...old.voices, ...names } })
        return
      }
      return queryClient.invalidateQueries({ queryKey: ['circleai', 'note', workspaceId, noteId] }, { cancelRefetch: false })
    },
  })
}

export function useSaid(workspaceId: string, words: string) {
  return useQuery({ queryKey: ['circleai', 'said', workspaceId, words], queryFn: () => ai<{ lines: Said[] }>(`${workspaceId}/search?q=${encodeURIComponent(words)}`), enabled: words.trim().length > 1, retry: false })
}

/** A project's docs live in its linked teamspace, so without one a new doc would land in General. */
export const sayNoDocSpace = (projectId: string, navigate: (to: string) => void) => toast.error(t('This project has no doc space. Link one in project settings, under Docs.'), {
  action: { label: t('Open settings'), onClick: () => navigate(`/tasks/projects/${projectId}/settings/docs`) },
})
