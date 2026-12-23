import type { ReactElement } from 'react'
import { SearchPicker } from '@/components/common/SearchPicker'
import { Button } from '@/components/ui/button'
import { DOC_TEMPLATES, type DocTemplate } from './templates'

const options = (inPlace: boolean) => DOC_TEMPLATES.filter((template) => !(inPlace && template.database)).map((template) => ({
  value: template.id,
  label: template.name,
  keywords: [template.description],
  icon: <i className={template.icon} aria-hidden />,
  hint: template.description,
}))

/** A searchable list of the page templates (arrow keys, Enter to pick, Esc to close). */
/** `inPlace` hides the templates that make a new database: they cannot fill a page that already exists. */
export function TemplatePicker({ trigger, onPick, inPlace = false }: { trigger: ReactElement; onPick: (template: DocTemplate) => void; inPlace?: boolean }) {
  return (
    <SearchPicker
      trigger={trigger}
      label="Templates"
      placeholder="Search templates"
      emptyText="No template matches"
      options={options(inPlace)}
      selected={[]}
      onSelect={(id) => {
        const template = DOC_TEMPLATES.find((item) => item.id === id)
        if (template) onPick(template)
      }}
    />
  )
}

const CHIPS = ['prd', 'meeting', 'brief', 'decision']

/** The empty page: four common starting points and the full list. */
export function TemplateChips({ onPick, disabled = false }: { onPick: (template: DocTemplate) => void; disabled?: boolean }) {
  return (
    <div role="group" aria-label="Start with a template" className="flex flex-wrap items-center gap-2 py-3 text-sm text-muted-foreground">
      <span>Start with a template</span>
      {DOC_TEMPLATES.filter((template) => CHIPS.includes(template.id)).map((template) => (
        <Button key={template.id} type="button" variant="outline" size="sm" disabled={disabled} onClick={() => onPick(template)}>
          <i className={template.icon} aria-hidden />
          {template.name}
        </Button>
      ))}
      <TemplatePicker inPlace onPick={onPick} trigger={<Button type="button" variant="ghost" size="sm" disabled={disabled}>More templates</Button>} />
    </div>
  )
}
