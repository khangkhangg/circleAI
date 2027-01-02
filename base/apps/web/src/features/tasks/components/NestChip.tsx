import { Pill } from '@/components/common/Pill'
import { cn } from 'cn'
import { t } from '@/features/circleai/i18n'

/** "Add as sub-issue" over a row or card while a drop would nest into it: 150ms fade + scale(0.97 → 1), reduced motion fades. */
export function NestChip({ className }: { className?: string }) {
  return (
    <Pill tone="primary" className={cn('pointer-events-none absolute z-[2] animate-filter-chip-enter shadow-sm', className)}>
      {t('Add as sub-task')}
    </Pill>
  )
}
