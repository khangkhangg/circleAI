import type { Challenge } from './altcha'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { t } from '@/features/circleai/i18n';
import { ai } from '../work/api';

export type FieldType = 'text' | 'longtext' | 'dropdown' | 'checkbox' | 'number' | 'date' | 'email' | 'note' | 'file';
export interface Field {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  options: string[];
}
export type FormKind = 'bug' | 'change' | 'question';
export interface Form {
  id: string;
  project_id: string;
  milestone_id: string | null;
  title: string;
  intro: string;
  kind: FormKind;
  access: 'guests' | 'members';
  post_to: string | null;
  show_email: boolean;
  limit_hour: number;
  closed_at: string | null;
  public: boolean;
  /** Only the people who set the form up get it. */
  public_link: string | null;
  fields: Field[];
  month: number;
  link: string;
}
/** What the builder sends: a form without the numbers the service counts. */
export type Draft = Pick<Form, 'title' | 'intro' | 'kind' | 'access' | 'milestone_id' | 'post_to' | 'show_email' | 'limit_hour' | 'fields' | 'public'> & { regenerate_link?: boolean };
export interface Ticket {
  id: string;
  code: string;
  title: string;
  severity: string | null;
  status: 'new' | 'accepted' | 'rejected' | 'duplicate';
  kind: FormKind;
  form: string;
  from: string;
  guest: boolean;
  email?: string | null;
  project_id: string;
  milestone_id: string | null;
  task_id: string | null;
  reply: string | null;
  created_at: string;
}
/** A ticket the spam checks held back; it makes no task until a member releases it. */
export interface HeldTicket extends Ticket {
  held: string;
}

export interface TicketDetail extends Ticket {
  description: string;
  answers: { label: string; value: string | number | boolean }[];
  duplicate_of: string | null;
  duplicate_of_id: string | null;
  files: { id: string; name: string; size: number }[];
}

const SEVERITY = ['Low', 'Medium', 'High', 'Blocker'];
const field = (id: string, label: string, type: FieldType, required = false, options: string[] = []): Field => ({ id, label, type, required, options });

/** The fields a new form starts with. Title and description are always there, so they are not listed. */
export const PRESETS: Record<FormKind, () => Field[]> = {
  bug: () => [field('steps', t('Steps to reproduce'), 'longtext'), field('severity', t('Severity'), 'dropdown', true, SEVERITY)],
  change: () => [field('why', t('Why it matters'), 'longtext'), field('needed_by', t('Needed by'), 'date')],
  question: () => [],
};

export const emptyDraft = (kind: FormKind = 'bug'): Draft => ({
  title: '',
  intro: '',
  kind,
  access: 'guests',
  milestone_id: null,
  post_to: null,
  show_email: false,
  limit_hour: 5, public: false,
  fields: PRESETS[kind](),
});

const key = (workspaceId: string, ...rest: string[]) => ['circleai', 'intake', workspaceId, ...rest];

export function useForms(workspaceId: string, projectId: string) {
  return useQuery({
    queryKey: key(workspaceId, 'forms', projectId),
    queryFn: () => ai<{ forms: Form[]; can_manage: boolean }>(`${workspaceId}/projects/${projectId}/intake`),
    retry: false,
  });
}

export function useForm(workspaceId: string, formId: string) {
  return useQuery({ queryKey: key(workspaceId, 'form', formId), queryFn: () => ai<Form>(`${workspaceId}/intake/${formId}`), retry: false });
}

/** Makes a form when `id` is empty, else changes it. Closing and opening again go through here too. */
export function useSaveForm(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id?: string; body: Partial<Draft> & { closed?: boolean } }) =>
      id ? ai<{ id?: string }>(`${workspaceId}/intake/${id}`, 'PATCH', body) : ai<{ id?: string }>(`${workspaceId}/projects/${projectId}/intake`, 'POST', body),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: key(workspaceId) }),
  });
}

export function useDeleteForm(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => ai<{ deleted_tickets: number }>(`${workspaceId}/intake/${id}`, 'DELETE'),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: key(workspaceId) }),
  });
}

export function useSubmitTicket(workspaceId: string, formId: string) {
  return useMutation({
    mutationFn: (body: { title: string; description: string; answers: Record<string, string | number | boolean>; files?: string[] }) =>
      ai<{ id: string; code: string }>(`${workspaceId}/intake/${formId}/tickets`, 'POST', body),
  });
}

export function useTickets(workspaceId: string) {
  return useQuery({
    queryKey: key(workspaceId, 'tickets'),
    queryFn: () => ai<{ waiting: Ticket[]; decided: Ticket[]; spam: HeldTicket[]; can_decide: boolean }>(`${workspaceId}/intake/tickets`),
    retry: false,
    refetchInterval: 30_000,
  });
}

export function useTicket(workspaceId: string, id: string | undefined) {
  return useQuery({
    queryKey: key(workspaceId, 'ticket', id ?? ''),
    queryFn: () => ai<TicketDetail>(`${workspaceId}/intake/tickets/${id}`),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useDecideTicket(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action, body = {} }: { id: string; action: 'accept' | 'reject' | 'duplicate'; body?: object }) =>
      ai<{ ok?: true; task_id?: string }>(`${workspaceId}/intake/tickets/${id}/${action}`, 'POST', body),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: key(workspaceId) });
      // an accepted ticket makes a task, which the task lists read
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useSpamAction(workspaceId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'release' | 'delete' }) =>
      action === 'release'
        ? ai<{ ok: true }>(`${workspaceId}/intake/tickets/${id}/release`, 'POST', {})
        : ai<{ ok: true }>(`${workspaceId}/intake/tickets/${id}`, 'DELETE'),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: key(workspaceId) }),
  })
}

/** The public link: no sign-in, so plain fetch to the service's public route. */
const pub = async <T,>(path: string, body?: unknown): Promise<T> => {
  const response = await fetch(`/ai/public/intake/${path}`, body === undefined ? undefined
    : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw Object.assign(new Error(data.error ?? 'Something went wrong'), { status: response.status })
  return data as T
}

export interface PublicForm { title: string; intro: string; fields: Field[]; closed: boolean }
export interface PublicStatus {
  code: string; title: string; form: string; sent_at: string; verified_at: string | null
  status: Ticket['status']; decided_at: string | null; can_note: boolean
  twin: { code: string; status: Ticket['status'] } | null
  replies: { author: string; body: string; at: string; mine: boolean }[]
}

export const publicForm = (slug: string) => pub<PublicForm>(slug)
export const publicStatus = (token: string) => pub<PublicStatus>(`ticket/${token}`)
export const publicChallenge = (slug: string) => pub<Challenge>(`${slug}/challenge`)
export const publicSend = (slug: string, body: unknown) => pub<{ code: string }>(slug, body)
export const publicConfirm = (token: string) => pub<PublicStatus>(`ticket/${token}/confirm`, {})
export const publicNote = (token: string, text: string) => pub<{ ok: true }>(`ticket/${token}/note`, { body: text })
