import { afterEach, expect, test } from 'bun:test'
import { cleanup, render } from '@testing-library/react'
import { KeyResultRow } from './okr'

afterEach(cleanup)

test('a committed or stretch tag shows as a small chip next to the name, and no tag shows nothing', () => {
  const props = { name: 'Bookings', actual: '3', pace: 50, owner: 'Maya Okafor', onOpen: () => {} }
  const tagged = render(<KeyResultRow {...props} tag="Stretch" />).container
  expect(tagged.textContent).toContain('Stretch')
  cleanup()
  expect(render(<KeyResultRow {...props} />).container.textContent).not.toContain('Stretch')
})
