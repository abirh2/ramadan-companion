import { act, renderHook } from '@testing-library/react'
import { useDiary } from '../useDiary'
import { loadDiary } from '@/lib/ramadan/diary'

beforeEach(() => { localStorage.clear(); jest.useFakeTimers() })
afterEach(() => { jest.restoreAllMocks(); jest.useRealTimers() })

describe('useDiary', () => {
  it('saves after a short pause and reports it', () => {
    const { result } = renderHook(() => useDiary('u1', 1448))
    act(() => result.current.edit(3, 'hello'))
    expect(result.current.status).toBe('saving')
    expect(loadDiary('u1', 1448).days[3]).toBeUndefined()
    act(() => { jest.advanceTimersByTime(900) })
    expect(result.current.status).toBe('saved')
    expect(loadDiary('u1', 1448).days[3].text).toBe('hello')
    expect(result.current.hasNote(3)).toBe(true)
  })

  it('keeps edits for several days and modes, then saves all of them', () => {
    const { result } = renderHook(() => useDiary('u1', 1448))
    act(() => { result.current.edit(1, 'one'); result.current.edit('month', 'whole'); result.current.edit(2, 'two') })
    expect(result.current.textOf(1)).toBe('one')
    act(() => { jest.advanceTimersByTime(900) })
    const d = loadDiary('u1', 1448)
    expect([d.days[1].text, d.days[2].text, d.month?.text]).toEqual(['one', 'two', 'whole'])
  })

  it('saves pending text when the page is left', () => {
    const { result, unmount } = renderHook(() => useDiary('u1', 1448))
    act(() => result.current.edit(5, 'unsaved'))
    unmount()
    expect(loadDiary('u1', 1448).days[5].text).toBe('unsaved')
  })

  it('keeps the text on screen and shows an error when the browser refuses the write', () => {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError') })
    const { result } = renderHook(() => useDiary('u1', 1448))
    act(() => result.current.edit(4, 'precious'))
    act(() => { jest.advanceTimersByTime(900) })
    expect(result.current.status).toBe('error')
    expect(result.current.textOf(4)).toBe('precious')
  })

  it('does not show one user\u2019s notes to another', () => {
    const a = renderHook(() => useDiary('u1', 1448))
    act(() => a.result.current.edit(1, 'private'))
    act(() => { jest.advanceTimersByTime(900) })
    const b = renderHook(() => useDiary('u2', 1448))
    expect(b.result.current.textOf(1)).toBe('')
    const guest = renderHook(() => useDiary(null, 1448))
    expect(guest.result.current.textOf(1)).toBe('')
  })

  it('deletes an entry', () => {
    const { result } = renderHook(() => useDiary('u1', 1448))
    act(() => result.current.edit(2, 'x'))
    act(() => { jest.advanceTimersByTime(900) })
    act(() => { result.current.remove(2) })
    expect(result.current.hasNote(2)).toBe(false)
    expect(loadDiary('u1', 1448).days[2]).toBeUndefined()
  })
})
