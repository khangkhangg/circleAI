/** Lower case with accents removed, one letter for one letter, so positions line up with the original text. */
export function fold(text: string): string {
  const out = [...text].map((char) => {
    if (char === 'đ' || char === 'Đ') return 'd'
    const plain = char.normalize('NFD').replace(/\p{M}/gu, '')
    return plain.length === 1 ? plain.toLowerCase() : char.toLowerCase()
  }).join('')
  return out.length === text.length ? out : text.toLowerCase()
}

const letter = (char: string | undefined) => char !== undefined && /[\p{L}\p{N}]/u.test(char)
const range = (from: number, length: number) => Array.from({ length }, (_, index) => from + index)

/**
 * How well `query` matches `text`. Rank 0 is a contiguous run, 1 is every word of the query at the start of
 * a word, 2 is the letters in order. `at` holds the matched positions.
 */
export function fuzzy(text: string, query: string): { rank: number; at: number[] } | null {
  const q = fold(query).trim()
  if (!q) return { rank: 0, at: [] }
  const t = fold(text)
  const whole = t.indexOf(q)
  if (whole >= 0) return { rank: 0, at: range(whole, q.length) }

  const at: number[] = []
  let from = 0
  const starts = q.split(/\s+/).every((word) => {
    for (let index = from; index < t.length; index++) {
      if (letter(t[index - 1])) continue
      if (t.startsWith(word, index)) {
        at.push(...range(index, word.length))
        from = index + word.length
        return true
      }
    }
    return false
  })
  if (starts) return { rank: 1, at }

  const letters = q.replace(/\s+/g, '')
  const order: number[] = []
  let cursor = 0
  for (const char of letters) {
    cursor = t.indexOf(char, cursor)
    if (cursor < 0) return null
    order.push(cursor++)
  }
  return { rank: 2, at: order }
}
