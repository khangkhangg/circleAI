// Mechanical quality checks for vi.ts. Existing offenders live in viQualityAllowlist.txt
// (lines: check<TAB>JSON key). New offenders fail. The list may only shrink: a line whose
// string no longer offends also fails, so delete it. Regenerate with VI_QUALITY_WRITE=1 only
// to print a fresh list, never to hide new problems.
import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { vi } from './vi'

const KEEP = new Set(['Postmark', 'Mailgun', 'Obsidian', 'Mermaid', 'Cloudflare', 'Discord', 'Authy', 'Safari', 'OAuth', 'AWS', 'SES', 'MX', 'DKIM', 'CNAME', 'Codex', 'Grok', 'Gemini', 'Groq', 'Worker', 'Workers', 'App', 'Home', 'Screen', 'Direct', 'Easy', '1Password', 'CircleAI', 'Notion', 'Linear', 'Slack', 'Google', 'Zalo', 'Jira', 'GitHub', 'Vietnam', 'Việt', 'Nam', 'Microsoft', 'Teams', 'Excel', 'CSV', 'PDF', 'AI', 'API', 'OKR', 'URL', 'SSO', 'QR', 'Markdown', 'Gantt', 'Kanban', 'Sprint', 'Figma', 'Outlook', 'Apple', 'Resend', 'Stripe', 'Facebook', 'LinkedIn', 'WhatsApp', 'Telegram', 'Trello', 'Asana', 'Confluence', 'Docker', 'Anthropic', 'Claude', 'OpenAI', 'iPad', 'iPhone', 'Android', 'Windows', 'Mac', 'Chrome', 'Safari', 'Firefox'])
// Untranslated on purpose: brands, units, codes.
const SAME_OK = new Set(['Enter', 'ISO', 'Windows', 'Ctrl', 'PRD', 'Resend', 'Gemini', 'Groq', 'Emoji', 'Party', 'Parrot', 'Trello', 'Auth', 'HTTP', 'SPF', 'INF', 'ID', 'Client', 'OK', 'CSV', 'PDF', 'API', 'URL', 'AI', 'OKR', 'OKRs', 'Email', 'Gantt', 'Kanban', 'Markdown', 'Notion', 'Linear', 'Slack', 'Google', 'Zalo', 'Jira', 'GitHub', 'CircleAI', 'Sprint', 'Beta', 'Admin', 'Logo', 'Online', 'Offline', 'Zoom', 'Facebook', 'LinkedIn', 'Excel', 'JSON', 'HTML', 'Wi-Fi', 'VND', 'USD', 'EUR', 'px', 'kg', 'kB', 'MB', 'GB', 'min', 'h', 'd', 'w', 'SLA', 'ID', 'QR', 'SSO', 'Webhook', 'Token', 'Pro', 'Free', 'Team', 'Business', 'Enterprise', 'Starter'])
const NO_DIACRITICS = ['khong', 'duoc', 'nguoi', 'cong viec', 'du an', 'moi nguoi', 'thanh vien', 'tai khoan', 'mat khau', 'ban ghi', 'quyet dinh', 'muc tieu', 'phat hanh', 'ket qua', 'cap nhat', 'chua co', 'tat ca', 'bao cao', 'trang thai', 'da xong', 'cot moc']
// English day, month, ordinal and number words that should not survive in a Vietnamese value.
const EN_DATE = /\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|June|July|August|September|October|November|December)\b|\d(st|nd|rd|th)\b|\b(one|two|three|four|five|six|seven|eight|nine|ten|first|third|today|tomorrow|yesterday|week|weeks|day|days|month|months|year|years)\b/i
const MAX_RATIO = 2.2
const MIN_KEY_LEN = 6

const ph = (s: string) => (s.match(/\{[^}]+\}/g) ?? []).sort().join(',')
const stripPh = (s: string) => s.replace(/\{[^}]+\}/g, '')

