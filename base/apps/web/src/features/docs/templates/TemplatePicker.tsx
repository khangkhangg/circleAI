import type { ReactElement } from 'react'
import { SearchPicker } from '@/components/common/SearchPicker'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { DOC_TEMPLATES, type DocTemplate } from './templates'

/** A database template cannot fill a page that already exists, so it only shows when `onCreate` makes a new page. */
const options = (hideDatabases: boolean) =>
  DOC_TEMPLATES.filter((template) => !(hideDatabases && template.database)).map((template) => ({
    value: template.id,
    label: template.name,
    keywords: [template.description],
    icon: <i className={template.icon} aria-hidden />,
    hint: template.description,
  badge: template.isNew ? <span className="ml-2 rounded-full bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">{t('New')}</span> : undefined,
  }))

/**
 * A searchable list of the page templates (arrow keys, Enter to pick, Esc to close). `inPlace` is for a page that
 * already exists: database templates then need `onCreate`, which makes a new page, and are hidden without it.
 */
export function TemplatePicker({
  trigger,
  onPick,
  inPlace = false,
  onCreate,
}: {
  trigger: ReactElement
  onPick: (template: DocTemplate) => void
  inPlace?: boolean
  onCreate?: (template: DocTemplate) => void
}) {
  return (
    <SearchPicker className="min-w-[28rem] max-sm:min-w-0 max-w-[calc(100vw-2rem)]"
      trigger={trigger}
      label={t('Templates')}
      placeholder={t('Search templates')}
      emptyText="No template matches"
      options={options(inPlace && !onCreate)}
      selected={[]}
      onSelect={(id) => {
        const template = DOC_TEMPLATES.find((item) => item.id === id)
        if (!template) return
        if (inPlace && template.database && onCreate) onCreate(template)
        else onPick(template)
      }}
    />
  )
}

/** The empty page shows this many chips; the rest sit behind "More templates". */
const CHIP_LIMIT = 5

/** The empty page: the first few templates as chips (Blank is the empty page itself), and a search for the rest. */
export function TemplateChips({
  onPick,
  onCreate,
  disabled = false,
}: {
  onPick: (template: DocTemplate) => void
  onCreate?: (template: DocTemplate) => void
  disabled?: boolean
}) {
  return (
    <div role="group" aria-label={t('Start with a template')} className="flex flex-wrap items-center gap-2 py-3 text-sm text-muted-foreground">
      <span>{t('Start with a template')}</span>
      {DOC_TEMPLATES.filter((template) => template.id !== 'blank' && !template.database).slice(0, CHIP_LIMIT).map((template) => (
        <Button key={template.id} type="button" variant="outline" size="sm" disabled={disabled} onClick={() => onPick(template)}>
          <i className={template.icon} aria-hidden />
          {template.name}
        </Button>
      ))}
      <TemplatePicker inPlace onPick={onPick} onCreate={onCreate} trigger={<Button type="button" variant="outline" size="sm" disabled={disabled}>{t('More templates')}</Button>} />
    </div>
  )
}
