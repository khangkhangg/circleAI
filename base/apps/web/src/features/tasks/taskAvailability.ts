import { ApiProblem } from '@orbit/api/problem'
import { t } from '@/features/circleai/i18n'

export function taskUnavailableDescription(error: unknown): string {
  if (error instanceof ApiProblem && error.status === 404) {
    return t('This task may have been deleted, or you may no longer have access to it.')
  }

  return t('The server could not load this task.')
}
