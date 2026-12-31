import { afterEach, expect, test } from 'bun:test'
import { screen } from '@testing-library/react'
import { render } from '@/test/render'
import { setLanguage } from '@/features/circleai/i18n'
import { ListPager } from './ListPager'

afterEach(() => setLanguage('en'))

test('the pager buttons are named in Vietnamese', () => {
  setLanguage('vi')
  render(<ListPager total={30} page={2} lastPage={3} perPage={10} setPage={() => {}} setPerPage={() => {}} />)
  expect(screen.getByRole('button', { name: 'Trang trước' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Trang sau' })).toBeTruthy()
})
