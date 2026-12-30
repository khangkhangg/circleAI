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
export const ChevronUpIcon = icon(<path d="M6 15l6-6 6 6" />)
export const ChevronRightIcon = icon(<path d="M9 6l6 6-6 6" />)
export const PanelIcon = icon(<><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></>)
export const SearchIcon = icon(<><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>)
export const InboxIcon = icon(<><path d="M4 13l3-8h10l3 8v6H4z" /><path d="M4 13h5l1 3h4l1-3h5" /></>)
export const TasksIcon = icon(<><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 12l3 3 5-6" /></>)
export const LayersIcon = icon(<><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></>)
export const DocIcon = icon(<><path d="M7 3h7l4 4v14H7z" /><path d="M10 12h5M10 16h5" /></>)
export const PlusIcon = icon(<path d="M12 5v14M5 12h14" />)
export const MinusIcon = icon(<path d="M5 12h14" />)
export const ExpandIcon = icon(<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />)
export const ServerIcon = icon(<><rect x="4" y="4" width="16" height="6" rx="2" /><rect x="4" y="14" width="16" height="6" rx="2" /><path d="M8 7h.01M8 17h.01" /></>)
export const SettingsIcon = icon(<><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>)
export const UserIcon = icon(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>)
export const MicIcon = icon(<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>)
export const CloseIcon = icon(<path d="M6 6l12 12M18 6L6 18" />)
export const PlayIcon = icon(<path d="M8 5l11 7-11 7z" />)
export const PauseIcon = icon(<path d="M9 5v14M15 5v14" />)
export const TrashIcon = icon(<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />)
export const MoreIcon = icon(<><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>)
export const UndoIcon = icon(<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6" />)
export const WarnIcon = icon(<path d="M12 4l9 16H3zM12 10v4M12 17h.01" />)
export const CheckIcon = icon(<path d="M5 12l5 5 9-10" />)
export const DownloadIcon = icon(<path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />)
export const ClockIcon = icon(<path d="M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v4l2 2" />)
export const TodoIcon = icon(<circle cx="12" cy="12" r="8" />)
export const ProgressIcon = icon(<><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" /></>)
export const QaIcon = icon(<><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 1 1-8 8h8z" fill="currentColor" /></>)
export const ReopenedIcon = icon(<circle cx="12" cy="12" r="8" strokeDasharray="3 3" />)
export const BlockedIcon = icon(<><circle cx="12" cy="12" r="8" /><path d="M8 12h8" /></>)
export const DoneIcon = icon(<><circle cx="12" cy="12" r="8" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>)
export const QuoteIcon = icon(<path d="M10 7H6v5h4c0 3-1 4-4 5M18 7h-4v5h4c0 3-1 4-4 5" />)
export const LockIcon = icon(<><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>)
export const SpinnerIcon = icon(<path d="M12 4a8 8 0 1 0 8 8" />)
export const StopIcon = icon(<rect x="6" y="6" width="12" height="12" rx="2" />)
export const ExternalIcon = icon(<path d="M14 4h6v6M20 4l-9 9M9 5H5v14h14v-4" />)
export const ClipIcon = icon(<path d="M20 11l-8 8a5 5 0 0 1-7-7l8-8a3.5 3.5 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7" />)
export const FlagIcon = icon(<path d="M6 21V4h11l-2 4 2 4H6" />)
export const DiamondIcon = icon(<path d="M12 4l8 8-8 8-8-8z" />)
export const UploadIcon = icon(<path d="M12 16V4M7 9l5-5 5 5M4 20h16" />)
export const TargetIcon = icon(<><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></>)
export const ArrowUpRightIcon = icon(<path d="M7 17L17 7M9 7h8v8" />)
export const UsersIcon = icon(<><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0M16 5.5a3 3 0 0 1 0 5M17 14.5a6 6 0 0 1 4 5.5" /></>)
export const CalendarIcon = icon(<><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4" /></>)
export const FilterIcon = icon(<path d="M4 6h16M7 12h10M10 18h4" />)
export const CopyIcon = icon(<><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></>)
export const InfoIcon = icon(<><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>)
export const TrendUpIcon = icon(<path d="M3 17l6-6 4 4 8-8M15 7h6v6" />)
export const ArrowRightIcon = icon(<path d="M5 12h14M13 6l6 6-6 6" />)

// a pin: head, then the needle
export const PinIcon = icon(<path d="M9 4h6l-1 6 3 3H7l3-3-1-6zM12 13v7" />)

// one icon per task type; Task reuses the open circle
export const BugIcon = icon(<><rect x="8" y="8" width="8" height="11" rx="4" /><path d="M9 8a3 3 0 016 0M4 12h4M16 12h4M5 6l3 3M19 6l-3 3M5 19l3-3M19 19l-3-3" /></>)
export const StoryIcon = icon(<path d="M6 4h12v16l-6-4-6 4z" />)
export const TestIcon = icon(<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3M8 15h8" />)
export const EpicIcon = icon(<path d="M13 3L5 14h6l-1 7 8-11h-6z" />)
export const DecisionIcon = icon(<path d="M12 3v6M12 9L6 15v6M12 9l6 6v6" />)
