/**
 * Home left edges. Headings, plain rows (scope, slipping, decisions) and key result names start at x0.
 * Their hover fill bleeds 8 px to the left of x0. A milestone has a 24 px slot (its chevron) and a gap, so its name sits at x0 + 32.
 * Features under it step in by one more 16 px, so their icon sits at x0 + 48.
 */
export const ROW_BLEED = '-mx-2 px-2'
/** One header line for every Home section: same height, 8 px above the rows. */
export const SECTION_HEAD = 'flex min-h-8 items-center gap-3 pb-2'
export const SLOT = 'size-6 shrink-0 touch:size-11'
export const CHILD_PAD = 'pr-10 pl-12'
/** Milestone, feature and slipping rows share --milestone-columns: name, date, bar and count, chip. */
export const ROW_GRID = 'grid grid-cols-(--milestone-columns) items-center gap-2'
export const DATE_CELL = 'whitespace-nowrap text-right tabular-nums'
