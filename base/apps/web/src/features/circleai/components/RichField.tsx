import { Suspense, useRef, type CSSProperties } from 'react'
import { EditorFallback, PageEditor } from '@/features/tasks/components/lazyEditor'
import { t } from '@/features/circleai/i18n'
import { blocksToMarkdown } from './blocksMarkdown'
import { useAutosave } from './useAutosave'

/**
 * A long text field with the docs editor (slash menu, markdown shortcuts, lists, code) for text the server keeps
 * as markdown. `onSave` runs a pause after the last edit and on blur, Esc or leaving. Pass `onChange` instead to
 * collect the text into a form. The editor is keyed by `id`, so a different record starts a fresh editor.
 */
export function RichField({ id, value, blocks, onSave, onChange, readOnly = false, framed = true, placeholder = 'description', label, wide = false, onEscape, onSubmit, autoFocus, delay }: {
  id: string
  value: string
  /** The saved editor blocks, when the record has them: they keep colours, tables and mentions that markdown drops. */
  blocks?: unknown[] | null
  /** The blocks come second: the server keeps markdown for search and old clients, blocks for the next open. */
  onSave?: (markdown: string, blocks?: unknown[]) => Promise<unknown> | void
  onChange?: (markdown: string, blocks?: unknown[]) => void
  readOnly?: boolean
  /** Border, padding and a focus ring for dialogs and forms; off where the field is a page body. */
  framed?: boolean
  placeholder?: 'description' | 'comment' | 'reply' | 'entry' | 'note' | 'decision'
  label: string
  /** Room for the block side menu (dialogs and pages), off for narrow inline fields. */
  wide?: boolean
  onEscape?: () => void
  /** Cmd or Ctrl+Enter, to add or send the form this field sits in. */
  onSubmit?: () => void
  /** Put the caret in the field when it appears (a dialog whose first field this is). */
  autoFocus?: boolean
  delay?: number
}) {
  const latest = useRef<unknown[] | undefined>(undefined)
  const save = useAutosave(value, (text) => onSave?.(text, latest.current), delay)
  const flush = save.flush
  return (
    <div onBlur={flush} className="flex flex-col gap-1">
      <div data-rich-field data-framed={framed ? 'true' : undefined} style={placeholder === 'decision' ? ({ '--rich-hint': JSON.stringify(t('Why did we decide this? Write the reason people will need later.')) } as CSSProperties) : undefined} className={framed ? 'min-h-24 rounded-md border border-border px-3 py-2 focus-within:ring-2 focus-within:ring-ring' : undefined}>
      <Suspense fallback={<EditorFallback />}>
        <PageEditor
          key={id}
          pageId={`rich:${id}`}
          profile="task"
          fileScope={undefined}
          initialContent={blocks?.length ? blocks : undefined}
          initialMarkdown={value || undefined}
          editable={!readOnly}
          placeholder={placeholder}
          sideMenu={wide}
          ariaLabel={label}
          submitShortcut={onSubmit}
          autoFocus={autoFocus}
          onEscape={() => { flush(); onEscape?.() }}
          onChange={(content) => {
            const markdown = blocksToMarkdown(content)
            latest.current = content
            onChange?.(markdown, content)
            if (onSave) save.change(markdown)
          }}
        />
      </Suspense>
      </div>
      {onSave && !readOnly ? (
        <span role="status" className="min-h-4 text-xs text-muted-foreground">
          {save.state === 'saving' ? t('Saving...') : save.state === 'saved' ? t('Saved') : save.state === 'failed' ? t('Not saved. Try again.') : t('Saves as you type')}
        </span>
      ) : null}
    </div>
  )
}
