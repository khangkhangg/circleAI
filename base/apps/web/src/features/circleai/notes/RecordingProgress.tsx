import { cn } from 'cn'
import { t } from '@/features/circleai/i18n'
import { DoneIcon, ProgressIcon, TodoIcon } from '../shell/icons'
import type { NoteState } from './api'

type Step = 'done' | 'running' | 'waiting'
const ICON = { done: DoneIcon, running: ProgressIcon, waiting: TodoIcon }
const AT: Record<string, number> = { transcribing: 1, finding: 2, tagging: 3 }

/** The 5 steps of a recording. A model that is not set shows "Not transcribed", never a made-up step. */
export function RecordingProgress({ state, stage }: { state: NoteState; stage?: string | null }) {
  const at = AT[stage ?? ''] ?? 1
  const steps: Step[] = [0, 1, 2, 3, 4].map((index) => {
    if (state === 'done') return 'done'
    if (state === 'uploading') return index === 0 ? 'running' : 'waiting'
    if (state === 'queued' || state === 'not_transcribed') return index === 0 ? 'done' : 'waiting'
    return index < at ? 'done' : index === at && state === 'running' ? 'running' : 'waiting'
  })
  const labels = [t('Uploaded'), state === 'not_transcribed' ? t('Not transcribed') : t('Transcribing'), t('Finding tasks'), t('Tagging'), t('Ready')]
  return (
    <ol aria-label={t('Progress')} className="flex flex-wrap gap-x-6 gap-y-2 rounded-md border border-border p-3 text-sm">
      {labels.map((label, index) => {
        const Icon = ICON[steps[index]]
        return (
          <li key={label} data-state={steps[index]} className={cn('flex items-center gap-2', steps[index] === 'waiting' && 'text-muted-foreground')}>
            <Icon />{label}
          </li>
        )
      })}
    </ol>
  )
}
