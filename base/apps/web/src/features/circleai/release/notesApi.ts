import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { t } from '@/features/circleai/i18n'

export type NoteKind = 'new' | 'improved' | 'fixed' | 'security'
export type NoteStatus = 'draft' | 'in_review' | 'published' | 'archived'
export interface NoteItem { id: string; position: number; kind: NoteKind; text_en: string; text_vi: string; ai_drafted: boolean }
export interface Note {
  id: string; release_id: string; slug: string; version: string; status: NoteStatus
  title_en: string; title_vi: string; summary_en: string; summary_vi: string
  items: NoteItem[]; image: { id: string; alt_en: string; alt_vi: string } | null
  published_at: string | null; updated_at: string | null; missing_vi: boolean
}
export interface NoteEdit {
  title_en: string; title_vi: string; summary_en: string; summary_vi: string
  image_alt_en: string; image_alt_vi: string
  items: { kind: NoteKind; text_en: string; text_vi: string }[]
}

// The contract paths (/api/projects/{id}/release-notes) sit outside the /ai/workspaces prefix that work/api uses.
async function call<T>(url: string, method = 'GET', body?: object): Promise<T> {
  const response = await fetch(url, {
    method, credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!response.ok) {
    const failure = (await response.json().catch(() => null)) as { error?: string } | null
    throw new Error(failure?.error ?? t('The CircleAI service cannot be reached'))
  }
  return (await response.json()) as T
}

const base = (projectId: string) => `/api/projects/${projectId}/release-notes`

export function useNotes(projectId: string) {
  return useQuery({
    queryKey: ['circleai', 'release-notes', projectId], retry: false,
    queryFn: () => call<{ items: Note[] }>(base(projectId)),
  })
}

export function useNoteAction(projectId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ rest = '', method, body }: { rest?: string; method: 'POST' | 'PATCH'; body?: object }) =>
      call<Note>(base(projectId) + rest, method, body ?? {}),
    onSuccess: () => client.invalidateQueries({ queryKey: ['circleai', 'release-notes', projectId] }),
  })
}
