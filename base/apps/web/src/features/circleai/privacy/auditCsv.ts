import { BOM, cell } from '../import/errorsCsv'

/** The audit log as a CSV file. Names and titles come from people, so `cell` stops a leading = + - @ running as a formula. */
export const auditCsv = (rows: { at: string; who: string; what: string }[]) =>
  BOM + ['When,Who,What', ...rows.map((row) => [row.at, row.who, row.what].map(cell).join(','))].join('\r\n')
