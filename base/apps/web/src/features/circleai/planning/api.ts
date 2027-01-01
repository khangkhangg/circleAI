import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ai } from '../work/api'
import { useProjects } from '@/features/tasks/api/projects'
import { canRetry, plainFailure } from '../components/failure'
import { BUSY_TOAST_ID, isConnectionFailure, retryBusy, retryDelay } from '@/lib/connection'
import { t } from '@/features/circleai/i18n'
import { parseNumber } from './parseNumber'

export interface Named { id: string; name: string | null }
export interface CheckIn { confidence?: 'on_track' | 'at_risk' | 'off_track' | null; id: number; value: number; note: string | null; note_json?: unknown[] | null; by_name: string; by_id?: string | null; at: string; text?: string }
export interface Move { kind: 'project' | 'milestone' | 'feature'; ref_id: string; project_id: string; name: string; done: number; total: number; tasks?: { id: string; title: string | null; due: string | null; done: boolean; assignee_ids: string[] }[] }

export interface KeyResult {
  id: string; name: string; unit: 'number' | 'percent' | 'money' | 'done'; how: 'typed' | 'project' | 'milestone' | 'on_time' | 'bugs' | 'sum'
  project_id: string | null; milestone_id: string | null; start: number; due?: string | null; direction?: 'up' | 'down'; target: number | null; actual: number | null; percent: number | null; expected: number | null
  state: 'not_started' | 'no_value' | 'done' | 'on_track' | 'at_risk' | 'achieved' | 'missed' | 'no_target'; reason: string | null; source: string | null; owner: Named; can_type: boolean; tag?: 'committed' | 'stretch' | null; suggestion?: { value: number; by: string; at: string; quote: string } | null; history: CheckIn[]; moves: Move[]; confidence?: CheckIn['confidence']; gap?: boolean; quiet_days?: number | null; admins_only?: boolean; counted?: boolean; pace?: number | null; last_check_in?: string | null; text?: { actual: string; target: string; start: string; expected: string }; parts?: { id: string; period: string; target: number | null; target_text: string }[] | null
}
export interface Team { id: string; name: string; member_ids: string[] }

export interface MyYear { year: string; quarters: { period: string; score: number | null; objectives: number }[] }

export interface Objective {
  period?: string; risk_reason?: string | null
  level: 'company' | 'team' | 'person'; team_id: string | null; parent_id: string | null; score: number | null; state: 'at_risk' | 'on_track' | null; people: number
  id: string; name: string; visible: 'everyone' | 'admins'; owner: Named; project_ids: string[]; key_results: KeyResult[]; on_track: number; rank?: number; hidden_results?: number }
export interface Coverage { projects_total: number; projects_serving: number; team_total: number; team_with_parent: number; with_key_result: number; not_aligned: { objectives: number; projects: { id: string; name: string }[]; projects_count?: number } }
export interface ClosePreview {
  ends: string
  reopen_days: number
  achieved: number
  missed: number
  open: number
  key_results: { id: string; name: string; objective_id: string; objective: string; owner: string | null; actual: number | null; target: number | null; percent: number | null; text: string; outcome: 'achieved' | 'missed' | 'open' }[]
}
export interface Preset {
  name: string
  title: string
  key_results: { name: string; unit: string; how: string; target: number | null; needs: 'project' | 'milestone' | null }[]
}
export interface Objectives {
  period: string; start: string; end: string; days_left: number; starts_in: number; gone: number; ended: boolean; closed: { by_name: string; at: string; achieved?: number; missed?: number; reopen_days?: number; reopen_until?: string | null } | null
  can_edit: boolean; can_reopen: boolean; projects: { id: string; name: string; score?: number; due?: string | null; lead?: Named | null; ai_off?: boolean }[]; members: Named[]; objectives: Objective[]; teams: Team[]; coverage?: Coverage; within?: string | null
  scope?: 'quarter' | 'year' | 'month'
  period_label?: string
  summary?: { objectives: number; key_results: number; mine: number; on_track: number; at_risk: { id: string; name: string; objective_id: string }[] }
  viewer?: { id: string; role: string; admin: boolean }
  close_preview?: ClosePreview | null
  presets?: Preset[]
}

