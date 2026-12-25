import { t } from '@/features/circleai/i18n'
import { useState } from 'react'
import { toast } from 'sonner'
import { Crown, People, User as UserIcon, UserAdd } from 'reicon-react'
import { ProfileTrigger } from '@/components/common/ProfileTrigger'
import { Tip } from '@/components/common/Tip'
import { UserAvatar } from '@/components/common/UserAvatar'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useChatContext } from '@/features/chat/api/chatContext'
import { useAddMembers, useOpenDm, useRemoveMember } from '@/features/chat/api/mutations'
import { useConversation } from '@/features/chat/api/queries'
import type { Conversation } from '@/features/chat/api/types'
import { canAddPeople, canManageChannel, chatErrorMessage, dmErrorMessage, addablePeople } from '@/features/chat/components/dialogs/channelLib'
import { memberGroups } from '@/features/chat/lib/memberGroups'
import { MemberPicker } from '@/features/chat/components/dialogs/MemberPicker'
import { useChatNavigation } from '@/features/chat/useChatNavigation'
import { CustomStatusText } from '@/features/realtime/components/CustomStatusText'
import { presenceOf, usePresence } from '@/features/realtime/presence'
import { useMembers } from '@/features/workspaces/api'
import type { User } from '@/features/workspaces/models'
import { RightPane, RightPaneBody, RightPaneEmpty, RightPaneError, RightPaneLoading } from './RightPane'
import { GuestBadge } from '@/components/common/GuestBadge'

/**
 * The people in a conversation, laid out like Discord's member list: online people under their role, offline people
 * dimmed at the end. A click on a person opens the direct message with them.
 */
