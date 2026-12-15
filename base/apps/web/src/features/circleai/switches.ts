import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import { ai } from './work/api'

export const SWITCHES = [
  { key: 'decisions', label: 'Decisions', description: 'What was decided, why, and what followed' },
  { key: 'context', label: 'Context', description: 'The rules and words a project works by' },
  { key: 'task_links', label: 'Task links', description: 'What blocks what, on tasks, Work and Roadmap' },
  { key: 'my_tasks', label: 'Short My tasks', description: 'Meeting work and open tasks by project. Off shows filters, display options, search and views' },
  { key: 'english', label: 'English screen text', description: 'Off shows every CircleAI screen in Vietnamese' },
] as const

export type Switch = (typeof SWITCHES)[number]['key']

/** The CircleAI features this workspace turned off. All are on until the service says otherwise. */
export function useSwitches(workspaceId: string): { off: readonly string[]; known: boolean } {
  const found = useQuery({ queryKey: ['circleai', 'switches', workspaceId], queryFn: () => ai<{ off?: string[] }>(`${workspaceId}/features`), enabled: Boolean(workspaceId), retry: false, staleTime: 60_000 })
  return { off: found.data?.off ?? [], known: !found.isPending }
}

export const useOff = (workspaceId: string) => useSwitches(workspaceId).off

export function useSwitch(workspaceId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: { feature: Switch; on: boolean }) => ai(`${workspaceId}/features`, 'PUT', body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['circleai', 'switches'] }),
  })
}
