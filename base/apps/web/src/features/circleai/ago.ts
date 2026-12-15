import { locale } from './i18n'

/** "22 minutes ago" for the last 7 days, the full date after that. */
export function ago(at: string, now = Date.now()) {
  const ms = Date.parse(at) - now
  if (!(Math.abs(ms) < 7 * 864e5)) return new Date(at).toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'short' })
  const [unit, size] = Math.abs(ms) >= 864e5 ? (['day', 864e5] as const) : Math.abs(ms) >= 36e5 ? (['hour', 36e5] as const) : (['minute', 6e4] as const)
  return new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' }).format(Math.round(ms / size), unit)
}
