import { afterEach, expect, test } from 'bun:test'
import { cleanup, render } from '@testing-library/react'
import { RichField } from './RichField'

afterEach(cleanup)

test('a form field is framed and a page body is not', () => {
  const a = render(<RichField id="a" value="" label="Why" onChange={() => {}} />)
  expect(a.container.querySelector('[data-framed="true"]')).not.toBeNull()
  a.unmount()
  const b = render(<RichField id="b" value="" label="Body" framed={false} onChange={() => {}} />)
  expect(b.container.querySelector('[data-framed]')).toBeNull()
})

test('the Why box carries its own hint', () => {
  const view = render(<RichField id="w" value="" label="Why" placeholder="decision" wide onChange={() => {}} />)
  const frame = view.container.querySelector('[data-framed="true"]') as HTMLElement
  expect(frame.style.getPropertyValue('--rich-hint')).toContain('Why did we decide this?')
})
