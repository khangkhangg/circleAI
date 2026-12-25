import { getLanguage } from '../i18n'

const MARKS = { en: { dec: '.', group: ',' }, vi: { dec: ',', group: '.' } } as const

/** A typed number in the app language, or null when it is empty, ambiguous or not a plain number. */
export function parseNumber(
  text: string,
  language: 'en' | 'vi' = getLanguage(),
  { negative = true }: { negative?: boolean } = {},
): number | null {
  const raw = text.replace(/[$€£₫đ%\s\u00a0\u202f]|VND|USD/gi, '')
  const match = /^([+-]?)(\d[\d.,]*|[.,]\d+)$/.exec(raw)
  if (!match || (match[1] === '-' && !negative)) return null
  const { dec, group } = MARKS[language]
  const body = match[2]
  const hasDec = body.includes(dec)
  const hasGroup = body.includes(group)
  const groups = (mark: string) => new RegExp(`^\\d{1,3}(\\${mark}\\d{3})+$`)
  let clean: string
  if (hasDec && hasGroup) {
    // both marks: the last one is the decimal mark
    const last = body.lastIndexOf(dec) > body.lastIndexOf(group) ? dec : group
    const other = last === dec ? group : dec
    const [whole, ...rest] = body.split(last)
    if (rest.length !== 1 || !groups(other).test(whole)) return null
    clean = `${whole.split(other).join('')}.${rest[0]}`
  } else if (hasGroup) {
    if (groups(group).test(body)) clean = body.split(group).join('')
    else if (group === '.' && body.split('.').length === 2) clean = body // "1.5" reads as 1.5 in both languages
    else return null // a lone "1,5" in English could be either, so it is refused
  } else {
    const parts = body.split(dec)
    if (parts.length > 2) return null
    clean = parts.join('.')
  }
  const value = Number(`${match[1]}${clean}`)
  return Number.isFinite(value) ? value : null
}

/** The server's form of a typed number (plain digits, dot decimal); text that is not a number is passed on unchanged. */
export const plain = (text: string) => {
  const value = parseNumber(text)
  return value === null ? text : String(value)
}

/** A stored number as the user types it, with no thousands marks. */
export const typed = (value: number) =>
  String(value).replace('.', MARKS[getLanguage()].dec)
