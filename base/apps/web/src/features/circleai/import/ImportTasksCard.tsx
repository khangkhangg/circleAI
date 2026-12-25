import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Modal } from '@/components/common/Modal'
import { SettingsCard } from '@/components/common/SettingsCard'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t, tn } from '@/features/circleai/i18n'
import { download } from '../components/download'
import {
  IMPORT_FIELDS,
  MAX_IMPORT_BYTES,
  useImportPreview,
  useImportRun,
  type ImportPreview,
  type ImportResult,
} from './api'
import { errorsCsv } from './errorsCsv'

const NONE = '__none'
const LABEL: Record<(typeof IMPORT_FIELDS)[number], string> = {
  title: 'Title',
  status: 'Status',
  assignee: 'Assignee',
  due: 'Due date',
  estimate: 'Estimate',
  labels: 'Labels',
  description: 'Description',
  priority: 'Priority',
}

/** Settings of a project: bring in tasks from a Linear, Jira or Notion CSV export. */
export function ImportTasksCard({ projectId, readOnly }: { projectId: string; readOnly: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <SettingsCard
      title={t('Import tasks')}
      description={t('Bring in tasks from a CSV file, such as an export from Linear, Jira or Notion.')}
      actions={
        readOnly ? undefined : (
          <Button type="button" variant="outline" onClick={() => setOpen(true)}>
            <i className="fa-solid fa-file-import" aria-hidden />
            {t('Import tasks')}
          </Button>
        )
      }
    >
      {open ? <ImportTasksDialog projectId={projectId} onClose={() => setOpen(false)} /> : null}
    </SettingsCard>
  )
}

