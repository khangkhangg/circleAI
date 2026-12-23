import { locale } from '@/features/circleai/i18n'

/** "Wed 23 Dec, 10:05" for a UTC timestamp from the service. */
export function dayTime(value: string) {
  return new Date(value).toLocaleString(locale(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

/** "12 Feb 2027" for a launch day. */
export function fullDay(value: string) {
  return new Date(value).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

/** "Tue 22 Dec" for a day the service keeps without a time. */
export function dayOnly(value: string) {
  return new Date(value).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
}
