import { useContext } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useWorkspace, WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { ai } from '../work/api'

export interface Provider { provider: string; base_url: string; model: string; embedding?: string; has_key: boolean; remote: boolean; name: string | null }
export interface Mail { has_key: boolean; from: string; app_url: string; environment: boolean; ready: boolean; base?: 'set' | 'not_allowed' | 'failed' | null }
export interface Workspace {
  logo: string | null; licence: string; max_upload_mb?: number; audio_days?: number | null; delete_clips?: boolean
  export_by?: 'nobody' | 'owner' | 'admins'; ffmpeg?: boolean; audio_kept?: number
}

export function useSettings<T>(what: 'ai' | 'email' | 'voice' | 'workspace') {
  const { workspace } = useWorkspace()
  return useQuery({ queryKey: ['circleai', 'settings', workspace.id, what], queryFn: () => ai<T>(`${workspace.id}/settings/${what}`), retry: false })
}

export function useSave<T>(what: string, method: 'PUT' | 'POST' = 'PUT') {
  const { workspace } = useWorkspace()
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: object) => ai<T>(`${workspace.id}/settings/${what}`, method, body),
    onSuccess: () => method === 'PUT' ? client.invalidateQueries({ queryKey: ['circleai'] }) : undefined,
  })
}

/** The privacy line as the workspace's own settings make it; nothing until known. */
export function usePrivacy() {
  const workspace = useContext(WorkspaceContext)?.workspace
  const data = useQuery({
    queryKey: ['circleai', 'privacy', workspace?.id], enabled: !!workspace, retry: false,
    queryFn: () => ai<{ line?: string; remote?: boolean }>(`${workspace!.id}/privacy`),
  }).data
  return { text: data?.line, warning: data?.remote }
}
