import { toast } from 'sonner'
import { t } from '@/features/circleai/i18n'

/** C41: every quick change to scope gets an Undo for 10 seconds, with no confirm first. */
export function undoToast(message: string, onUndo: () => void) {
  toast(message, { duration: 10_000, action: { label: t('Undo'), onClick: onUndo } })
}
