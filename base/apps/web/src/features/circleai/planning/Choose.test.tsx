import { afterEach, expect, test } from 'bun:test'
import { cleanup, render } from '@testing-library/react'
import { Choose } from './common'

afterEach(cleanup)

test('a select shrinks inside its column down to a readable label and cuts a long name with an ellipsis', () => {
  const box = render(<Choose label="Parent" value="a" onChange={() => {}} options={[['a', 'A very long objective name that would run past the panel']]} />).container
  const trigger = box.querySelector('[data-slot="select-trigger"]')!
  expect(trigger.className).toContain('min-w-28')
  expect(trigger.className).toContain('max-w-full')
  expect(box.querySelector('[data-slot="select-value"]')!.className).toContain('truncate')
})

test('the menu is as wide as its longest option but never wider than the room beside the trigger', async () => {
  const source = await Bun.file(new URL('./common.tsx', import.meta.url)).text()
  expect(source).toContain('w-max max-w-(--available-width)')
})
