import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { t } from '@/features/circleai/i18n'

/** `fetch` reports no upload progress, so a part that wants it goes through XMLHttpRequest. */
function put(url: string, body: Blob, onSent: (bytes: number) => void) {
  return new Promise<Response>((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('PUT', url)
    request.setRequestHeader('Content-Type', 'application/octet-stream')
    request.upload.onprogress = (event) => onSent(event.loaded)
    request.onload = () => resolve(new Response(request.responseText, { status: request.status }))
    request.onerror = () => reject(new Error(t('The CircleAI service cannot be reached')))
    request.send(body)
  })
}

export async function ai<T>(path: string, method = 'GET', body?: Blob | object, onSent?: (bytes: number) => void, signal?: AbortSignal): Promise<T> {
  const raw = body instanceof Blob
  const url = `/ai/workspaces/${path}`
  const send = () => raw && onSent ? put(url, body, onSent) : fetch(url, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': raw ? 'application/octet-stream' : 'application/json' } : undefined,
    body: raw ? body : body && JSON.stringify(body), signal,
  })
  const reach = async () => {
    try {
      const reached = await send()
      window.dispatchEvent(new Event('circleai:reached'))
      return reached
    } catch (failure) {
      if (failure instanceof TypeError) window.dispatchEvent(new Event('circleai:unreached'))
      throw failure
    }
  }
  let response = await reach()
  // a busy or rate limited server recovers in a moment. Only reads are sent again: a write may have happened
  for (const wait of [400, 1200]) {
    if (method !== 'GET' || ![429, 500, 502, 503, 504].includes(response.status)) break
    const asked = Number(response.headers.get('Retry-After')) * 1000
    await new Promise((done) => setTimeout(done, Math.min(asked || wait, 10_000)))
    response = await reach()
  }
  if (!response.ok) {
    const message = ((await response.json().catch(() => null)) as { error?: string } | null)?.error ?? t('The CircleAI service cannot be reached')
    throw Object.assign(new Error(message), { status: response.status })
  }
  return (await response.json()) as T
}

const key = (workspaceId: string, projectId: string) => ['circleai', 'features', workspaceId, projectId]

export function useFeatures(workspaceId: string, projectId: string) {
  return useQuery({ queryKey: key(workspaceId, projectId), queryFn: () => ai<{ features: string[]; counts?: Record<string, { done: number; total: number }>; ai?: string[]; private?: Record<string, string>; ai_off?: boolean }>(`${workspaceId}/projects/${projectId}/features`), enabled: Boolean(projectId),
    // a failed load tries again on its own, so the banner clears once the server is back
    refetchInterval: (query) => (query.state.status === 'error' ? 15_000 : false) })
}

export function useMarkFeature(workspaceId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ taskId, on }: { taskId: string; on: boolean }) => ai(`${workspaceId}/tasks/${taskId}/feature`, on ? 'PUT' : 'DELETE'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['circleai', 'features', workspaceId] }),
  })
}
