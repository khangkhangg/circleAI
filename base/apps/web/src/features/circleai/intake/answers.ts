import { t } from '@/features/circleai/i18n';
import type { Field } from './api';

export type Values = Record<string, string | boolean>;
export const selectClass = 'min-h-control w-full rounded-md border border-control-edge bg-surface px-2 text-sm';

/** The 2 fields every form has, then the ones the owner added. */
export const fixedFields = (): Field[] => [
  { id: 'title', label: t('Title'), type: 'text', required: true, options: [] },
  { id: 'description', label: t('Description'), type: 'longtext', required: true, options: [] },
];

/** The answers as the service wants them: numbers as numbers, and empty answers left out. */
export function answersOf(fields: Field[], values: Values) {
  const answers: Record<string, string | number | boolean> = {};
  for (const field of fields) {
    const value = values[field.id];
    if (field.type === 'note' || value === undefined || value === '') continue;
    answers[field.id] = field.type === 'number' ? Number(value) : value;
  }
  return answers;
}
