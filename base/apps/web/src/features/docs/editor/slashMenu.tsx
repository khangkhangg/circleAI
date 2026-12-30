import { t } from '@/features/circleai/i18n'
import { filterSuggestionItems, insertOrUpdateBlockForSlashMenu } from '@blocknote/core/extensions'
import { getDefaultReactSlashMenuItems, type DefaultReactSuggestionItem } from '@blocknote/react'
import { DocumentText, Grid, Hierarchy, LampOn, Link2, Math as MathIcon } from 'reicon-react'
import { MATH_LANGUAGE, MERMAID_LANGUAGE } from '@orbit/editor/codeLanguages'
import { CALLOUT_DEFAULT_BACKGROUND } from '@orbit/editor/schema'
import type { PageEditorInstance } from '@orbit/editor/schema'
import { DOC_TEMPLATES } from '../templates/templates'
import { markdownToTaskBlocks } from './schema'

/** Group the custom page items join (the reference editor's default "Basic blocks" group). */
export const PAGE_ITEMS_GROUP = 'Basic blocks'

export interface PageSlashActions {
  onSubpage: () => void
  /** A database as a sub-page, linked from the current block, then opened. */
  onDatabase: () => void
  /** A database as a sub-page, shown in the page (an inline database block). Absent: not offered. */
  onInlineDatabase?: () => void
  /** A database picker, then a linked view block of it. Absent: not offered. */
  onLinkedView?: () => void
  onLinkPage: () => void
}

/**
 * "Sub-page", the database items and "Link a page" (the first and last ported from the old docs slash menu).
 * "Database – inline" and "Linked view of database" need a docs page to load databases in.
 */
export function pageSlashItems(actions: PageSlashActions): DefaultReactSuggestionItem[] {
  const inline: DefaultReactSuggestionItem[] = actions.onInlineDatabase
    ? [
        {
          title: t('Database – inline'),
          subtext: t('Add a database in this page'),
          aliases: ['database', 'inline', 'table', 'db'],
          group: PAGE_ITEMS_GROUP,
          icon: <Grid className="size-[18px]" />,
          onItemClick: actions.onInlineDatabase,
        },
      ]
    : []
  const linked: DefaultReactSuggestionItem[] = actions.onLinkedView
    ? [
        {
          title: t('Linked view of database'),
          subtext: t('Show an existing database with its own views'),
          aliases: ['linked', 'database', 'view', 'db'],
          group: PAGE_ITEMS_GROUP,
          icon: <Grid className="size-[18px]" />,
          onItemClick: actions.onLinkedView,
        },
      ]
    : []
  return [
    {
      title: t('Sub-page'),
      subtext: t('Create a page under this one'),
      aliases: ['subpage', 'new', 'under', 'page'],
      group: PAGE_ITEMS_GROUP,
      icon: <DocumentText className="size-[18px]" />,
      onItemClick: actions.onSubpage,
    },
    {
      title: t('Database – full page'),
      subtext: t('Create a database under this page'),
      aliases: ['database', 'table', 'db'],
      group: PAGE_ITEMS_GROUP,
      icon: <Grid className="size-[18px]" />,
      onItemClick: actions.onDatabase,
    },
    ...inline,
    ...linked,
    {
      title: t('Link a page'),
      subtext: t('Insert a link to an existing page'),
      aliases: ['link', 'reference', 'mention'],
      group: PAGE_ITEMS_GROUP,
      icon: <Link2 className="size-[18px]" />,
      onItemClick: actions.onLinkPage,
    },
  ]
}

/** "Callout" (Basic blocks): turns the empty line into a callout, or inserts one below. */
export function calloutSlashItem(editor: PageEditorInstance): DefaultReactSuggestionItem {
  return {
    title: t('Callout'),
    subtext: t('Make writing stand out'),
    aliases: ['callout', 'note', 'tip', 'warning', 'info'],
    group: PAGE_ITEMS_GROUP,
    icon: <LampOn className="size-[18px]" />,
    onItemClick: () => {
      // Turning a paragraph into a callout keeps same-named props, so the paragraph's `backgroundColor: 'default'`
      // would win over the callout default without this.
      insertOrUpdateBlockForSlashMenu(editor, { type: 'callout', props: { backgroundColor: CALLOUT_DEFAULT_BACKGROUND } })
    },
  }
}

