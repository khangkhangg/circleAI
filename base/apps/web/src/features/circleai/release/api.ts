import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ai } from '../work/api'

export interface BurnupPoint { day: string; scope: number; done: number }

export interface Attention { kind: 'bug' | 'test' | 'requirement'; label: string; title: string; task_id: string | null; days: number; detail: string }
export interface Verdict { state: 'ready' | 'at_risk' | 'not_ready'; pass: number; total: number; fail: number; wait: number; reason: string }
export interface Tests {
  found: boolean; build?: string | null; matrix_id?: string | null; at?: string; pass_rate?: number | null; cases?: number; passed?: number; blocked?: number
  previous?: { build: string; rate: number | null } | null; trend?: number[]
}
export type ReleaseStatus = 'planned' | 'shipped' | 'cancelled'

export interface Quality {
  tracking: boolean
  bugs?: { open: number; by_severity: Record<string, number>; oldest_days: number | null; opened_week: number; closed_week: number }
  tests?: Tests
  risks?: { found: boolean; open_high: number; risk_id: string | null }
  requirements?: { total: number; covered: number; uncovered: number }
  burnup?: BurnupPoint[]
  attention?: Attention[]
  verdict?: Verdict
}
export interface Check { key: string; title: string; state: 'pass' | 'fail' | 'wait' | 'na'; value: string; detail: string; manual?: boolean }
export interface Signer { user_id: string; name: string; role: string; state: 'go' | 'no_go' | 'pending'; at: string | null; me: boolean }
export interface PastRelease { decision_id: string; verdict: 'go' | 'no_go'; at: string; title: string; why: string | null; evidence?: { build?: string; verdict?: { pass: number; total: number }; signers?: { name: string; state: string }[] } | null }
export interface Blocker { kind: 'bug' | 'test' | 'requirement'; title: string; label?: string; days: number; detail: string; owner: { id: string; name: string } | null }
export interface Release extends Quality {
  release?: { id: string; name: string; launch_date: string | null; status: ReleaseStatus } | null
  outside?: string[]
  project: string; launch: string | null; checked_at: string; blockers: Blocker[]
  checks: Check[]; signers: Signer[]; custom_signers: boolean; saved_build: string; red: number; go_ok: boolean; go_label: string | null
  no_go_ok: boolean; can_record: boolean; can_set_signers: boolean; can_sign: boolean; past: PastRelease[]
  summary: { week: string; lines: string[] } | null; members: { id: string; name: string }[]
}

const path = (workspaceId: string, projectId: string, rest: string) => `${workspaceId}/projects/${projectId}/${rest}`

/** The cheap flag: is Quality tracking on for this project (shows the Release tab). */
export function useQualityOn(workspaceId: string, projectId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ['circleai', 'quality-flag', workspaceId, projectId], enabled: enabled && !!projectId, retry: false, staleTime: 60_000,
    queryFn: () => ai<{ tracking: boolean }>(path(workspaceId, projectId!, 'quality?flag=1')),
  }).data?.tracking === true
}

/** A task write makes the service counts old: the next quality or release read skips the service's 60 s cache. */
let wantFresh = false
export function useQualityRefresh(workspaceId: string, projectId: string) {
  const client = useQueryClient()
  return () => {
    wantFresh = true
    void client.invalidateQueries({ predicate: (query) => query.queryKey[0] === 'circleai' && (query.queryKey[1] === 'quality' || query.queryKey[1] === 'release') && query.queryKey[2] === workspaceId && query.queryKey[3] === projectId })
  }
}

const freshFlag = () => (wantFresh ? ((wantFresh = false), '?fresh=1') : '')

export function useQuality(workspaceId: string, projectId: string, enabled = true) {
  return useQuery({
    queryKey: ['circleai', 'quality', workspaceId, projectId], enabled, retry: false,
    queryFn: () => ai<Quality>(path(workspaceId, projectId, 'quality') + freshFlag()),
  })
}

export function useRelease(workspaceId: string, projectId: string, enabled = true, releaseId?: string) {
  return useQuery({ queryKey: ['circleai', 'release', workspaceId, projectId, releaseId ?? ''], retry: false, enabled, queryFn: () => ai<Release>(path(workspaceId, projectId, 'release') + freshFlag() + (releaseId ? `${freshFlag() ? '&' : '?'}release=${releaseId}` : '')) })
}

export function useReleaseAction(workspaceId: string, projectId: string) {
  const client = useQueryClient()
  const refresh = useQualityRefresh(workspaceId, projectId)
  return useMutation({
    mutationFn: ({ action, body }: { action: 'sign' | 'signers' | 'check' | 'record' | 'build' | 'nudge'; body: object }) =>
      ai<{ ok?: boolean }>(path(workspaceId, projectId, `release/${action}`), 'POST', body),
    onSuccess: () => {
      refresh() // a new build or tick must skip the service's cache, or the page shows the old build until reload
      return client.invalidateQueries({ predicate: (query) => query.queryKey.includes('release') || query.queryKey.includes('quality') || query.queryKey.includes('decisions') })
    },
  })
}

export interface ReleaseRecord { id: string; name: string; launch_date: string | null; status: ReleaseStatus; label: string | null; milestone_ids: string[] }
export interface ScopeChange { release_id: string; at: string; who: string; scope: { milestones: string[]; label: string | null }; cleared: string[] }

export function useReleases(workspaceId: string, projectId: string, enabled = true) {
  return useQuery({
    queryKey: ['circleai', 'releases', workspaceId, projectId], retry: false, enabled,
    queryFn: () => ai<{ releases: ReleaseRecord[]; history: ScopeChange[]; task_counts?: Record<string, number>; task_total?: number }>(path(workspaceId, projectId, 'releases')),
  })
}

/** Create, rename, change status, set scope or delete a release; the gate and the sign-offs are read again afterwards. */
export function useReleasesAction(workspaceId: string, projectId: string) {
  const client = useQueryClient()
  const refresh = useQualityRefresh(workspaceId, projectId)
  return useMutation({
    mutationFn: ({ method, rest = '', body }: { method: 'POST' | 'PATCH' | 'PUT' | 'DELETE'; rest?: string; body?: object }) =>
      ai<{ id?: string; ok?: boolean; cleared?: string[] }>(path(workspaceId, projectId, `releases${rest}`), method, body),
    onSuccess: () => {
      refresh()
      return client.invalidateQueries({ queryKey: ['circleai', 'releases', workspaceId, projectId] })
    },
  })
}
