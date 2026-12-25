import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Header, ProjectBar } from './Header'
import { Sidebar } from './Sidebar'

/** Layout shift: the 56 px top bar and the sidebar project list keep their height while the projects load. */
afterEach(cleanup)

test('the project bar is a 56 px band with the same box from the first render, then the real bar', () => {
  const { container, rerender } = render(<MemoryRouter><ProjectBar expected="p" project={undefined}>{() => <Header label="Portal" links={[]} />}</ProjectBar></MemoryRouter>)
  const before = container.querySelector('header')!
  expect(before.className).toContain('h-header')
  expect(before.className).toContain('border-b')
  rerender(<MemoryRouter><ProjectBar expected="p" project={{ id: 'p', name: 'Portal' }}>{() => <Header label="Portal" links={[]} />}</ProjectBar></MemoryRouter>)
  const after = container.querySelector('header')!
  for (const name of ['h-header', 'shrink-0', 'border-b', 'px-6']) expect([before.className.includes(name), after.className.includes(name)]).toEqual([true, true])
})

test('outside a project there is no bar to reserve', () => {
  const { container } = render(<MemoryRouter><ProjectBar project={undefined}>{() => <Header label="x" links={[]} />}</ProjectBar></MemoryRouter>)
  expect(container.querySelector('header')).toBeNull()
})

test('the sidebar holds two 32 px rows for the projects while they load', () => {
  const side = (loading: boolean) => <MemoryRouter><Sidebar role="member" workspace="W" user="U" projects={[]} loading={loading} /></MemoryRouter>
  const { container, rerender } = render(side(true))
  const rows = container.querySelectorAll('[data-loading-row]')
  expect(rows.length).toBe(2)
  expect(rows[0]!.className).toContain('min-h-control')
  rerender(side(false))
  expect(container.querySelectorAll('[data-loading-row]').length).toBe(0)
  expect(screen.queryByText('Portal')).toBeNull()
})

test('a project that is not in the loaded list leaves no bar behind', () => {
  const { container } = render(<MemoryRouter><ProjectBar expected="p" loading={false} project={undefined}>{() => <Header label="x" links={[]} />}</ProjectBar></MemoryRouter>)
  expect(container.querySelector('header')).toBeNull()
})