/** "Mermaid diagram" (Basic blocks): a code block with the language `mermaid`, which shows its diagram below the code. */
export function mermaidSlashItem(editor: PageEditorInstance): DefaultReactSuggestionItem {
  return {
    title: t('Mermaid diagram'),
    subtext: t('Draw a diagram from text'),
    aliases: ['mermaid', 'diagram', 'flowchart', 'chart', 'graph', 'sequence'],
    group: PAGE_ITEMS_GROUP,
    icon: <Hierarchy className="size-[18px]" />,
    onItemClick: () => {
      insertOrUpdateBlockForSlashMenu(editor, {
        type: 'codeBlock',
        props: { language: MERMAID_LANGUAGE },
        content: 'flowchart TD\n  A[Start] --> B[End]',
      })
    },
  }
}

/** "Math" (Basic blocks): a code block with the language `latex`, which shows the formula. */
export function mathSlashItem(editor: PageEditorInstance): DefaultReactSuggestionItem {
  return {
    title: t('Math'),
    subtext: t('Write a formula'),
    aliases: ['math', 'latex', 'tex', 'equation', 'formula', 'katex'],
    group: PAGE_ITEMS_GROUP,
    icon: <MathIcon className="size-[18px]" />,
    onItemClick: () => {
      insertOrUpdateBlockForSlashMenu(editor, {
        type: 'codeBlock',
        props: { language: MATH_LANGUAGE },
        content: 'e^{i\\pi} + 1 = 0',
      })
    },
  }
}

/** "Inline math" (Basic blocks): a formula in the current sentence. */
export function inlineMathSlashItem(editor: PageEditorInstance): DefaultReactSuggestionItem {
  return {
    title: t('Inline math'),
    subtext: t('Formula inside a sentence'),
    aliases: ['inline', 'inline math', 'inline equation'],
    group: PAGE_ITEMS_GROUP,
    icon: <MathIcon className="size-[18px]" />,
    onItemClick: () => {
      editor.insertInlineContent([{ type: 'math', props: { latex: '' } }])
    },
  }
}

/** Inserts `item` right after the default item with `key` (e.g. Callout after Quote), else at the group start. */
export function insertAfterKey<T extends { group?: string; key?: string }>(items: readonly T[], key: string, item: T): T[] {
  const index = items.findIndex((candidate) => candidate.key === key && candidate.group === item.group)
  if (index === -1) return mergeSlashItems(items, [item], item.group)
  return [...items.slice(0, index + 1), item, ...items.slice(index + 1)]
}

/**
 * Inserts `custom` at the start of the `group` run inside `defaults`. The suggestion menu prints a group label
 * whenever the group changes between consecutive items, so the custom items must sit next to the existing
 * group members or the label would appear twice. Falls back to prepending when the group is absent.
 */
export function mergeSlashItems<T extends { group?: string }>(defaults: readonly T[], custom: readonly T[], group = PAGE_ITEMS_GROUP): T[] {
  const index = defaults.findIndex((item) => item.group === group)
  if (index === -1) return [...custom, ...defaults]
  return [...defaults.slice(0, index), ...custom, ...defaults.slice(index)]
}

/**
 * BlockNote's filter keeps the original order, so an alias hit can outrank a title hit ("/sub" selected
 * Heading 2 via its "subheading" alias before Sub-page). Puts groups with a title-prefix match first, and those
 * items first inside each group. Groups stay contiguous so each label is printed once.
 */
export function preferTitleMatches<T extends { title: string; group?: string }>(items: readonly T[], query: string): T[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return [...items]
  const titleHit = (item: T) => item.title.toLowerCase().startsWith(needle)
  const groupOrder = [...new Set(items.map((item) => item.group))]
  const hitGroups = new Set(items.filter(titleHit).map((item) => item.group))
  const rank = (item: T) => [hitGroups.has(item.group) ? 0 : 1, groupOrder.indexOf(item.group), titleHit(item) ? 0 : 1]
  return [...items].sort((a, b) => {
    const [ra, rb] = [rank(a), rank(b)]
    return ra[0] - rb[0] || ra[1] - rb[1] || ra[2] - rb[2]
  })
}

/** A new table starts 3 columns by 2 rows with its first row as the header (Notion, Linear). */
function headerRowTable(editor: PageEditorInstance, items: DefaultReactSuggestionItem[]): DefaultReactSuggestionItem[] {
  const cells = () => ({ cells: [[], [], []] })
  return items.map((item) =>
    item.title === 'Table'
      ? { ...item, onItemClick: () => { insertOrUpdateBlockForSlashMenu(editor, { type: 'table', content: { type: 'tableContent', headerRows: 1, rows: [cells(), cells()] } } as never) } }
      : item,
  )
}

/**
 * Slash menu items for the page editor: BlockNote's defaults (already limited to block types present in the
 * schema, so video/audio are gone while Image and File stay), Callout after Quote, Mermaid and Math after Code Block,
 * plus the page items, filtered by the typed query.
 */
