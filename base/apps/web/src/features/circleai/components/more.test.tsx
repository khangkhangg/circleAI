import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { UploadArea } from './more'

afterEach(cleanup)

test('a failed upload shows one action, in the same row height as the progress', () => {
  const { rerender } = render(<UploadArea file="a.m4a" percent={40} onCancel={() => {}} onRetry={() => {}} />)
  const progress = screen.getByRole('progressbar').closest('span.flex')
  expect(progress?.className).toContain('min-h-control')
  rerender(<UploadArea file="a.m4a" percent={0} error="The file is empty" onCancel={() => {}} onRetry={() => {}} />)
  expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['Try again'])
  expect(screen.getByRole('alert').parentElement?.className).toContain('min-h-control')
})
