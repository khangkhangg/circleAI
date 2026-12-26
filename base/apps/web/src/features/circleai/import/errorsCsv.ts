export const BOM = '\ufeff'

/** A cell that starts with = + - @ is a formula in a spreadsheet: a quote goes in front, unless it is a plain number. */
export const cell = (value: string | number | null | undefined) => {
  const text = value == null ? '' : String(value)
  const risky = /^[\t\r]/.test(text) || (/^[=+\-@]/.test(text) && Number.isNaN(Number(text)))
  return `"${(risky ? `'${text}` : text).replace(/"/g, '""')}"`
}

/** The BOM makes Excel read the file as UTF-8, so Vietnamese reasons stay readable. */
export function errorsCsv(failed: { row: number; reason: string }[], warnings: { row: number; reason: string }[] = []): string {
  if (!warnings.length) return BOM + ['Row,Reason', ...failed.map((f) => `${f.row},${cell(f.reason)}`)].join('\r\n')
  const line = (kind: string) => (f: { row: number; reason: string }) => `${f.row},${cell(f.reason)},${kind}`
  return BOM + ['Row,Reason,Kind', ...failed.map(line('error')), ...warnings.map(line('warning'))].join('\r\n')
}