function withCodePictures(editor: PageEditorInstance, items: DefaultReactSuggestionItem[]) {
  const withMermaid = insertAfterKey(items, 'code_block', mermaidSlashItem(editor))
  const index = withMermaid.findIndex((item) => item.title === t('Mermaid diagram'))
  const math = [mathSlashItem(editor), inlineMathSlashItem(editor)]
  if (index === -1) return mergeSlashItems(withMermaid, math)
  return [...withMermaid.slice(0, index + 1), ...math, ...withMermaid.slice(index + 1)]
}

export function getPageSlashMenuItems(editor: PageEditorInstance, actions: PageSlashActions, query: string): DefaultReactSuggestionItem[] {
  const defaults = insertAfterKey(headerRowTable(editor, getDefaultReactSlashMenuItems(editor)), 'quote', calloutSlashItem(editor))
  const blocks = mergeSlashItems(withCodePictures(editor, defaults), pageSlashItems(actions))
  // Templates sit right after Basic blocks (before Media and Advanced)
  const end = blocks.findLastIndex((item) => item.group === PAGE_ITEMS_GROUP) + 1
  const merged = [...blocks.slice(0, end), ...templateSlashItems(editor), ...blocks.slice(end)]
  return localized(preferTitleMatches(filterSuggestionItems(merged, query), query))
}

/** Slash menu items for task descriptions and comments: the page items without Sub-page and Link a page. */
export function getTaskSlashMenuItems(editor: PageEditorInstance, query: string, onTemplate?: () => void): DefaultReactSuggestionItem[] {
  const defaults = insertAfterKey(headerRowTable(editor, getDefaultReactSlashMenuItems(editor)), 'quote', calloutSlashItem(editor))
  const items = withCodePictures(editor, defaults)
  const all = onTemplate ? [...items, { title: t('Template...'), subtext: t('Start from a template'), aliases: ['template', 'templates'], group: PAGE_ITEMS_GROUP, icon: <DocumentText className="size-[18px]" />, onItemClick: () => { markSlashPick(editor); onTemplate() } }] : items
  return localized(preferTitleMatches(filterSuggestionItems(all, query), query))
}

/** Editors whose last slash pick has deleted its "/query" and now waits for the blocks (a template chooser, say). */
const slashPicked = new WeakSet<object>()
export const markSlashPick = (editor: PageEditorInstance) => void slashPicked.add(editor)

/**
 * The slash query "/Templ" is typed text and its delete is a history step of its own, so one undo of a template used to
 * bring "/Templ" back. After a slash pick, those two steps are undone first (the history drops them when the blocks go in),
 * so one undo of the blocks leaves the page as it was before the "/".
 */
function dropSlashSteps(editor: PageEditorInstance) {
  const now = JSON.stringify(editor.document)
  let undone = 0
  while (undone < 3 && (undone === 0 || JSON.stringify(editor.document) !== now)) {
    editor.undo()
    undone += 1
  }
  if (JSON.stringify(editor.document) === now) return
  for (let step = 0; step < undone; step += 1) editor.redo()
}

/** Blocks at the cursor block: an empty paragraph is replaced, otherwise they follow it. One transaction, so one undo. */
export function insertBlocksAtCursor(editor: PageEditorInstance, blocks: unknown[]) {
  if (slashPicked.delete(editor)) dropSlashSteps(editor)
  const block = editor.getTextCursorPosition().block
  if (block.type === 'paragraph' && Array.isArray(block.content) && block.content.length === 0) editor.replaceBlocks([block], blocks as never)
  else editor.insertBlocks(blocks as never, block, 'after')
}

/** The page templates (the blank one adds nothing): choosing one inserts its blocks at the cursor. */
export function templateSlashItems(editor: PageEditorInstance): DefaultReactSuggestionItem[] {
  return DOC_TEMPLATES.filter((template) => template.markdown.trim()).map((template) => ({
    title: template.name,
    subtext: template.description,
    aliases: ['template', template.id],
    group: t('Templates'),
    icon: <i className={template.icon} aria-hidden />,
    onItemClick: () => { markSlashPick(editor); insertBlocksAtCursor(editor, markdownToTaskBlocks(template.markdown)) },
  }))
}

/** BlockNote's own rows are English: titles and subtexts go through `t()` (aliases stay English, so search still works). */
function localized(items: DefaultReactSuggestionItem[]): DefaultReactSuggestionItem[] {
  return items.map((item) => ({ ...item, title: t(item.title), subtext: item.subtext && t(item.subtext) }))
}
