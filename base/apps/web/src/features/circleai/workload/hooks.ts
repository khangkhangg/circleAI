import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/api'
import { t } from '@/features/circleai/i18n'
import { ai } from '../work/api'

export interface Load { truncated?: boolean; total_projects?: number; left_out?: string[];
  unit: 'points' | 'hours'
  members: { user: { id: string; name: string }; capacity: number; load: number; overdue: number }[]
}

export const unitWord = (unit: Load['unit']) => (unit === 'hours' ? t('h') : t('pts'))

export function useWeekLoad(workspaceId: string, enabled = true, team = '', projectId = '') {
  return useQuery({
    queryKey: ['circleai', 'workload', workspaceId, 'week', team, projectId],
    queryFn: () => ai<Load>(`${workspaceId}/workload?period=week${team ? `&team=${encodeURIComponent(team)}` : ''}${projectId ? `&project_id=${encodeURIComponent(projectId)}` : ''}`),
    enabled,
    retry: false,
    placeholderData: keepPreviousData,
  })
}

export interface HelpRequest { id: string; from_user: string; task_id: string; message: string; status: string }
export interface Notice { id: string; text: string }

/** Open help requests sent to this person, and the notices about their own requests. */
export function useHelp(workspaceId: string) {
  const me = useCurrentUser().data?.id
  const requests = useQuery({
    queryKey: ['circleai', 'workload', workspaceId, 'help'],
    queryFn: () => ai<{ received: HelpRequest[] }>(`${workspaceId}/workload/help-requests`),
    retry: false,
  }).data?.received?.filter((one) => one.status === 'open' && one.from_user !== me) ?? []
  const notices = useQuery({
    queryKey: ['circleai', 'workload', workspaceId, 'notices'],
    queryFn: () => ai<{ notices: Notice[] }>(`${workspaceId}/workload/notices`),
    retry: false,
  }).data?.notices ?? []
  return { requests, notices }
}

