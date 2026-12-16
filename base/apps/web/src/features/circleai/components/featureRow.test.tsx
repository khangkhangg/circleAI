import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { FeatureRow } from './work'

afterEach(cleanup)

test('a feature row says how many of its sub-tasks are done', () => {
  render(<FeatureRow feature={{ name: 'Reservations', done: 0, total: 6, badge: 'not-started', blocked: 0 } as never} open={false} />)
  expect(screen.getByText('0 of 6 sub-tasks')).toBeTruthy()
})
