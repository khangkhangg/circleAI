import { t, lazy } from '@/features/circleai/i18n'
import type { Objective, Team } from './api'

export const LEVELS = ['company', 'team', 'person'] as const
export const LEVEL_NAME: Record<Objective['level'], string> = lazy(() => ({ company: t('Company'), team: t('Team'), person: t('Person') }))

/** The name of where an objective sits: Company, the team's own name, or Person. */
export const levelName = (objective: Pick<Objective, 'level' | 'team_id'>, teams: Team[] = []) =>
  (objective.level === 'team' ? teams.find((team) => team.id === objective.team_id)?.name : undefined) ?? LEVEL_NAME[objective.level ?? 'company']
