// Entries and rules of the page body's "@" picker (see `MentionMenu`).
import type { Transaction } from '@tiptap/pm/state'
import type { DefaultReactSuggestionItem } from '@blocknote/react'
import { DocumentText as FileText } from 'reicon-react'
import { t } from '@/features/circleai/i18n'
import type { PageSummary } from '@orbit/api/generated/types.gen'
import { Emoji } from '@/components/common/Emoji'
import { ancestorsOf, pageTitle } from '../pageTree'
import { relativeEditTime } from '../lastEdited'
import { UserAvatar } from '@/components/common/UserAvatar'
import { filterPageMentionCandidates, PRIVATE_PAGE_HINT, type PageMentionMember, type PageMentionOptions } from './pageMentions'
import type { PageEditorInstance } from '@orbit/editor/schema'

/** Picker entries for `query`; a private page's entries sit under the "only you" hint. */
export function pageMentionItems(
  options: Pick<PageMentionOptions, 'candidates' | 'privatePage'>,
  query: string,
  insert: (member: PageMentionMember) => void,
): DefaultReactSuggestionItem[] {
  return filterPageMentionCandidates(options.candidates, query).map((member) => ({
    title: member.name,
    subtext: member.handle ?? member.email,
    icon: <UserAvatar user={{ name: member.name, color: member.color ?? 'var(--muted-foreground)', avatarUrl: member.avatarUrl }} size={24} />,
    group: options.privatePage ? PRIVATE_PAGE_HINT : undefined,
    onItemClick: () => insert(member),
  }))
}

/** "@" page rows: pages whose title has `query`, at most 6, with the parent path as the second line. */
export function pageLinkItems(
  pages: PageMentionOptions['pages'],
  query: string,
  insert: (page: PageSummary) => void,
): DefaultReactSuggestionItem[] {
  const needle = query.trim().toLowerCase()
  if (!pages || !needle) return []
  return pages
    .filter((page) => pageTitle(page).toLowerCase().includes(needle))
    .slice(0, 6)
    .map((page, i) => ({
      // BlockNote keys rows by title, so pad with zero-width spaces to keep same-title pages distinct
      title: pageTitle(page) + '\u200b'.repeat(i),
      subtext: ancestorsOf(pages, page.id).map(pageTitle).join(' / ') || t('Edited {when}', { when: relativeEditTime(Date.parse(page.updated_at), Date.now()) }),
      icon: page.icon ? <Emoji value={page.icon} /> : <FileText className="size-4" />,
      group: t('Pages'),
      onItemClick: () => insert(page),
    }))
}

/** Inserts the inline page link "Link a page" makes (and a space after it). */
export function insertPageLink(editor: PageEditorInstance, page: PageSummary) {
  editor.insertInlineContent([{ type: 'link', href: `${window.location.origin}/docs/${page.id}`, content: pageTitle(page) }, ' '])
}

/** Inserts a mention chip (and a space after it) at the cursor. */
export function insertPageMention(editor: PageEditorInstance, member: PageMentionMember) {
  editor.insertInlineContent([{ type: 'mention', props: { userId: member.id, name: member.name } }, ' '])
}

/** "@" opens the picker only at a word start (not inside "a@b.c") and never in code blocks. */
export function mentionTriggerAllowed(tr: Transaction): boolean {
  const { $from } = tr.selection
  if ($from.parent.type.spec.code) return false
  const before = $from.parent.textBetween(Math.max(0, $from.parentOffset - 1), $from.parentOffset, undefined, '￼')
  return before === '' || /\s/.test(before)
}
