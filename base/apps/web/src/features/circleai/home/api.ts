import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ai } from '../work/api'

export interface ScopeLine { id: string; title: string; in_scope: number; moved_to: string | null; created_at: string; history: { what: string; note: string | null; by_name: string; at: string }[] }
export interface DateChange { milestone_id: string; old_date: string | null; new_date: string | null; by_name: string; at: string }

export function useHome(workspaceId: string, projectId: string) {
  return useQuery({ queryKey: ['circleai', 'home', workspaceId, projectId], queryFn: () => ai<{ scope: ScopeLine[]; dates: DateChange[]; can_edit: boolean }>(`${workspaceId}/projects/${projectId}/home`), retry: false })
}

export function useHomeAction(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ path, method = 'POST', body }: { path: string; method?: string; body: object; quick?: boolean }) => ai(`${workspaceId}/projects/${projectId}/${path}`, method, body),
    // quick: the caller needs the answer now, not after the lists have refetched
    onSuccess: (_data, { quick }) => {
      const refetch = queryClient.invalidateQueries({ predicate: (query) => query.queryKey.includes('home') || query.queryKey.includes('milestones') })
      return quick ? undefined : refetch
    },
  })
}
