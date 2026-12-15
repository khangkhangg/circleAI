import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t } from '@/features/circleai/i18n'

/** Plays 1 part of a recording. A second press on the same button pauses. */
export function useClip() {
  const { workspace } = useWorkspace()
  const player = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState<{ key: string; second: number }>()
  useEffect(() => () => player.current?.pause(), [])

  function stop() {
    player.current?.pause()
    setPlaying(undefined)
  }

  function toggle(noteId: string, from: number, seconds?: number) {
    const key = `${noteId}@${from}`
    const was = playing?.key
    stop()
    if (was === key) return
    const audio = new Audio(`/ai/workspaces/${workspace.id}/notes/${noteId}/audio`)
    player.current = audio
    audio.currentTime = from
    audio.ontimeupdate = () => {
      if (seconds && audio.currentTime >= from + seconds) stop()
      else setPlaying({ key, second: Math.max(0, Math.floor(audio.currentTime - from)) })
    }
    audio.onended = stop
    setPlaying({ key, second: 0 })
    audio.play().catch(() => {
      // a pause before the sound starts also lands here, and is not a failure
      if (player.current !== audio || audio.paused === false) return
      setPlaying(undefined)
      if (audio.error) toast.error(t('The audio could not play.'))
    })
  }

  return { toggle, second: (noteId: string, from: number) => (playing?.key === `${noteId}@${from}` ? playing.second : undefined) }
}
