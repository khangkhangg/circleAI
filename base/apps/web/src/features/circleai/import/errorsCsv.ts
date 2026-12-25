/** A cell that starts with = + - or @ is a formula in a spreadsheet, so those characters are cut off on export. */
const cell = (value: string | number) => `"${String(value).replace(/^[=+\-@\s]+/, '').replace(/"/g, '""')}"`

export function errorsCsv(failed: { row: number; reason: string }[], warnings: { row: number; reason: string }[] = []): string {
  if (!warnings.length) return ['Row,Reason', ...failed.map((f) => `${f.row},${cell(f.reason)}`)].join('\r\n')
  const line = (kind: string) => (f: { row: number; reason: string }) => `${f.row},${cell(f.reason)},${kind}`
  return ['Row,Reason,Kind', ...failed.map(line('error')), ...warnings.map(line('warning'))].join('\r\n')
}
