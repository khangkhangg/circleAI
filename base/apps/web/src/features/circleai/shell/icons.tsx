import type { ReactNode, SVGProps } from 'react'
import { cn } from 'cn'

// the paths are the boards' own, on a 24 unit grid
function icon(paths: ReactNode) {
  return function Icon({ className, ...props }: SVGProps<SVGSVGElement>) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn('size-icon shrink-0', className)} {...props}>
        {paths}
      </svg>
    )
  }
}

export const ChevronDownIcon = icon(<path d="M6 9l6 6 6-6" />)
export const ChevronRightIcon = icon(<path d="M9 6l6 6-6 6" />)
export const PanelIcon = icon(<><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></>)
export const SearchIcon = icon(<><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>)
export const InboxIcon = icon(<><path d="M4 13l3-8h10l3 8v6H4z" /><path d="M4 13h5l1 3h4l1-3h5" /></>)
export const TasksIcon = icon(<><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 12l3 3 5-6" /></>)
export const DocIcon = icon(<><path d="M7 3h7l4 4v14H7z" /><path d="M10 12h5M10 16h5" /></>)
export const PlusIcon = icon(<path d="M12 5v14M5 12h14" />)
export const ServerIcon = icon(<><rect x="4" y="4" width="16" height="6" rx="2" /><rect x="4" y="14" width="16" height="6" rx="2" /><path d="M8 7h.01M8 17h.01" /></>)
export const SettingsIcon = icon(<><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>)
export const UserIcon = icon(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>)
export const MicIcon = icon(<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>)
export const CloseIcon = icon(<path d="M6 6l12 12M18 6L6 18" />)
export const PlayIcon = icon(<path d="M8 5l11 7-11 7z" />)
export const PauseIcon = icon(<path d="M9 5v14M15 5v14" />)
export const MoreIcon = icon(<><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>)
export const UndoIcon = icon(<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6" />)
export const WarnIcon = icon(<path d="M12 4l9 16H3zM12 10v4M12 17h.01" />)
export const CheckIcon = icon(<path d="M5 12l5 5 9-10" />)
export const TodoIcon = icon(<circle cx="12" cy="12" r="8" />)
export const ProgressIcon = icon(<><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" /></>)
export const BlockedIcon = icon(<><circle cx="12" cy="12" r="8" /><path d="M8 12h8" /></>)
export const DoneIcon = icon(<><circle cx="12" cy="12" r="8" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>)
export const QuoteIcon = icon(<path d="M5 7h5v6a4 4 0 0 1-4 4M14 7h5v6a4 4 0 0 1-4 4" />)
