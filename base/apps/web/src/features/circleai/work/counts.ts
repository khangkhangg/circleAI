import { tn } from '@/features/circleai/i18n'

/** C53: the one sentence for "how many tasks": Work and Home say it the same way. Empty when nothing is hidden. */
export function countLine(shown: number, hidden: number) {
  return hidden > 0 ? tn(hidden, '{shown} shown, {count} older done task hidden.', '{shown} shown, {count} older done tasks hidden.', { shown }) : ''
}
