import { DocumentText, Message, Sms, TaskSquare } from 'reicon-react'
import { chatEnabled } from '@/lib/chatEnabled'
import { t } from '@/features/circleai/i18n'

/** Sidebar links to Orbit's own features that the workspace has on. */
export function orbitLinks(disabled: readonly string[], mail: boolean) {
  return [
    { key: 'chat', to: '/chat', label: t('Chat'), icon: <Message className="size-icon" />, on: chatEnabled },
    { key: 'mail', to: '/mail', label: t('Mail'), icon: <Sms className="size-icon" />, on: mail },
    { key: 'docs', to: '/docs', label: t('Docs'), icon: <DocumentText className="size-icon" />, on: true },
    { key: 'views', to: '/views', label: t('Views'), icon: <TaskSquare className="size-icon" />, on: true },
  ].filter((link) => link.on && !disabled.includes(link.key))
}