// Short Vietnamese values are UI labels (Hộp thư, Cài đặt). Sentences may name them with capitals.
const LABELS = new Set(Object.values(vi).filter((v) => v.split(/\s+/).length <= 3 && !v.includes('{')))
const KEYS = new Set(['Shift', 'Enter', 'Ctrl', 'Alt', 'Esc', 'Tab', 'Cmd', 'Space', 'Delete', 'Backspace'])
const clean = (w: string) => w.replace(/^[("'“‘]+/, '').replace(/[)"'”’,;:.!?]+$/, '')

function sentenceCase(v: string): boolean {
  const words = stripPh(v).split(/\s+/).filter(Boolean)
  if (words.length < 2) return true
  let afterStop = true
  for (let i = 0; i < words.length; i++) {
    const bare = clean(words[i])
    const first = bare[0]
    if (!afterStop && !/^["'“‘]/.test(words[i]) && first && /\p{Lu}/u.test(first)) {
      const acronym = bare === bare.toUpperCase()
      const label = [1, 2, 3].some((n) => LABELS.has(words.slice(i, i + n).map(clean).join(' ')))
      const keyName = KEYS.has(bare.split('+')[0])
      if (!acronym && !label && !keyName && !KEEP.has(bare) && !/\d/.test(bare) && !/^\p{Lu}\p{Ll}+\p{Lu}/u.test(bare)) return false
    }
    afterStop = /[.!?:·]$/.test(words[i]) || words[i] === '·' || words[i] === '→'
  }
  return true
}

type Check = [name: string, bad: (k: string, v: string) => boolean]
const checks: Check[] = [
  ['placeholders', (k, v) => ph(k) !== ph(v)],
  ['untranslated', (k, v) => v === k && !/[_⌘]/.test(k) && (stripPh(k).match(/\p{L}+/gu) ?? []).some((w) => !SAME_OK.has(w))],
  ['whitespace', (k, v) => /^\s/.test(k) !== /^\s/.test(v) || /\s$/.test(k) !== /\s$/.test(v) || (/\s{2,}/.test(v) && !/\s{2,}/.test(k))],
  ['sentence-case', (_k, v) => !sentenceCase(v)],
  ['nfc', (_k, v) => v !== v.normalize('NFC')],
  ['no-diacritics', (_k, v) => NO_DIACRITICS.some((w) => new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, 'iu').test(v))],
  ['length-ratio', (k, v) => k.length >= MIN_KEY_LEN && v.length / k.length > MAX_RATIO],
  ['date-number-words', (_k, v) => EN_DATE.test(stripPh(v))],
]

const file = join(import.meta.dir, 'viQualityAllowlist.txt')
const allowed = new Map<string, Set<string>>()
if (existsSync(file)) {
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line || line.startsWith('#')) continue
    const [name, json] = [line.slice(0, line.indexOf('\t')), line.slice(line.indexOf('\t') + 1)]
    ;(allowed.get(name) ?? allowed.set(name, new Set()).get(name)!).add(JSON.parse(json) as string)
  }
}
const entries = Object.entries(vi)

if (process.env.VI_QUALITY_WRITE) {
  const lines = checks.flatMap(([name, bad]) => entries.filter(([k, v]) => bad(k, v)).map(([k]) => `${name}\t${JSON.stringify(k)}`))
  console.log(lines.join('\n'))
}

for (const [name, bad] of checks) {
  test(`vi quality: ${name}`, () => {
    const ok = allowed.get(name) ?? new Set<string>()
    const offenders = entries.filter(([k, v]) => bad(k, v)).map(([k]) => k)
    expect(offenders.filter((k) => !ok.has(k))).toEqual([])
    // Shrink only: remove fixed strings from the allowlist.
    const now = new Set(offenders)
    expect([...ok].filter((k) => !now.has(k))).toEqual([])
  })
}

test('vi: one wording for sub-tasks in the list and the panel', () => {
  expect(vi['sub-tasks']).toBe(vi['Sub-tasks'])
})

test('vi: every value keeps the exact {placeholders} of its key', () => {
  expect(entries.filter(([k, v]) => ph(k) !== ph(v)).map(([k]) => k)).toEqual([])
})

test('vi: a lead is always a person in charge, never a team head', () => {
  expect(entries.filter(([, v]) => /trưởng (nhóm|dự án)/i.test(v)).map(([k]) => k)).toEqual([])
})

test('vi: no formal "nay" as a verb marker (only "hôm nay", "ngày nay", "đến nay")', () => {
  expect(entries.filter(([, v]) => /(?<!hôm |ngày |đến )\bnay\b/i.test(v)).map(([k]) => k)).toEqual([])
})

test('vi: trash is always "thùng rác"', () => {
  expect(entries.filter(([, v]) => /giỏ rác|sọt rác|thùng xóa|\btrash\b/i.test(v)).map(([k]) => k)).toEqual([])
  expect(entries.filter(([k, v]) => /\btrash\b/i.test(k) && /rác/i.test(v) && !/thùng rác/i.test(v)).map(([k]) => k)).toEqual([])
})

test('vi: sub-tasks are "việc con" or "nhiệm vụ con", never a half-translation', () => {
  const sub = entries.filter(([k]) => /sub-?tasks?\b/i.test(k))
  expect(sub.filter(([, v]) => /sub|task|tác vụ con|(việc|vụ) phụ/i.test(v.replace(/\{[^}]+\}/g, ""))).map(([k]) => k)).toEqual([])
  expect(sub.filter(([, v]) => !/\bcon\b/i.test(v) && !/\{[^}]+\}/.test(v) && !/\bcha\b/.test(v)).map(([k]) => k)).toEqual([])
})

test('vi: every key with a {placeholder} keeps the same count of each one', () => {
  const count = (s: string) => (s.match(/\{[^}]+\}/g) ?? []).reduce<Record<string, number>>((a, p) => ((a[p] = (a[p] ?? 0) + 1), a), {})
  expect(entries.filter(([k, v]) => JSON.stringify(count(k)) !== JSON.stringify(count(v))).map(([k]) => k)).toEqual([])
})
