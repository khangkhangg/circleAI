import type { StatusCategory, TaskStatusDef } from '@/features/tasks/api/models'
import { t } from '@/features/circleai/i18n'

/**
 * Compact Linear-style status glyph. The shape follows the category (○ ◐ ✓ ⊘ =), the color the status.
 * `status` may be a full definition or just `{ category, color }` (e.g. while editing).
 */
export function TaskStatusIcon({
  status,
  size = 14,
}: {
  status: (Pick<TaskStatusDef, 'category' | 'color'> & { name?: string }) | undefined
  size?: number
}) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 14 14',
    fill: 'none',
    style: { flexShrink: 0 },
  }
  if (!status) {
    return (
      <svg {...common} aria-label={t('No status')}>
        <circle cx="7" cy="7" r="5.5" stroke="var(--muted-foreground)" strokeWidth="1.5" strokeDasharray="2 2" />
      </svg>
    )
  }
  const color = status.color
  const category: StatusCategory = status.category
  switch (category) {
    case 'unstarted':
      return (
        <svg {...common} aria-label={t('Unstarted')}>
          <circle cx="7" cy="7" r="5.5" stroke={color} strokeWidth="1.5" strokeDasharray={status.name?.toLowerCase() === 'reopened' ? '2 2' : undefined} />
        </svg>
      )
    case 'started':
      return (
        <svg {...common} aria-label={t('Started')}>
          <circle cx="7" cy="7" r="5.5" stroke={color} strokeWidth="1.5" />
          {/* In QA reads as nearly done: three quarters filled */}
          <path d={status.name?.toLowerCase() === 'in qa' ? 'M7 3.5 A3.5 3.5 0 1 1 3.5 7 H7 Z' : 'M7 3.5 A3.5 3.5 0 0 1 7 10.5 Z'} fill={color} />
        </svg>
      )
    case 'completed':
      return (
        <svg {...common} aria-label={t('Completed')}>
          <circle cx="7" cy="7" r="6" fill={color} />
          <path d="M4.4 7.2 L6.2 9 L9.6 5.4" stroke="var(--card)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'cancelled':
      return (
        <svg {...common} aria-label={t('Cancelled')}>
          <circle cx="7" cy="7" r="6" fill={color} />
          <path d="M4.8 4.8 L9.2 9.2 M9.2 4.8 L4.8 9.2" stroke="var(--card)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )
    case 'duplicate':
      return (
        <svg {...common} aria-label={t('Duplicate')}>
          <circle cx="7" cy="7" r="6" fill={color} />
          <path d="M4.5 5.6 H9.5 M4.5 8.4 H9.5" stroke="var(--card)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )
  }
}
