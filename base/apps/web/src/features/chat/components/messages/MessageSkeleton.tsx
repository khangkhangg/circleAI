import { Skeleton } from '@/components/ui/skeleton'

const ROWS = [
  { name: 'w-24', lines: ['w-3/5', 'w-2/5'] },
  { name: 'w-20', lines: ['w-4/5'] },
  { name: 'w-28', lines: ['w-1/2', 'w-3/4', 'w-1/3'] },
  { name: 'w-16', lines: ['w-2/3'] },
]

/** The first load, shaped like the rows that replace it: avatar, a name and one to three lines. */
export function MessageSkeleton() {
  return (
    <div data-slot="message-skeleton" aria-hidden="true" className="flex flex-col gap-5 px-4 py-6">
      {ROWS.map((row, index) => (
        <div key={index} className="flex gap-3">
          <Skeleton className="size-9 shrink-0 rounded-md" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className={`h-3.5 ${row.name}`} />
            {row.lines.map((width, line) => (
              <Skeleton key={line} className={`h-3.5 ${width}`} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
