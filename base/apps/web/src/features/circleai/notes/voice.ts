import { useQuery } from '@tanstack/react-query'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useSettings } from '../settings/api'
import { ai } from '../work/api'

interface VoiceView {
  admin: boolean
  values: Record<string, { value: string | boolean | null }>
}

/** What this person chose for voice, and whether a speech model is set at all. */
export function useVoice() {
  const view = useSettings<VoiceView>('voice').data
  const get = (name: string) => view?.values?.[`voice.${name}`]?.value
  return { admin: view?.admin ?? false, get, speech: Boolean(view?.values) && get('tier') !== 'none' }
}

/** The saved speech model is asked once in 5 minutes with the bundled sample. Only an admin can run that test. */
export function useSpeechDown() {
  const voice = useVoice()
  const { workspace } = useWorkspace()
  const check = useQuery({
    queryKey: ['circleai', 'speech-check', workspace.id],
    enabled: voice.admin && voice.speech,
    staleTime: 300_000,
    retry: false,
    refetchOnWindowFocus: false,
    queryFn: () => ai<{ ok: boolean; error?: string }>(`${workspace.id}/settings/voice/test`, 'POST', {}),
  })
  return check.data?.ok === false ? (check.data.error ?? '') : undefined
}
