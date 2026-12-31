import { act, renderHook, waitFor } from '@testing-library/react'
import { useFullSurah } from '../useFullSurah'

jest.mock('../useAuth', () => ({ useAuth: () => ({ profile: null, loading: false }) }))

const surah = (translation: string) => ({
  surah: { number: 1 },
  ayahs: [],
  translation,
})

describe('useFullSurah', () => {
  beforeEach(() => {
    localStorage.clear()
    global.fetch = jest.fn(async (url: string) => ({
      ok: true,
      json: async () => surah(new URL(url, 'http://x').searchParams.get('translation')!),
    })) as unknown as typeof fetch
  })

  it('reads the signed-out translation from localStorage', async () => {
    localStorage.setItem('quran_translation', 'en.sahih')
    const { result } = renderHook(() => useFullSurah(1))
    await waitFor(() => expect(result.current.surahData).not.toBeNull())
    expect(result.current.translation).toBe('en.sahih')
    expect(global.fetch).toHaveBeenCalledTimes(1)
  })

  it('keeps the old surah on screen while a new translation loads', async () => {
    const { result } = renderHook(() => useFullSurah(1))
    await waitFor(() => expect(result.current.surahData).not.toBeNull())
    act(() => result.current.setTranslation('en.yusufali'))
    expect(result.current.loading).toBe(false)
    expect(result.current.refreshing).toBe(true)
    expect(result.current.surahData).not.toBeNull()
    await waitFor(() => expect(result.current.refreshing).toBe(false))
    expect(result.current.surahData?.translation).toBe('en.yusufali')
  })
})
