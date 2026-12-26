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
