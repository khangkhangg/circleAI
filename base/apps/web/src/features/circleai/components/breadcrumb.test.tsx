import { expect, test } from 'bun:test'
import { screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { render } from '@/test/render'
import { Breadcrumb } from './labels'

test('the current page wraps to its own lines on a phone instead of being cut', () => {
  render(
    <MemoryRouter>
      <Breadcrumb items={[{ label: 'UX test 2026-12-26 project', to: '/projects/p/work' }, { label: 'UX test 2026-12-26 task' }]} />
    </MemoryRouter>,
  )
  const page = screen.getByText('UX test 2026-12-26 task')
  expect(page.className).toContain('line-clamp-2')
  expect(page.className).not.toContain('truncate')
  expect(screen.getByText('UX test 2026-12-26 project').className).toContain('truncate')
})

test('a project crumb keeps room to be read in a narrow peek', () => {
  render(
    <MemoryRouter>
      <Breadcrumb items={[{ label: 'PWSIM-12 project', to: '/projects/p/work' }, { label: 'Task title' }]} />
    </MemoryRouter>,
  )
  expect(screen.getByText('PWSIM-12 project').parentElement!.className).toContain('min-w-20')
})

test('a crumb link is 44 px high on touch screens', () => {
  render(
    <MemoryRouter>
      <Breadcrumb items={[{ label: 'My OKRs', to: '/okrs' }, { label: 'Check in' }]} />
    </MemoryRouter>,
  )
  expect(screen.getByRole('link', { name: 'My OKRs' }).className).toContain('touch:min-h-11')
})

