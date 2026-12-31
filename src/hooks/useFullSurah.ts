/**
 * useFullSurah Hook
 *
 * Fetches and manages a complete surah with Arabic text and translation.
 * Translation priority: explicit pick → profile → localStorage → default.
 * Previous data stays on screen while a refetch runs (`refreshing`), so the
 * reader keeps its scroll position and focus when the translation changes.
 */
import { useState, useEffect, useCallback } from 'react'
import { useAuth } from './useAuth'
import { QURAN_TRANSLATIONS } from '@/types/quran.types'
import type { FullSurahResponse, QuranTranslationId } from '@/types/quran.types'
const DEFAULT_TRANSLATION: QuranTranslationId = 'en.asad'
function validTranslation(id: unknown): QuranTranslationId | null {
  return QURAN_TRANSLATIONS.find((t) => t.id === id)?.id ?? null
}
function readStoredTranslation(): QuranTranslationId | null {
  if (typeof window === 'undefined') return null
  try {
    return validTranslation(window.localStorage.getItem('quran_translation'))
  } catch {
    return null
  }
}
export interface UseFullSurahResult {
  surahData: FullSurahResponse | null
  /** True only while there is nothing to show yet (first load). */
  loading: boolean
  /** True while a refetch runs and older data is still shown. */
  refreshing: boolean
  error: string | null
  translation: QuranTranslationId
  setTranslation: (translation: QuranTranslationId) => void
  refetch: () => void
}
export function useFullSurah(surahNumber: number): UseFullSurahResult {
  const { profile, loading: authLoading } = useAuth()
  const [data, setData] = useState<FullSurahResponse | null>(null)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [picked, setPicked] = useState<QuranTranslationId | null>(null)
  const [stored] = useState(readStoredTranslation)
  const [reloadKey, setReloadKey] = useState(0)
  const translation =
    picked ?? validTranslation(profile?.quran_translation) ?? stored ?? DEFAULT_TRANSLATION
  // Fetch once the auth state is known, so signed-in users do not load twice.
  useEffect(() => {
    if (authLoading) return
    const controller = new AbortController()
    fetch(`/api/quran/surah/${surahNumber}?translation=${translation}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(`Failed to fetch surah: ${response.status}`)
        return response.json() as Promise<FullSurahResponse>
      })
      .then((json) => {
        setData(json)
        setError(null)
        setFetching(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        console.error('Error fetching surah:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch surah')
        setFetching(false)
      })
    return () => controller.abort()
  }, [surahNumber, translation, authLoading, reloadKey])
  const refetch = useCallback(() => {
    setFetching(true)
    setError(null)
    setReloadKey((k) => k + 1)
  }, [])
  const setTranslation = useCallback(
    (next: QuranTranslationId) => {
      if (next === translation) return
      setFetching(true)
      setPicked(next)
    },
    [translation]
  )
  // Data from another surah must never show under this surah's header.
  const surahData = data?.surah.number === surahNumber ? data : null
  return {
    surahData,
    loading: !surahData && !error && (fetching || authLoading),
    refreshing: !!surahData && fetching,
    error,
    translation,
    setTranslation,
    refetch,
  }
}
