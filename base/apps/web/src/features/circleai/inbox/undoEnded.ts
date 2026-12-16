import { t } from '@/features/circleai/i18n'

/** The service sends these in English; the literals keep them in the Vietnamese scan. */
export const undoEnded = (text?: string | null) =>
  ({
    'Undo ended when a person changed the task.': t('Undo ended when a person changed the task.'),
    'Undo ended when a person changed the milestone.': t('Undo ended when a person changed the milestone.'),
    'Task deleted': t('Task deleted'),
  })[text ?? ''] ?? text
