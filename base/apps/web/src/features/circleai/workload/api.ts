import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { plainFailure } from '../components/failure'
import { ai } from '../work/api'
import type { Range, Unit } from './model'

export interface Objectives { total: number; on_track: number; at_risk: number; achieved: number; avg_progress: number | null }
export interface Person { id: string; name: string }
export interface MemberLoad {
  user: Person; capacity: number; load: number; done: number; overdue: number; blocked: number
  features_done: number; objectives: Objectives; trend: { from: string; load: number; done: number }[]
}
export interface Team { unit: Unit; period: Range; from: string; to: string; members: MemberLoad[] }
export interface WorkTask { id: string; title: string; project_id: string; due: string; points: number; blocked: boolean; version: number | null }
export interface KeyResultRow { objective: { name: string }; id: string; name: string; percent: number | null; state: string; reason: string | null }
export interface Feature { id: string; title: string; project_id: string; done: string }
export interface MemberDetail extends Omit<MemberLoad, 'features_done' | 'trend'> {
  unit: Unit; weeks: { week: string; tasks: WorkTask[] }[]; key_results: KeyResultRow[]
  features_done: Feature[]; features_by_month: Record<string, number>
}
export interface Settings { unit: Unit; default_week: number; set: string[]; capacity: Record<string, number> }

const key = (workspaceId: string, ...rest: unknown[]) => ['circleai', 'workload', workspaceId, ...rest]
const query = (values: Record<string, string>) => new URLSearchParams(Object.entries(values).filter(([, v]) => v)).toString()

export const useWorkload = (workspaceId: string, params: { period: Range; from: string; project_id: string }, enabled = true) =>
  useQuery({ queryKey: key(workspaceId, 'team', params), enabled, retry: false, queryFn: () => ai<Team>(`${workspaceId}/workload?${query(params)}`) })

export const useWorkloadMember = (workspaceId: string, userId: string, params: { period: Range; from: string; project_id: string }) =>
  useQuery({ queryKey: key(workspaceId, 'member', userId, params), retry: false, queryFn: () => ai<MemberDetail>(`${workspaceId}/workload/member/${userId}?${query(params)}`) })

export const useWorkloadSettings = (workspaceId: string, enabled = true) =>
  useQuery({ queryKey: key(workspaceId, 'settings'), enabled, retry: false, queryFn: () => ai<Settings>(`${workspaceId}/workload/settings`) })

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
  useWrite<{ capacities: { user_id: string; amount: number }[] }>(workspaceId, () => 'workload/capacity')
export const useSetUnit = (workspaceId: string) => useWrite<{ unit: Unit }>(workspaceId, () => 'workload/settings')
export const useSetEstimate = (workspaceId: string) =>
  useWrite<{ task_id: string; estimate: number | null }>(workspaceId, (body) => `tasks/${body.task_id}/estimate`)
