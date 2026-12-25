import { t } from '@/features/circleai/i18n'

const words = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []

/** The first entry that says the same thing: equal words, or 90 percent of the same words in a text of 4 words or more. */
export function similarEntry<T extends { text: string }>(items: readonly T[], text: string): T | undefined {
  const mine = words(text)
  if (!mine.length) return undefined
  return items.find((item) => {
    const other = words(item.text)
    if (other.join(' ') === mine.join(' ')) return true
    if (mine.length < 4) return false
    const all = new Set([...mine, ...other])
    return mine.filter((word, at) => other.includes(word) && mine.indexOf(word) === at).length / all.size >= 0.9
  })
}

/** Shown before saving, never blocks. */
export function SimilarHint({ entries, text, onOpen }: { entries: readonly { id: string; versions: readonly { text: string }[] }[]; text: string; onOpen: (id: string) => void }) {
  const hit = similarEntry(entries.map((entry) => ({ id: entry.id, text: entry.versions[0]?.text })), text)
  if (!hit) return null
  const title = hit.text.replace(/[#*_`>-]/g, '').trim().split('\n')[0]?.slice(0, 60)
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {t('Looks like an existing rule: {title}.', { title })}{' '}
      <button type="button" className="text-primary hover:underline" onClick={() => onOpen(hit.id)}>{t('Open it')}</button>
    </p>
  )
}
