# Status badge touch target, 30 Dec

The status badge in a Projects row already has a 44 px hit area on touch widths, so nothing was added.

`StatusBadge` sits in a `span tabindex=0` in `components/okr.tsx`. The span is `relative w-24` (96 px) and `@max-2xl:h-5` (20 px), and its `after:absolute after:-inset-3` pseudo-element grows 12 px on every side. That gives 120 x 44 px at 390 and 768 px. At 1024 px the span is 96 x 20 and the same pseudo-element is 120 x 44. `projectsTouch.test.ts` asserts the classes.

Measurement method: `getBoundingClientRect` on the badge returns only 96 x 20, because it ignores a pseudo-element. Read the `::after` box with `getComputedStyle(el, '::after')`. With `position: absolute` and `inset: -12px`, its width and height are the computed `width` and `height` of that call, and should read 120px and 44px (not run on the Pi in this batch).
