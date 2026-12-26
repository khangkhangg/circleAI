import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')

test('phone and touch targets are 44 px and the Work toolbar collapses to one Filters button', () => {
  expect(src('features/circleai/planning/ProjectsPage.tsx')).toContain('touch:min-h-control touch:min-w-control')
  expect(src('features/circleai/components/ItemMenu.tsx')).toContain('touch:size-11')
  expect(src('features/circleai/components/okr.tsx')).not.toContain('gap-1 px-2 py-1 touch:py-0')
  expect(src('features/circleai/work/WorkPage.tsx')).toContain('setFiltersOpen')
  expect(src('features/circleai/work/WorkPage.tsx')).toContain('touch:hidden">M</span>')
  expect(src('components/common/ProfileTrigger.tsx')).toContain('touch:after:-inset-2.5')
  expect(src('features/docs/components/DocTree.tsx')).toContain('flex h-8 touch:h-11')
  expect(src('features/settings/pages/SettingsLayout.tsx')).toContain('touch:min-h-control')
  expect(src('app/shell/ActivityBell.tsx')).toContain('touch:size-11')
  expect(src('components/common/SearchPicker.tsx')).toContain('max-sm:w-full max-sm:max-w-full')
})
