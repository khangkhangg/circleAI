import { Pill } from '@/components/common/Pill'
import { lazy, t } from '@/features/circleai/i18n'
import { cn } from '@/lib/utils'
import { DoneIcon, WarnIcon, CloseIcon } from '../shell/icons'
import type { Verdict } from './api'

const KINDS = lazy(() => ({
  ready: [t('Ready'), DoneIcon, 'text-ok'],
  at_risk: [t('At risk'), WarnIcon, 'bg-warn-tint text-warn'],
  not_ready: [t('Not ready'), CloseIcon, 'text-destructive'],
}) as const)

export function VerdictChip({ state }: { state: Verdict['state'] }) {
  const [word, Icon, tone] = KINDS[state]
  return (
    <Pill tone={tone.includes('bg-') ? 'neutral' : 'plain'} className={cn(!tone.includes('bg-') && 'px-0', tone)}>
      <Icon className="size-3" aria-hidden />
      {word}
    </Pill>
  )
}