export interface FindingResult { checked_at?: string | null; objective: string; objective_id: string; id: string; name: string; unit: string; verdict: 'met' | 'partly' | 'missed'; actual: number | null; target: number | null; due: string | null; why: string }
export interface Finding { final: boolean; results: FindingResult[] }

export interface ProjectFacts {
  other_late?: number; link_blocked?: number; late_links?: number; feeds_at_risk?: number; proposals_waiting?: number; archived?: boolean; completed?: boolean; team_id?: string | null
  id: string; name: string; rank: number; done: number; total: number; finished: boolean; state: 'done' | 'at_risk' | 'on_track'; reason: string | null
  due: string | null; days: number | null; lead: Named | null; serves: { id: string; name: string; state?: 'at_risk' | 'on_track'; key_results: { id: string; name: string; state: KeyResult['state']; percent: number | null; actual: number | null; due: string | null }[] }[]; hidden_objective: boolean; feeds: string[]
  money: boolean; value: number | null; cost: number | null; why: string | null; roi: number | null; typed_by: string | null; typed_at: string | null
  can_value: boolean; mine: boolean; start: string | null; people: Named[]; meeting: { id: string; title: string; at: string } | null; proposal: { id: string; quote: string | null; milestone: string; was: string | null; due: string | null; speaker: string | null; meeting: string; at: string } | null; flags_total: number; needs_check_in?: number; finding?: Finding; flags_late: number; flags: { task_id: string; title: string | null; kind: 'late' | 'blocked'; days: number | null; waits_on?: string | null; due?: string | null; owner?: string | null }[]; milestones: { name: string; due: string | null; done: number; total: number; state: string; proposed: string | null }[]
}
export interface Lead { id: string; name: string; avatar_url?: string | null; projects: number; objectives: number }

export interface Portfolio {
  leads?: Lead[]
  period: string; days_left: number; starts_in: number; can_rank: boolean; projects: ProjectFacts[]; truncated?: boolean; next_cursor?: string | null; total_projects?: number; no_objective?: number; counts: { total: number; on_track: number; at_risk: number; done: number }
  objectives: { id: string; name: string; project_ids: string[]; projects?: number; level?: string; period?: string; on_track: number; results: number }[]
  on_track: number; results: number; members: Named[]; sum: { projects: number; value: number; cost: number; roi: number | null } | null
}
export interface Insight {
  key: string; title: string; detail: string; owner: Named | null; action: 'project' | 'value' | 'link' | 'link_project' | 'target' | null; waiting_for: string | null
  project_id?: string; result_id?: string; objective_id?: string; can_hide?: boolean
}
export interface InsightList { problems: Insight[]; improvements: Insight[]; due: Insight[]; summary?: string; partial?: boolean; skipped?: number }

/** A page read that never answers ends in an error with Try again, not in a skeleton that turns forever. */
const SLOW_MS = 45_000

async function withinLimit<T>(outer: AbortSignal, run: (stop: AbortSignal) => Promise<T>): Promise<T> {
  const stop = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  outer.addEventListener('abort', () => stop.abort())
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => { stop.abort(); reject(Object.assign(new Error(t('This took too long. Try again.')), { status: 408 })) }, SLOW_MS)
  })
  try { return await Promise.race([run(stop.signal), late]) } finally { clearTimeout(timer) }
}

export function usePlanning<T>(workspaceId: string, path: string, enabled = true, keep = false) {
  const query = useQuery<T, Error>({ queryKey: ['circleai', 'planning', workspaceId, path], queryFn: ({ signal }) => withinLimit(signal, (stop) => ai<T>(`${workspaceId}/${path}`, 'GET', undefined, undefined, stop)), enabled, retry: retryBusy, retryDelay, staleTime: 5_000, gcTime: 60 * 60_000, // leaving a page for a while must not throw its rows away, the next open shows them at once
    placeholderData: keep ? keepPreviousData : undefined })
  // a refetch that fails keeps the page that loaded: the error shows only when there is nothing to show
  return query.isError && query.data !== undefined ? ({ ...query, isError: false } as unknown as typeof query) : query
}

