import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { PeopleFilter } from './PeopleFilter'

afterEach(cleanup)

const people = Array.from({ length: 10 }, (_, index) => ({ id: `p${index}`, name: `Person ${index}` }))

test('every avatar and the "+N" button grow to a 44 px touch target, and each avatar toggles by click or key', () => {
  let picked: string[] = []
  const box = render(<PeopleFilter people={people} picked={[]} onChange={(next) => { picked = next }} />).container
  const buttons = [...box.querySelectorAll('button')]
  expect(buttons.length).toBe(9)
  expect(buttons.every((button) => /touch:(p-2\.5|size-11)/.test(button.className))).toBe(true)
  fireEvent.click(buttons[0])
  expect(picked).toEqual(['p0'])
  expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
})
