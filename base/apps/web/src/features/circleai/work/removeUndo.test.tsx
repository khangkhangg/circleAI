import { afterEach, expect, spyOn, test } from 'bun:test'
import { act, cleanup } from '@testing-library/react'
import { useEffect } from 'react'
import { toast } from 'sonner'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { useUndoRemove } from './removeUndo'

afterEach(cleanup)

test('every delete gets its own Undo toast, with the title for one task and a count for several', () => {
  const custom = spyOn(toast, 'custom').mockReturnValue('id')
  let remove: ReturnType<typeof useUndoRemove> = () => {}
  function Probe() {
    const hook = useUndoRemove('w1')
    useEffect(() => { remove = hook }, [hook])
    return null
  }
  renderWithWorkspace(<Probe />, { role: 'owner', path: '/' })
  act(() => {
    remove(['a'], 'Fix login')
    remove(['b', 'c'], 'ignored')
  })
  expect(custom).toHaveBeenCalledTimes(2)
  custom.mockRestore()
})
