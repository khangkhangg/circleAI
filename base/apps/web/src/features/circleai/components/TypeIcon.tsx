import { BugIcon, DecisionIcon, EpicIcon, StoryIcon, TestIcon, TodoIcon } from '../shell/icons'

const ICONS: Record<string, typeof TodoIcon> = { task: TodoIcon, story: StoryIcon, bug: BugIcon, test: TestIcon, epic: EpicIcon, decision: DecisionIcon }

/** The icon of a task type in a row or a card; the name is the label, so a screen reader hears it. */
export function TypeIcon({ type }: { type: string }) {
  const Icon = ICONS[type.toLowerCase()]
  return Icon ? <span role="img" aria-label={type} title={type} className="shrink-0 text-muted-foreground"><Icon className="size-3.5" /></span> : null
}
