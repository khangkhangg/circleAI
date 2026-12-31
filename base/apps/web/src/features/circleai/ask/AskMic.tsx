import { useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t } from '@/features/circleai/i18n'
import { plainFailure } from '../components/failure'
import { MicIcon } from '../shell/icons'
import { ai } from '../work/api'

/** True when no sample of the clip is louder than room noise. A clip the browser cannot decode counts as loud. */
async function silent(blob: Blob) {
  if (typeof AudioContext === 'undefined' || !blob.size) return !blob.size
  const context = new AudioContext()
  try {
    const sound = await context.decodeAudioData(await blob.arrayBuffer())
    return sound.getChannelData(0).every((value) => Math.abs(value) < 0.01)
  } catch {
    return false
  } finally {
    void context.close()
  }
}

/** Record a spoken question. The service turns it into text and deletes the audio unless this person keeps it. */
export function AskMic({ projectId, onText }: { projectId: string; onText: (text: string) => void }) {
  const { workspace } = useWorkspace()
  const recorder = useRef<MediaRecorder | undefined>(undefined)
  const [listening, setListening] = useState(false)
  const [problem, setProblem] = useState('')
  const hear = useMutation({
    mutationFn: (blob: Blob) => ai<{ text: string }>(`${workspace.id}/ask-audio?type=${encodeURIComponent(blob.type.split(';')[0])}&project=${encodeURIComponent(projectId)}`, 'POST', blob),
    onSuccess: ({ text }) => (/[\p{L}\p{N}]/u.test(text) ? onText(text) : setProblem(t('Nothing heard. Try again closer to the microphone.'))),
  })
  const why = problem || (hear.error ? plainFailure(hear.error) : '')
  async function toggle() {
    setProblem('')
    if (recorder.current?.state === 'recording') return recorder.current.stop()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const parts: Blob[] = []
      const next = new MediaRecorder(stream)
      next.ondataavailable = (event) => parts.push(event.data)
      next.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        setListening(false)
        const blob = new Blob(parts, { type: next.mimeType })
      void silent(blob).then((quiet) => (quiet ? setProblem(t('Nothing heard. Try again closer to the microphone.')) : hear.mutate(blob)))
      }
      recorder.current = next
      next.start()
      setListening(true)
    } catch {
      setProblem(t('The microphone is not available. Allow it for this site, or type the question.'))
    }
  }
  return (
    <>
      <Button type="button" variant={listening ? 'default' : 'outline'} size="icon" aria-pressed={listening} aria-label={listening ? t('Stop and ask') : t('Ask by voice')} disabled={hear.isPending} onClick={() => void toggle()}>
        <MicIcon />
      </Button>
      {hear.isPending ? <span role="status" className="text-xs">{t('Turning your question into text...')}</span> : null}
      {why ? <span role="alert" className="text-xs text-destructive">{why}</span> : null}
    </>
  )
}