export function useSave(workspaceId: string) {
  const queryClient = useQueryClient()
  const save = useMutation({
    mutationFn: ({ path, method = 'POST', body }: { path: string; method?: string; body?: object; quiet?: boolean }) => ai<{ id?: string | number; ok?: boolean }>(`${workspaceId}/${path}`, method, method === 'DELETE' ? undefined : (body ?? {})),
    // not returned: mutate() callbacks (open the new panel) must not wait for the page refetch
    // the open panel reads one project, so it refetches first and does not queue behind the whole portfolio
    onSettled: () => {
      const key = ['circleai', 'planning', workspaceId]
      const alone = (query: { queryKey: readonly unknown[] }) => String(query.queryKey[3]).includes('&project=')
      void queryClient.invalidateQueries({ queryKey: key, predicate: alone })
        .finally(() => void queryClient.invalidateQueries({ queryKey: key, predicate: (query) => !alone(query) }))
    },
    // stays on screen: a save can fail half a minute after the person looked away
    onError: (error, variables) =>
      variables.quiet ? undefined :
      toast.error(plainFailure(error), {
        id: isConnectionFailure(error) ? BUSY_TOAST_ID : undefined, // an answered request clears it
        duration: Infinity,
        closeButton: true,
        action: canRetry(error) ? { label: t('Try again'), onClick: () => { save.mutate(variables) } } : undefined,
      }),
  })
  return save
}

const NO_LINKS: Record<string, string> = {}

/** Which project each chat channel is linked to: the map, the linked projects, and a name for one channel. */
export function useChannelProjects(workspaceId: string) {
  const links = usePlanning<{ channels: Record<string, string> }>(workspaceId, 'channel-projects').data?.channels ?? NO_LINKS
  const projects = useProjects(workspaceId).data
  return {
    links,
    projects: [...new Set(Object.values(links))].flatMap((id) => projects?.find((p) => p.id === id) ?? []),
    name: (channelId: string) => projects?.find((p) => p.id === links[channelId])?.name,
  }
}

/** The new key result shows in the list and the panel at once as a pending row, takes its real id from the answer, and is removed again if the save fails. */
export function useAddKeyResult(workspaceId: string, period: string) {
  const queryClient = useQueryClient()
  const save = useSave(workspaceId)
  const key = ['circleai', 'planning', workspaceId, `objectives?period=${period}`]
  const edit = (objectiveId: string, change: (rows: KeyResult[]) => KeyResult[]) =>
    queryClient.setQueryData<Objectives>(key, (old) => old && { ...old, objectives: old.objectives.map((row) => (row.id === objectiveId ? { ...row, key_results: change(row.key_results) } : row)) })
  return async (objectiveId: string, name: string, target: string, quiet = false) => {
    await queryClient.cancelQueries({ queryKey: key }) // a slower list that was already asked for must not wipe the new row
    const owner = queryClient.getQueryData<Objectives>(key)?.objectives.find((row) => row.id === objectiveId)?.owner ?? { id: '', name: null }
    const pending = { id: `pending-${Date.now()}`, name, unit: 'number', how: 'typed', project_id: null, milestone_id: null, start: 0, target: parseNumber(target), actual: null, percent: null, expected: null, state: 'no_value', reason: null, source: null, owner, can_type: true, history: [], moves: [], gap: false, quiet_days: null, admins_only: false, pace: null, parts: null, target_text: target } as KeyResult
    edit(objectiveId, (rows) => [...rows, pending])
    try {
      const made = await save.mutateAsync({ path: `objectives/${objectiveId}/key-results`, body: { name, target }, quiet })
      edit(objectiveId, (rows) => rows.map((row) => (row.id === pending.id && made.id !== undefined ? { ...row, id: String(made.id) } : row)))
    } catch (error) {
      edit(objectiveId, (rows) => rows.filter((row) => row.id !== pending.id))
      throw error
    }
  }
}
