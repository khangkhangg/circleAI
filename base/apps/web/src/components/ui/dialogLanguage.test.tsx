import { afterEach, expect, test } from 'bun:test'
import { screen } from '@testing-library/react'
import { render } from '@/test/render'
import { setLanguage } from '@/features/circleai/i18n'
import { BreadcrumbEllipsis } from './breadcrumb'
import { Dialog, DialogContent, DialogTitle } from './dialog'

afterEach(() => setLanguage('en'))

test('the dialog Close and the breadcrumb More names follow the language', async () => {
  setLanguage('vi')
  render(
    <>
      <BreadcrumbEllipsis />
      <Dialog open>
        <DialogContent>
          <DialogTitle>x</DialogTitle>
        </DialogContent>
      </Dialog>
    </>,
  )
  expect(await screen.findByText('Đóng')).toBeTruthy()
  expect(screen.getByText('Thêm')).toBeTruthy()
})