export function MembersPane({ conversationId }: { conversationId: string }) {
  const { workspaceId, currentUserId } = useChatContext()
  const conversationQuery = useConversation(conversationId)
  const membersQuery = useMembers(workspaceId)
  const presence = usePresence()
  const openDm = useOpenDm()
  const removeMember = useRemoveMember()
  const { openConversation } = useChatNavigation()

  const conversation = conversationQuery.data
  const members = membersQuery.data ?? []
  const currentUser = members.find((member) => member.id === currentUserId)
  const people = (conversation?.memberIds ?? []).flatMap((id) => members.find((member) => member.id === id) ?? [])
  const groups = memberGroups(people, presence)
  // every workspace member stays in a public channel, and removing yourself is "Leave" in the conversation menu
  const canRemove = Boolean(conversation && conversation.kind === 'private' && !conversation.isDefault && canManageChannel(conversation, currentUser))

  const message = (person: User) => {
    if (openDm.isPending) return
    openDm.mutate(person.id === currentUserId ? [] : [person.id], {
      onSuccess: (dm) => openConversation(dm.id),
      onError: (error) => toast.error(dmErrorMessage(error, t('Could not open the conversation with {name}. Try again.', { name: person.name }))),
    })
  }

  const remove = (person: User) => {
    removeMember.mutate(
      { conversationId, userId: person.id },
      {
        onError: (error) =>
          toast.error(chatErrorMessage(error, t('Could not remove {name}. Try again.', { name: person.name }), { forbidden: t('Only the channel creator and workspace owners and admins can remove people.') })),
      },
    )
  }

  return (
    <RightPane
      title={t('Members')}
      actions={conversation && canAddPeople(conversation, currentUser) ? <AddPeople conversation={conversation} people={addablePeople(conversation, members, currentUserId)} /> : null}
    >
      <RightPaneBody className="pt-0">
        {conversationQuery.isPending || membersQuery.isPending ? (
          <RightPaneLoading />
        ) : conversationQuery.isError || membersQuery.isError ? (
          <RightPaneError
            title={t('The members could not be loaded.')}
            onRetry={() => {
              void conversationQuery.refetch()
              void membersQuery.refetch()
            }}
          />
        ) : people.length === 0 ? (
          <RightPaneEmpty icon={People} title={t('No members to show')} description={t('Open a conversation from the sidebar to see who is in it.')} />
        ) : (
          groups.map((group) => (
            <section key={group.label} aria-label={`${group.label}, ${group.people.length}`} data-online={group.online} className="group/members">
              <h3 className="px-2 pt-4 pb-1 text-xs font-semibold text-muted-foreground">
                {group.label} — {group.people.length}
              </h3>
              <ul className="flex flex-col gap-px">
                {group.people.map((person) => {
                  const shown = presenceOf(presence, person.id)
                  return (
                    <li
                      key={person.id}
                      className="group flex items-center gap-1 rounded-md transition-colors duration-150 ease-out focus-within:bg-muted hover-fine:hover:bg-muted group-data-[online=false]/members:opacity-40 group-data-[online=false]/members:focus-within:opacity-100 group-data-[online=false]/members:hover-fine:hover:opacity-100"
                    >
                      <Tip label={person.id === currentUserId ? t('Message yourself') : t('Message {name}', { name: person.name })}>
                        <Button
                          variant="ghost"
                          className="h-[42px] min-w-0 flex-1 justify-start gap-3 px-2 text-base font-medium text-muted-foreground group-focus-within:text-foreground hover:bg-transparent hover-fine:group-hover:text-foreground dark:hover:bg-transparent"
                          onClick={() => message(person)}
                        >
                          <UserAvatar user={person} size={32} status={shown.status} />
                          <span className="flex min-w-0 flex-col items-start leading-tight">
                            <span className="flex max-w-full min-w-0 items-center gap-1.5">
                              <span className="truncate">{person.name}</span>
                              {person.role === 'Owner' ? (
                                <>
                                  <Crown className="size-3.5 shrink-0 text-amber-500" aria-hidden="true" />
                                  <span className="sr-only">{t('Workspace owner')}</span>
                                </>
                              ) : person.role === 'Guest' ? (
                                <GuestBadge />
                              ) : null}
                            </span>
                            {shown.emoji !== null || shown.text !== null ? (
                              <span className="max-w-full truncate text-xs font-normal text-muted-foreground">
                                <CustomStatusText emoji={shown.emoji} text={shown.text} />
                              </span>
                            ) : null}
                          </span>
                        </Button>
                      </Tip>
                      <Tip label={t('View profile')}>
                        <ProfileTrigger
                          userId={person.id}
                          name={person.name}
                          kind="plain"
                          render={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={t('View profile')}
                              className="mr-1 shrink-0 text-muted-foreground focus-visible:opacity-100 hover-fine:opacity-0 hover-fine:group-hover:opacity-100 hover-fine:group-focus-within:opacity-100"
                            />
                          }
                        >
                          <UserIcon aria-hidden="true" />
                        </ProfileTrigger>
                      </Tip>
                      {canRemove && person.id !== currentUserId ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mr-1 text-muted-foreground focus-visible:opacity-100 hover-fine:opacity-0 hover-fine:group-hover:opacity-100 hover-fine:group-focus-within:opacity-100"
                          aria-label={t('Remove {name}', { name: person.name })}
                          disabled={removeMember.isPending}
                          onClick={() => remove(person)}
                        >
                          {t('Remove')}
                        </Button>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            </section>
          ))
        )}
      </RightPaneBody>
    </RightPane>
  )
}

/** "Add people": a popover with the picker. The people on offer are workspace members who are not in the channel yet. */
function AddPeople({ conversation, people }: { conversation: Conversation; people: User[] }) {
  const addMembers = useAddMembers()
  const [open, setOpen] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const submit = () => {
    if (selectedIds.length === 0 || addMembers.isPending) return
    addMembers.mutate(
      { conversationId: conversation.id, userIds: selectedIds },
      {
        onSuccess: () => {
          setOpen(false)
          setSelectedIds([])
        },
        onError: (error) =>
          toast.error(
            chatErrorMessage(error, t('Could not add people. Try again.'), {
              forbidden: t('Only the channel creator and workspace owners and admins can add people to a private channel.'),
              not_found: t('One of these people is no longer in the workspace.'),
            }),
          ),
      },
    )
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setSelectedIds([])
      }}
    >
      <Tip label={t('Add people')} side="bottom">
        <PopoverTrigger
          render={
            <Button variant="ghost" size="icon" aria-label={t('Add people')}>
              <UserAdd className="size-5" />
            </Button>
          }
        />
      </Tip>
      <PopoverContent align="end" className="w-80">
        <MemberPicker autoFocus label={t('Add people to #{name}', { name: conversation.name })} people={people} selectedIds={selectedIds} onChange={setSelectedIds} />
        <Button disabled={selectedIds.length === 0 || addMembers.isPending} onClick={submit}>
          {selectedIds.length > 1 ? t('Add {count} people', { count: selectedIds.length }) : t('Add people')}
        </Button>
      </PopoverContent>
    </Popover>
  )
}
