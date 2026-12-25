import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { buttonVariants } from './button'

const css = readFileSync(new URL('../../index.css', import.meta.url), 'utf8')
const sizes = ['default', 'xs', 'sm', 'lg', 'icon', 'icon-xs', 'icon-sm', 'icon-lg'] as const

test('the control token is 44px on touch widths', () => {
  expect(css).toMatch(/:root \{ --control-h: 44px;/)
})

for (const size of sizes) {
  test(`Button size ${size} grows to the 44px control on touch`, () => {
    // h-control / size-control read the token above; xs sizes opt in with a touch: class
    expect(buttonVariants({ size })).toMatch(/(^|\s)(touch:)?(h|size)-control(\s|$)/)
  })
}
