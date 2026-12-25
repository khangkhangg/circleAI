import { Tip } from '@/components/common/Tip'
import { t } from '@/features/circleai/i18n'
import { InfoIcon } from '../shell/icons'
import { MAX_PROJECTS } from './model'

/** Shown only when the service read the busiest projects and left the rest out. */
export function TruncatedNote({ team, className = '' }: { team?: { truncated?: boolean; total_projects?: number; left_out?: string[] }; className?: string }) {
  if (!team?.truncated) return null
  const left = Math.max((team.total_projects ?? 0) - MAX_PROJECTS, team.left_out?.length ?? 0)
  const names = (team.left_out ?? []).join(', ')
  return (
    <p className={`flex items-center gap-1.5 text-sm text-muted-foreground ${className}`}>
      <Tip label={names ? t('Left out: {names}', { names }) : t('Counts cover the busiest projects only.')} side="bottom">
        <span tabIndex={0} aria-label={t('Which projects are left out')} className="inline-flex"><InfoIcon /></span>
      </Tip>
      {t('Counts cover the {max} busiest projects. {n} projects are left out.', { max: MAX_PROJECTS, n: left })}
    </p>
  )
}
