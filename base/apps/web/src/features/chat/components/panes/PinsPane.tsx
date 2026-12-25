import { t } from '@/features/circleai/i18n'
import { toast } from 'sonner'
import { PinTack } from 'reicon-react'
import { Button } from '@/components/ui/button'
import { useChatContext } from '@/features/chat/api/chatContext'
import { useSetPinned } from '@/features/chat/api/mutations'
import { useConversation, usePins } from '@/features/chat/api/queries'
import type { Message } from '@/features/chat/api/types'
import { chatErrorMessage } from '@/features/chat/components/dialogs/channelLib'
import { MessageBody } from '@/features/chat/components/messages/MessageBody'
import { useMembers } from '@/features/workspaces/api'
import { MessageByline } from './MessageByline'
import { RightPane, RightPaneBody, RightPaneEmpty, RightPaneError, RightPaneLoading } from './RightPane'
import { useJumpToMessage } from './useJumpToMessage'

/** The pinned messages of a conversation, newest first. */
export function PinsPane({ conversationId }: { conversationId: string }) {
  const { workspaceId } = useChatContext()
  const pins = usePins(conversationId)
  const conversation = useConversation(conversationId).data
  const members = useMembers(workspaceId).data ?? []
  const setPinned = useSetPinned()
  const jump = useJumpToMessage()
  // a reader of a public channel who has not joined can look, but not change the pins
  const canUnpin = Boolean(conversation?.isMember && !conversation.archived)

  const unpin = (message: Message) => {
    setPinned.mutate(
      { message, pinned: false },
      { onError: (error) => toast.error(chatErrorMessage(error, t('Could not unpin the message. Try again.'), { forbidden: t('You cannot unpin messages here.') })) },
    )
  }

  return (
    <RightPane title={t('Pinned messages')}>
      <RightPaneBody>
        {pins.isPending ? (
          <RightPaneLoading />
        ) : pins.isError ? (
          <RightPaneError title={t('The pinned messages could not be loaded.')} onRetry={() => void pins.refetch()} />
        ) : pins.data.length === 0 ? (
          <RightPaneEmpty icon={PinTack} title={t('No pinned messages')} description={t('Pin a message to keep it here.')} />
        ) : (
          <ul aria-label={t('Pinned messages')} className="flex flex-col gap-1">
            {pins.data.map((message) => (
              <li key={message.id} className="flex flex-col gap-1 rounded-lg p-2 hover-fine:hover:bg-muted/50">
                <MessageByline message={message} members={members} profile />
                <MessageBody message={message} />
                <div className="-ml-2 flex items-center gap-1">
                  <Button variant="ghost" size="xs" onClick={() => jump(message)}>
                    {t('Jump')}
                  </Button>
                  {canUnpin ? (
                    <Button variant="ghost" size="xs" onClick={() => unpin(message)}>
                      {t('Unpin')}
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </RightPaneBody>
    </RightPane>
  )
}
