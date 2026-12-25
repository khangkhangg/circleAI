import { toast } from 'sonner'
import { t } from '@/features/circleai/i18n'

const NETWORK = /failed to fetch|networkerror|load failed|network request failed/i

/** A lost connection or a server fault may pass on a second try; a refusal will not. */
export const canRetry = (error: Error) => error instanceof TypeError || NETWORK.test(error.message) || Number((error as { status?: unknown }).status) >= 500

/** A failed save in plain words: a lost connection, a refusal that has its own words, or a general failure. */
export function plainFailure(error: Error & { problem?: unknown }): string {
  if (error instanceof TypeError || NETWORK.test(error.message)) return t('Could not reach the server. Check your connection.')
  const status = (error as { status?: unknown }).status
  if (status === 403) return t('You do not have permission to do that.')
  if (status === 429) return t('The server is busy right now. Wait a moment and try again.')
  if (status === 409 && !(error as { problem?: unknown }).problem && error.message) return error.message
  if (status === 409) return t('Changed by someone else. Reload the page.')
  if (typeof status === 'number' && status >= 500) return t('Could not save. The server answered {status}.', { status })
  // the service words a refusal itself, such as "This link does not work."
  if (typeof status === 'number' && status >= 400 && error.message) return error.message
  return error.problem && error.message ? error.message : t('Could not save. Try again.')
}

/** The failure toast, with a Retry button that runs the failed save again. */
export function failToast(error: Error, retry: () => void) {
  toast.error(plainFailure(error), { action: { label: t('Retry'), onClick: retry } })
}
