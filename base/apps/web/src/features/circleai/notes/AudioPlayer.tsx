import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { PauseIcon, PlayIcon } from '../shell/icons'

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** The recording: one 32 px play button, the time and a slider, in place of the system bar. */
export function AudioPlayer({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [at, setAt] = useState(0)
  const [length, setLength] = useState(0)
  return (
    <div className="flex w-full max-w-3xl items-center gap-2 rounded-md border border-border-strong px-2">
      <audio
        ref={audio}
        preload="metadata"
        src={src}
        aria-label={t('Recording')}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(event) => setAt(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setLength(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
      />
      <Button
        variant="ghost"
        size="icon"
        aria-label={playing ? t('Pause recording') : t('Play recording')}
        onClick={() => (playing ? audio.current?.pause() : void audio.current?.play())}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </Button>
      <span className="text-sm tabular-nums text-muted-foreground">{mmss(at)} / {mmss(length)}</span>
      <input
        type="range"
        min={0}
        max={Math.max(1, Math.floor(length))}
        value={Math.floor(at)}
        aria-label={t('Position in the recording')}
        className="h-control min-w-0 flex-1 accent-primary"
        onChange={(event) => { if (audio.current) audio.current.currentTime = Number(event.target.value) }}
      />
    </div>
  )
}