function ImportTasksDialog({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const { workspace } = useWorkspace()
  const preview = useImportPreview(workspace.id, projectId)
  const run = useImportRun(workspace.id, projectId)
  const [step, setStep] = useState(0)
  const [text, setText] = useState('')
  const [found, setFound] = useState<ImportPreview | null>(null)
  const [mapping, setMapping] = useState<Record<string, string>>({})
  const [result, setResult] = useState<ImportResult | null>(null)
  const [problem, setProblem] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const choose = async (file: File | undefined) => {
    if (!file) return
    setProblem('')
    if (file.size > MAX_IMPORT_BYTES) {
      setProblem(t('The file is over 2 MB.'))
      return
    }
    const csv = await file.text()
    preview.mutate(csv, {
      onSuccess: (next) => {
        if (next.errors.length > 0) {
          setProblem(next.errors[0] ?? '')
          return
        }
        setText(csv)
        setFound(next)
        setMapping(next.mapping)
        setStep(1)
      },
      onError: () => setProblem(t('This file could not be read. Check it is a CSV.')),
    })
  }

  const start = () => {
    setStep(2)
    run.mutate(
      { csv_text: text, mapping },
      { onSuccess: setResult, onError: () => setProblem(t('The import could not finish. Try again.')) },
    )
  }

  const columns = found?.columns ?? []
  const items = [{ value: NONE, label: t('Not imported') }, ...columns.map((c) => ({ value: c, label: c }))]
  return (
    <Modal title={t('Import tasks')} description={t('Step {n} of 3', { n: step + 1 })} onClose={onClose} dismissible={!run.isPending}>
      {step === 0 ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">{t('Choose a CSV file, up to 2 MB and 5,000 rows.')}</p>
          <input ref={input} type="file" accept=".csv,text/csv" className="sr-only" aria-label={t('CSV file')} onChange={(e) => void choose(e.target.files?.[0])} />
          <Button type="button" variant="outline" disabled={preview.isPending} onClick={() => input.current?.click()}>
            <i className="fa-solid fa-file-csv" aria-hidden />
            {preview.isPending ? t('Reading...') : t('Choose file')}
          </Button>
        </div>
      ) : null}
      {step === 1 && found ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {IMPORT_FIELDS.map((field) => (
              <label key={field} className="flex flex-col gap-1 text-sm">
                <span className="font-medium">{t(LABEL[field])}</span>
                <Select
                  items={items}
                  value={mapping[field] ?? NONE}
                  onValueChange={(next) => setMapping((m) => ({ ...m, [field]: next === NONE ? '' : String(next ?? '') }))}
                >
                  <SelectTrigger aria-label={t(LABEL[field])} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {items.map((item) => (
                      <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
            ))}
          </div>
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>{columns.map((c) => <TableHead key={c}>{c}</TableHead>)}</TableRow>
              </TableHeader>
              <TableBody>
                {found.sample.map((row, i) => (
                  <TableRow key={i}>{columns.map((c) => <TableCell key={c} className="max-w-48 truncate">{row[c] ?? ''}</TableCell>)}</TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setStep(0)}>{t('Back')}</Button>
            <Button type="button" disabled={!mapping.title} onClick={() => setStep(2)}>{t('Review')}</Button>
          </div>
        </div>
      ) : null}
      {step === 2 && !run.isPending && !result && !problem ? (
        <div className="flex flex-col gap-4">
          <p className="text-sm">{t('Import the tasks from this file into the project? Rows already imported from the same file are skipped.')}</p>
          <ul className="text-sm text-muted-foreground">
            {IMPORT_FIELDS.filter((f) => mapping[f]).map((f) => (
              <li key={f}>{t(LABEL[f])}: {mapping[f]}</li>
            ))}
          </ul>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setStep(1)}>{t('Back')}</Button>
            <Button type="button" onClick={start}>{t('Import')}</Button>
          </div>
        </div>
      ) : null}
      {step === 2 && run.isPending ? (
        <div className="flex flex-col gap-2" role="status">
          <Progress value={null} />
          <p className="text-sm text-muted-foreground">{t('Importing tasks...')}</p>
        </div>
      ) : null}
      {problem ? <p role="alert" className="text-sm text-destructive">{problem}</p> : null}
      {result ? (
        <div className="flex flex-col gap-3" role="status">
          <ImportSummary result={result} />
          <div className="flex justify-end gap-2">
            {result.failed.length + (result.warnings?.length ?? 0) > 0 ? (
              <Button type="button" variant="outline" onClick={() => download('import-errors.csv', new Blob([errorsCsv(result.failed, result.warnings ?? [])], { type: 'text/csv' }))}>
                <i className="fa-solid fa-download" aria-hidden />
                {t('Download errors CSV')}
              </Button>
            ) : null}
            <Button type="button" onClick={onClose}>{t('Done')}</Button>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

const MAX_WARNINGS = 20

/** What a finished import did: counts, a collapsible warnings list, and statuses that were not found. */
export function ImportSummary({ result }: { result: ImportResult }) {
  const warnings = result.warnings ?? []
  const unknown = result.unknown_statuses ?? []
  return (
    <>
      <p className="text-sm">{t('{created} created, {skipped} skipped, {failed} failed.', { created: result.created, skipped: result.skipped, failed: result.failed.length })}</p>
      {warnings.length > 0 ? (
        <details className="text-sm text-muted-foreground">
          <summary className="cursor-pointer">{tn(warnings.length, '{count} warning', '{count} warnings')}</summary>
          <ul className="mt-1 flex flex-col gap-1">
            {warnings.slice(0, MAX_WARNINGS).map((w, i) => <li key={i}>{t('Row {row}: {reason}', { row: w.row, reason: w.reason })}</li>)}
            {warnings.length > MAX_WARNINGS ? <li>{t('and {count} more', { count: warnings.length - MAX_WARNINGS })}</li> : null}
          </ul>
        </details>
      ) : null}
      {unknown.length > 0 ? (
        <p className="text-sm text-muted-foreground">{t('Statuses not found, put in {status}: {names}', { status: result.first_status ?? '', names: unknown.join(', ') })}</p>
      ) : null}
    </>
  )
}
