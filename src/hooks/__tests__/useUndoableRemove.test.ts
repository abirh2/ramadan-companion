import { renderHook, act } from '@testing-library/react'
import { useUndoableRemove, UNDO_WINDOW_MS } from '../useUndoableRemove'

describe('useUndoableRemove', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('removes after the undo window', async () => {
    const remove = jest.fn().mockResolvedValue({ success: true })
    const onRemoved = jest.fn()
    const { result } = renderHook(() => useUndoableRemove(remove, onRemoved))

    act(() => result.current.start())
    expect(result.current.pending).toBe(true)
    expect(remove).not.toHaveBeenCalled()

    await act(async () => {
      jest.advanceTimersByTime(UNDO_WINDOW_MS)
    })
    expect(remove).toHaveBeenCalledTimes(1)
    expect(onRemoved).toHaveBeenCalledTimes(1)
  })

  it('does not remove when undone', async () => {
    const remove = jest.fn().mockResolvedValue({ success: true })
    const { result } = renderHook(() => useUndoableRemove(remove, jest.fn()))

    act(() => result.current.start())
    act(() => result.current.undo())
    await act(async () => {
      jest.advanceTimersByTime(UNDO_WINDOW_MS)
    })
    expect(remove).not.toHaveBeenCalled()
    expect(result.current.pending).toBe(false)
  })

  it('restores the item and reports the error on failure', async () => {
    const remove = jest.fn().mockResolvedValue({ success: false, error: 'boom' })
    const onRemoved = jest.fn()
    const { result } = renderHook(() => useUndoableRemove(remove, onRemoved))

    act(() => result.current.start())
    await act(async () => {
      jest.advanceTimersByTime(UNDO_WINDOW_MS)
    })
    expect(onRemoved).not.toHaveBeenCalled()
    expect(result.current.pending).toBe(false)
    expect(result.current.error).toBe('boom')
  })

  it('commits a pending remove on unmount', () => {
    const remove = jest.fn().mockResolvedValue({ success: true })
    const { result, unmount } = renderHook(() => useUndoableRemove(remove, jest.fn()))

    act(() => result.current.start())
    unmount()
    expect(remove).toHaveBeenCalledTimes(1)
  })
})
