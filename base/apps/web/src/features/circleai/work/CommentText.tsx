import { Fragment } from 'react'
import { PageMentionChip } from '@/features/docs/editor/PageMentionChip'

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The picker adds a space after a mention and typing adds another: one is enough. */
export function trimMentionSpaces(text: string, members: readonly { name: string }[]) {
  return members.reduce((out, member) => out.replace(new RegExp(`(@${escape(member.name)}) {2,}`, 'g'), '$1 '), text)
}

/** The editor saves Shift+Enter as a markdown hard break (backslash, newline). */
const hardBreaks = (text: string) => text.replace(/\\\n/g, '\n')

/** A posted comment: each `@Name` of a member shows as a mention chip, the rest stays text. */
export function CommentText({ text, members }: { text: string; members: readonly { id: string; name: string }[] }) {
  const named = [...members].sort((a, b) => b.name.length - a.name.length)
  if (!named.length) return <span className="whitespace-pre-wrap">{hardBreaks(text)}</span>
  const pattern = new RegExp(`@(${named.map((member) => escape(member.name)).join('|')})(?![\\p{L}\\p{N}])`, 'gu')
  const parts = hardBreaks(text).split(pattern)
  // split with one capture group: odd entries are the names
  return (
    <span className="whitespace-pre-wrap">
      {parts.map((part, index) => {
        const member = index % 2 ? named.find((row) => row.name === part) : undefined
        return <Fragment key={index}>{member ? <PageMentionChip userId={member.id} name={member.name} /> : index % 2 === 0 && index > 0 ? part.replace(/^ {2,}/, ' ') : part}</Fragment>
      })}
    </span>
  )
}
