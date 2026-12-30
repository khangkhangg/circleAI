import { expect, test } from 'bun:test'

test('saved views render the task page, with task detail under the view', async () => {
  const source = await Bun.file(new URL('./App.tsx', import.meta.url)).text()
  expect(source).toContain('<Route path="views/:viewId" element={<TasksPage />} />')
  expect(source).toContain('<Route path="views/:viewId/:taskId" element={<TasksPage />} />')
})

test('the old recordings address lands on the Notes list, not a 404', async () => {
  const source = await Bun.file(new URL('./App.tsx', import.meta.url)).text()
  expect(source).toContain('<Route path="recordings" element={<Navigate to="/notes" replace />} />')
})
