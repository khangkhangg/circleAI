/**
 * Home left edges. Headings, plain rows (scope, slipping, decisions) and key result names start at x0.
 * Their hover fill bleeds 8 px to the left of x0. A milestone has a 24 px slot (its chevron) and a gap, so its name sits at x0 + 32.
 * Features and tasks sit on the same grid as the milestone (24 px slot for a chevron or nothing, gap,
 * then the same grid), so the icon sits at x0 + 32 and the name at x0 + 56. Sub-tasks step in by 24 px. No grid has padding of its own.
 */
export const ROW_BLEED = '-mx-2 px-2'
/** One header line for every Home section: same height, 8 px above the rows. */
export const SECTION_HEAD = 'flex min-h-8 items-center gap-3 pb-2'
/** The one muted note beside a section title: 14 px in every section. */
export const SECTION_NOTE = 'text-sm text-muted-foreground'
export const SLOT = 'size-6 shrink-0 touch:size-11'
/** Milestone, feature and slipping rows share --milestone-columns: name, date, bar and count, chip. */
export const ROW_GRID = 'grid grid-cols-(--milestone-columns) items-center gap-2'
export const DATE_CELL = 'whitespace-nowrap text-right tabular-nums'
