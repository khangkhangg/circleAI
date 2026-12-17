import { Fragment } from 'react'
import { PageMentionChip } from '@/features/docs/editor/PageMentionChip'

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** A posted comment: each `@Name` of a member shows as a mention chip, the rest stays text. */
export function CommentText({ text, members }: { text: string; members: readonly { id: string; name: string }[] }) {
  const named = [...members].sort((a, b) => b.name.length - a.name.length)
  if (!named.length) return <>{text}</>
  const pattern = new RegExp(`@(${named.map((member) => escape(member.name)).join('|')})(?![\\p{L}\\p{N}])`, 'gu')
  const parts = text.split(pattern)
  // split with one capture group: odd entries are the names
  return (
    <>
      {parts.map((part, index) => {
        const member = index % 2 ? named.find((row) => row.name === part) : undefined
        return <Fragment key={index}>{member ? <PageMentionChip userId={member.id} name={member.name} /> : part}</Fragment>
      })}
    </>
  )
}
