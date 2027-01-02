import { useContext } from 'react'
import { Link } from 'react-router'
import { ChatContext } from '@/features/chat/api/chatContext'
import { useSearchMessages } from '@/features/chat/api/queries'
import type { SearchHit } from '@/features/chat/api/types'
import { findTaskIds } from '@/features/chat/components/messages/taskIds'
import { authorName, useChatPeople } from '@/features/chat/components/messages/people'
import { messagePath } from '@/features/chat/chatRoutes'
import { relativeTime } from '@/lib/format'
import { t } from '@/features/circleai/i18n'
import { SectionTitle } from '../components/SectionTitle'

/** The hits whose text names this task (a search for ENG-12 also finds ENG-123). */
export function mentioning(hits: SearchHit[], identifier: string): SearchHit[] {
  const key = identifier.replace(/-\d+$/, '')
  return hits.filter((hit) => findTaskIds(hit.message.body, [key]).some((match) => match.identifier === identifier))
}

/** Chat messages that name this task, each a link to the message. Nothing while there are none, or with no chat. */
export function ChatMentions({ identifier }: { identifier: string }) {
  return useContext(ChatContext)?.client ? <Mentions identifier={identifier} /> : null
}

function Mentions({ identifier }: { identifier: string }) {
  const people = useChatPeople()
  const search = useSearchMessages({ query: identifier })
  const hits = mentioning(search.data?.pages.flatMap((page) => page.items) ?? [], identifier).slice(0, 5)
  if (hits.length === 0) return null
  return (
    <section aria-label={t('Discussed in chat')} className="flex flex-col gap-2" data-slot="chat-mentions">
      <SectionTitle small>{t('Discussed in chat')}</SectionTitle>
      <ul className="flex flex-col">
        {hits.map(({ message }) => (
          <li key={message.id}>
            <Link to={messagePath(message)} className="flex min-h-row items-center gap-2 rounded-md px-2 text-sm hover-fine:hover:bg-hover focus-visible:ring-2">
              <span className="shrink-0 font-medium">{authorName(people, message.authorId)}</span>
              <span className="min-w-0 flex-1 truncate text-muted-foreground">{message.body}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{relativeTime(new Date(message.createdAt).toISOString())}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
