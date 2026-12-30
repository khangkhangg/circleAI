import { t } from '@/features/circleai/i18n'
import { useState } from 'react'
import { Paperclip2, Search4 } from 'reicon-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Toggle } from '@/components/ui/toggle'
import { useChatContext } from '@/features/chat/api/chatContext'
import { useConversations, useSearchMessages } from '@/features/chat/api/queries'
import type { Conversation, SearchHit } from '@/features/chat/api/types'
import { decodeMentions } from '@/features/chat/lib/mentionTokens'
import { conversationTitle } from '@/features/chat/lib/sidebar'
import { useMembers } from '@/features/workspaces/api'
import type { User } from '@/features/workspaces/models'
import { leadToFirstMatch, splitByRanges } from './highlight'
import { MessageByline } from './MessageByline'
import { RightPane, RightPaneBody, RightPaneEmpty, RightPaneError, RightPaneLoading } from './RightPane'
import { useJumpToMessage } from './useJumpToMessage'

const ANYONE = 'anyone'

/** Search results for the query in the conversation header, with filters. A click on a result goes to the message. */
export function SearchPane({ conversationId, query }: { conversationId: string; query: string }) {
  const { workspaceId, currentUserId } = useChatContext()
  const members = useMembers(workspaceId).data ?? []
  const conversations = useConversations().data ?? []
  const jump = useJumpToMessage()
  const [thisConversation, setThisConversation] = useState(true)
  const [authorId, setAuthorId] = useState(ANYONE)
  const [hasFile, setHasFile] = useState(false)

  const text = query.trim()
  const search = useSearchMessages({
    query: text,
    conversationId: thisConversation ? conversationId : undefined,
    authorId: authorId === ANYONE ? undefined : authorId,
    hasFile: hasFile || undefined,
  })
  // the same rule as the hook: nothing is searched until there is a query or a filter
  const searching = text !== '' || authorId !== ANYONE || hasFile
  const hits = search.data?.pages.flatMap((page) => page.items) ?? []
  const authorOptions = [{ value: ANYONE, label: t('Anyone') }, ...[...members].sort((a, b) => a.name.localeCompare(b.name)).map((member) => ({ value: member.id, label: member.name }))]

  return (
    <RightPane title={t('Search')}>
      <div role="group" aria-label={t('Filters')} className="flex shrink-0 flex-wrap items-center gap-1.5 border-b p-2">
        <Toggle variant="outline" size="sm" pressed={thisConversation} onPressedChange={setThisConversation}>
          {t('This conversation')}
        </Toggle>
        <Select items={authorOptions} value={authorId} onValueChange={(value) => setAuthorId(value as string)}>
          <SelectTrigger size="sm" aria-label={t('From a member')} className="w-auto max-w-44">
            <SelectValue>{(value: string) => (value === ANYONE ? t('From…') : t('From {name}', { name: members.find((member) => member.id === value)?.name ?? t('a member') }))}</SelectValue>
          </SelectTrigger>
          <SelectContent align="start" alignItemWithTrigger={false} className="w-auto min-w-44">
            {authorOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Toggle variant="outline" size="sm" pressed={hasFile} onPressedChange={setHasFile}>
          {t('Has file')}
        </Toggle>
      </div>
      <RightPaneBody>
        {!searching ? (
          <RightPaneEmpty icon={Search4} title={t('Search messages')} description={t('Type in the search field of the conversation, or choose a filter.')} />
        ) : search.isPending ? (
          <RightPaneLoading />
        ) : search.isError ? (
          <RightPaneError title={t('The search results could not be loaded.')} onRetry={() => void search.refetch()} />
        ) : hits.length === 0 ? (
          <RightPaneEmpty
            icon={Search4}
            title={text ? t('No results for "{text}"', { text }) : t('No results')}
            description={thisConversation ? t('Nothing matches in this conversation.') : t('Try other words or remove a filter.')}
            action={
              thisConversation ? (
                <Button variant="outline" size="sm" onClick={() => setThisConversation(false)}>
                  {t('Search all conversations')}
                </Button>
              ) : null
            }
          />
        ) : (
          <>
            <ul aria-label={t('Search results')} className="flex flex-col gap-1">
              {hits.map((hit) => (
                <li key={hit.message.id}>
                  <SearchResult
                    hit={hit}
                    members={members}
                    conversations={conversations}
                    // a result names its conversation only when the search covers all of them
                    conversation={thisConversation ? undefined : conversations.find((conversation) => conversation.id === hit.conversationId)}
                    currentUserId={currentUserId ?? ''}
                    onOpen={() => jump(hit.message)}
                  />
                </li>
              ))}
            </ul>
            {search.hasNextPage ? (
              <Button variant="outline" size="sm" className="mx-auto mt-2" disabled={search.isFetchingNextPage} onClick={() => void search.fetchNextPage()}>
                {search.isFetchingNextPage ? t('Loading…') : t('Load more')}
              </Button>
            ) : null}
          </>
        )}
      </RightPaneBody>
    </RightPane>
  )
}

interface SearchResultProps {
  hit: SearchHit
  members: readonly User[]
  conversations: readonly Conversation[]
  conversation: Conversation | undefined
  currentUserId: string
  onOpen: () => void
}

/**
 * One result: the whole row is the button that goes to the message. The text is the message source with the matches
 * marked (`ranges` are offsets in the stored body), mentions shown as names.
 */
export function SearchResult({ hit, members, conversations, conversation, currentUserId, onOpen }: SearchResultProps) {
  const { message } = hit
  const segments = leadToFirstMatch(splitByRanges(message.body, hit.ranges))
  // `#name` can point to a channel only; a DM has no name
  const channels = conversations.filter((item) => item.kind !== 'dm')
  const files = message.attachments.length
  return (
    <button type="button" className="flex w-full flex-col items-stretch gap-1 rounded-md p-2 text-left font-normal hover:bg-hover focus-visible:shadow-focus focus-visible:outline-none" onClick={onOpen}>
      <MessageByline message={message} members={members}>
        {conversation ? (
          <span className="truncate text-xs text-muted-foreground">
            in {conversation.kind === 'dm' ? '' : '#'}
            {conversationTitle(conversation, members, currentUserId)}
          </span>
        ) : null}
      </MessageByline>
      {message.body ? (
        <span className="line-clamp-2 text-sm break-words whitespace-pre-wrap text-foreground">
          {segments.map((segment, index) =>
            segment.match ? (
              <mark key={index} className="rounded-xs bg-primary/20 text-foreground">
                {decodeMentions(segment.text, members, channels)}
              </mark>
            ) : (
              decodeMentions(segment.text, members, channels)
            ),
          )}
        </span>
      ) : (
          <span className="text-sm text-muted-foreground">{files > 0 ? t('Attachment') : t('No text')}</span>
        )}
      {files > 0 ? (
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Paperclip2 aria-hidden className="size-3.5" />
          {files === 1 ? message.attachments[0].fileName : t('{count} files', { count: files })}
        </span>
      ) : null}
    </button>
  )
}
