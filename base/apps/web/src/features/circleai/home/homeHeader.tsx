import { t } from '../i18n'

/** One muted sentence under the Home title, with live numbers. */
export function homeSummary(done: number, total: number, late: number) {
  return total ? t('{done} of {total} tasks done, {late} late', { done, total, late }) : ''
}
