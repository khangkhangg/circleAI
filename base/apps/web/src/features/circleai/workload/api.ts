import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { plainFailure } from '../components/failure'
import { ai } from '../work/api'
import type { Band, Range, Unit } from './model'

export interface Objectives { total: number; on_track: number; at_risk: number; achieved: number; avg_progress: number | null }
export interface Person { id: string; name: string }
export interface MemberLoad {
  band?: Band
  user: Person; capacity: number; load: number; done: number; overdue: number; blocked: number; uncounted?: number
  features_done: number; objectives: Objectives; trend: { from: string; load: number; done: number }[]
}
/** One row of a project's load: numbers for yourself and for leads, only a band for a teammate. */
export type LoadEntry = Pick<MemberLoad, 'user' | 'band'> & Partial<Pick<MemberLoad, 'load' | 'capacity' | 'uncounted'>>
export interface Team { truncated?: boolean; total_projects?: number; left_out?: string[]; unit: Unit; period: Range; from: string; to: string; members: MemberLoad[] }
export interface WorkTask { id: string; title: string; project_id: string; due: string; points: number; blocked: boolean; version: number | null }
export interface KeyResultRow { objective: { name: string }; id: string; name: string; percent: number | null; state: string; reason: string | null }
export interface Feature { id: string; title: string; project_id: string; done: string }
export interface MemberDetail extends Omit<MemberLoad, 'features_done' | 'trend'> {
  unit: Unit; days?: { date: string; points: number }[]; weeks: { week: string; tasks: WorkTask[] }[]; key_results: KeyResultRow[]
  features_done: Feature[]; features_by_month: Record<string, number>; tasks?: DrillTask[]
}
export interface Settings { unit: Unit; default_week: number; set: string[]; capacity: Record<string, number> }

const key = (workspaceId: string, ...rest: unknown[]) => ['circleai', 'workload', workspaceId, ...rest]
const query = (values: Record<string, string>) => new URLSearchParams(Object.entries(values).filter(([, v]) => v)).toString()

export const useWorkload = (workspaceId: string, params: { period: Range; from: string; project_id: string; team: string; rev?: string; touched?: string }, enabled = true) => {
  const client = useQueryClient()
  // rev stays out of the key: a new rev would fetch before the PATCH lands, and the invalidation after it fetches again
  return useQuery({ queryKey: key(workspaceId, 'team', { ...params, rev: '' }), enabled, retry: false,
    // UF20: the week strip reads the same endpoint, so its rows stand in until this read lands
    placeholderData: (previous) => previous ?? (params.period === 'week' && !params.from && !params.rev && !params.touched
      ? client.getQueryData<Team>(key(workspaceId, 'week', params.team, params.project_id)) : undefined), queryFn: () => ai<Team>(`${workspaceId}/workload?${query(params)}`) })
}

export const useWorkloadMember = (workspaceId: string, userId: string, params: { period: Range; from: string; project_id: string; filter: string }) =>
  useQuery({ queryKey: key(workspaceId, 'member', userId, params), retry: false, queryFn: () => ai<MemberDetail>(`${workspaceId}/workload/member/${userId}?${query(params)}`) })

export const useWorkloadSettings = (workspaceId: string, enabled = true) =>
  useQuery({ queryKey: key(workspaceId, 'settings'), enabled, retry: false, queryFn: () => ai<Settings>(`${workspaceId}/workload/settings`) })

/** The strip fetch sent by the optimistic edit has no data under its key yet, so a plain invalidate would join it and keep its pre-PATCH answer: cancel it first. */
export async function refreshLoad(client: QueryClient, workspaceId: string) {
  const queryKey = ['circleai', 'workload', workspaceId]
  await client.cancelQueries({ queryKey })
  await client.invalidateQueries({ queryKey })
}

function useWrite<B extends object>(workspaceId: string, path: (body: B) => string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: B) => ai<unknown>(`${workspaceId}/${path(body)}`, 'PUT', body),
    onSuccess: () => void client.invalidateQueries({ queryKey: ['circleai', 'workload', workspaceId] }),
    onError: (error: Error) => toast.error(plainFailure(error), { duration: Infinity, closeButton: true }),
  })
}

export const useSetCapacity = (workspaceId: string) =>
  useWrite<{ user_id: string; amount: number }>(workspaceId, (body) => `workload/capacity/${body.user_id}`)
export const useSetCapacities = (workspaceId: string) =>
  useWrite<{ capacities: { user_id: string; amount: number | null }[] }>(workspaceId, () => 'workload/capacity')
export const useSetUnit = (workspaceId: string) => useWrite<{ unit: Unit }>(workspaceId, () => 'workload/settings')
export const useSetEstimate = (workspaceId: string) =>
  useWrite<{ task_id: string; estimate: number | null }>(workspaceId, (body) => `tasks/${body.task_id}/estimate`)

export interface DrillTask { id: string; title: string; project_id: string; project: string; due: string; points: number; blocked: boolean; version: number | null }
export interface TeamRef { id: string; name: string; member_count: number }
export interface ObjectiveCell { user_id: string; state: string; percent: number | null }
export interface ObjectiveRow { objective_id: string; title: string; members: ObjectiveCell[] }
export interface Suggestion { from_user: string; to_user: string; task_ids: string[]; points: number; from_before: number; from_after: number; to_before: number; to_after: number; reason: string; reason_key?: string; reason_args?: Record<string, string | number> }
export interface Applied { apply_id: string | null; moved: string[]; failed: string[] }

export const useWorkloadTeams = (workspaceId: string, enabled = true) =>
  useQuery({ queryKey: key(workspaceId, 'teams'), enabled, retry: false, queryFn: () => ai<{ teams: TeamRef[] }>(`${workspaceId}/workload/teams`) })

export const useWorkloadObjectives = (workspaceId: string, params: { period: Range; from: string; team: string }, enabled = true) =>
  useQuery({ queryKey: key(workspaceId, 'objectives', params), enabled, retry: false, queryFn: () => ai<{ objectives: ObjectiveRow[] }>(`${workspaceId}/workload/objectives?${query(params)}`) })

export const useRebalance = (workspaceId: string, params: { period: Range; from: string; team: string }, enabled = true) =>
  useQuery({ queryKey: key(workspaceId, 'rebalance', params), enabled, retry: false, queryFn: () => ai<{ suggestions: Suggestion[]; blocked?: { user_id: string; reason: 'due_soon' | 'blocked' | 'no_room' }[]; blocked_reason?: 'due_soon' | 'blocked' | 'no_room' | null }>(`${workspaceId}/workload/rebalance?${query(params)}`) })

export const rebalanceApply = (workspaceId: string, body: { from_user: string; to_user: string; task_ids: string[] }) =>
  ai<Applied>(`${workspaceId}/workload/rebalance/apply`, 'POST', body)

export const rebalanceUndo = (workspaceId: string, applyId: string) =>
  ai<{ apply_id: string; restored: string[]; skipped?: { task_id: string; reason: string }[]; failed: string[] }>(`${workspaceId}/workload/rebalance/undo`, 'POST', { apply_id: applyId })

export const useDismissNotice = (workspaceId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (noticeId: string) => ai(`${workspaceId}/workload/notices/${noticeId}/read`, 'POST', {}),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: key(workspaceId, 'notices') }),
    onError: (error: Error) => toast.error(plainFailure(error)),
  })
}
