import { retryDelay, retrySideQuery } from '@/lib/connection'
import { useEffect, useRef } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ai } from '../work/api'

export interface Item {
  id: string; kind: 'task' | 'date_change'; state: 'proposed' | 'applied' | 'accepted' | 'declined' | 'undone' | 'draft'
  title: string; due: string | null; words: string | null; was: string | null; open_tasks: number | null; reason: string | null
  decided_by: string | null; decided_at: string | null; created_at: string | null
  owner: { name: string | null; person_id: string | null }
  project_id: string | null; sample: boolean; lead: boolean; mine: boolean; reads: boolean; can_decide: boolean
  note: { id: string; title: string; date: string } | null
  quote: { text: string; speaker: string; person_id: string | null; at: number } | null
  private: string | null
  task_id?: string | null; can_undo?: boolean; undo_ended?: string | null
  duplicate_of?: string | null
  duplicate_key?: string | null
  duplicate_title?: string | null; version?: number; guest_answer?: { kind: 'accept' | 'decline'; name: string }
}
export interface ProposalComment { id: number; author: string; guest?: boolean; body: string; created_at: string }
export interface Lines { lines: { seq: number; at: number; speaker: string; text: string; quoted: boolean }[]; comments?: ProposalComment[] }
/** Proposals from a recording that wait for this person's review. */
export interface ProposalNotice { kind: 'proposals_waiting'; note_id: string; title: string; count: number; at: string }

export interface Inbox { waiting: Item[]; applied: Item[]; declined: Item[]; unnamed: { note_id: string; title: string; voices: number; drafts: number; project_id?: string }[]; quality_notices?: { project_id: string; week: string; title: string; lines: string[]; at: string }[]; proposal_notices?: ProposalNotice[]; check_ins_due?: { id: string; name: string; days: number }[]; next_cursor?: string | null }
export interface Edit { title?: string; due?: string; person_id?: string; owner_name?: string; reason?: string; project_id?: string }

export function useInbox(workspaceId: string, applied = false, enabled = true) {
  return useQuery({ queryKey: ['circleai', 'inbox', workspaceId, applied], queryFn: () => ai<Inbox>(`${workspaceId}/inbox${applied ? '?tab=applied' : ''}`), enabled, retry: retrySideQuery, retryDelay, refetchInterval: 30_000 })
}

/** Opening To decide reads the proposal notices, once per visit; the rows stay until the next refresh. */
export function useReadProposalNotices(workspaceId: string, any: boolean) {
  const sent = useRef(false)
  useEffect(() => {
    if (!any || sent.current) return
    sent.current = true
    void ai(`${workspaceId}/inbox/notices/read`, 'POST').catch(() => undefined)
  }, [any, workspaceId])
}

export function useProposal(workspaceId: string, id: string | undefined) {
  return useQuery({ queryKey: ['circleai', 'proposal', workspaceId, id], queryFn: () => ai<Item & Lines>(`${workspaceId}/proposals/${id}`), enabled: Boolean(id), retry: false })
}

export function useTaskProof(workspaceId: string, taskId: string, change = '') {
  // `change` moves with the task, so that "Undo ended" is read again after an edit
  return useQuery({ placeholderData: keepPreviousData, queryKey: ['circleai', 'proof', workspaceId, taskId, change], queryFn: () => ai<{ proposal: Item | null; guest?: { author: string; guest?: boolean; body: string; at: string }[] }>(`${workspaceId}/tasks/${taskId}/proof`), retry: false })
}

export function useProposalComment(workspaceId: string, id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: string) => ai<ProposalComment>(`${workspaceId}/proposals/${id}/comments`, 'POST', { body }),
    // shown from the answer: waiting for the proposal to load again doubles the wait on a slow server
    onSuccess: (made) => queryClient.setQueryData<Item & Lines>(['circleai', 'proposal', workspaceId, id], (old) => old && { ...old, comments: [...(old.comments ?? []), made] }),
  })
}

export function useDecide(workspaceId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, action, body = {} }: { id: string; action: 'accept' | 'decline' | 'restore' | 'undo' | 'link'; body?: Edit }) => ai(`${workspaceId}/proposals/${id}/${action}`, 'POST', body),
    // the change also shows in the task and milestone lists, which are not under the circleai key
    // not returned: the decision is done when the service answers, and every list loads behind it
    // only what a decision can change: reloading everything keeps a slow server busy
    onSettled: () => { void queryClient.invalidateQueries({ predicate: (query) => query.queryKey.some((part) => part === 'circleai' || part === 'tasks' || part === 'milestones') }) },
  })
}
