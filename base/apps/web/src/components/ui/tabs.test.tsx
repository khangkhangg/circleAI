import { expect, test } from 'bun:test'
import { render, screen } from '@testing-library/react'
import { Tabs, TabsList, TabsTrigger } from './tabs'

test('a tab shows its count in a pill', () => {
  render(<Tabs value="a"><TabsList><TabsTrigger value="a" count={12}>All</TabsTrigger><TabsTrigger value="b">Other</TabsTrigger></TabsList></Tabs>)
  expect(screen.getByRole('tab', { name: /All/ }).textContent).toBe('All12')
  expect(screen.getByRole('tab', { name: 'Other' }).textContent).toBe('Other')
})
