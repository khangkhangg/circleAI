import { expect, test } from 'bun:test'
import { viewQuery } from './savedViews'

test('a saved view keeps the filters, group and view but not the open task', () => {
  expect(viewQuery(new URLSearchParams('owner=m1&group=owner&task=t1&new=task&show=mine'))).toBe('owner=m1&group=owner&show=mine')
})
