'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useFullSurah } from '@/hooks/useFullSurah'
import { useQuranBookmarks } from '@/hooks/useQuranBookmarks'
import { useQuranBrowserFavorites } from '@/hooks/useQuranBrowserFavorites'
import { Button } from '@/components/ui/button'
import { ArrowUp } from 'lucide-react'
import { ReaderHeader } from './ReaderHeader'
import { AyahBlock } from './AyahBlock'
import { ReadingControlsBar } from './ReadingControlsBar'
import { DEFAULT_RECITER } from '@/lib/quranAudio'
import type { SurahMetadata } from '@/lib/quranData'
import type { QuranReciterId } from '@/types/quran.types'

interface SurahReaderProps {
  surahNumber: number
  surahMetadata: SurahMetadata
  /**
   * Raw `ayah` deep-link query param (unparsed). The reader validates it
   * against the surah's ayah count so that a non-integer / out-of-range /
   * non-numeric value opens the reader at ayah 1 with a valid-range message,
   * while a valid integer in 1..N is scrolled into view and marked active.
   */
  ayahParam?: string
}

/**
 * Resolve the scroll behavior honoring the user's reduced-motion preference.
 * Programmatic `scrollIntoView`/`scrollTo` with `behavior: 'smooth'` is a JS
 * API call and is NOT affected by the CSS `scroll-behavior: auto` override in
 * the reduced-motion media query, so it must be gated here. Under reduced
 * motion the target is presented in its final position with no animation.
 */
function scrollBehavior(): ScrollBehavior {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return 'auto'
  }
  return 'smooth'
}

/**
 * Validate a raw deep-link ayah param against the surah's ayah count.
 * Returns the target ayah number when the param is an integer within 1..N,
 * otherwise null. A `null` result with a present param means out-of-range.
 */
function resolveDeepLinkAyah(
  ayahParam: string | undefined,
  totalAyahs: number
): number | null {
  if (ayahParam === undefined) return null
  const trimmed = ayahParam.trim()
  // Strict integer only: rejects non-numeric ("abc") and non-integer ("2.5").
  if (!/^\d+$/.test(trimmed)) return null
  const n = Number(trimmed)
  if (n < 1 || n > totalAyahs) return null
  return n
}

export function SurahReader({ surahNumber, surahMetadata, ayahParam }: SurahReaderProps) {
  const { surahData, refreshing, error, translation, setTranslation, refetch } =
    useFullSurah(surahNumber)
  const { getBookmark, saveBookmark, deleteBookmark } = useQuranBookmarks()
  const { isFavorited, addFavorite, removeFavorite } = useQuranBrowserFavorites()
  const ayahRefs = useRef<{ [key: number]: HTMLDivElement | null }>({})
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [reciter, setReciter] = useState<QuranReciterId>(DEFAULT_RECITER)

  // Resolve the deep-link target once per param/surah change.
  const totalAyahs = surahMetadata.numberOfAyahs
  const initialAyah = resolveDeepLinkAyah(ayahParam, totalAyahs)
  // A present-but-invalid ayah param means we opened at ayah 1 and must show
  // the valid-range message (deep-link out-of-range handling).
  const deepLinkOutOfRange = ayahParam !== undefined && initialAyah === null

  // Active verse for the token-based highlight, driven by the deep link /
  // go-to navigation (both arrive via the `ayah` query param → `ayahParam`).
  const [activeAyah, setActiveAyah] = useState<number | null>(initialAyah)

  // Keep the active verse in sync when the deep link / go-to target changes.
  useEffect(() => {
    setActiveAyah(initialAyah)
  }, [initialAyah])

  // Bumped on every go-to so jumping to the same ayah again scrolls again.
  const [jumpKey, setJumpKey] = useState(0)
  const goToAyah = useCallback((ayah: number) => {
    setActiveAyah(ayah)
    setJumpKey((k) => k + 1)
  }, [])

  // Scroll the active ayah to just below the header, then fade the highlight.
  // Reduced-motion is honored: the scroll behavior falls back to 'auto'.
  useEffect(() => {
    if (!surahData || !activeAyah) return
    const el = ayahRefs.current[activeAyah]
    if (!el) return
    const scrollTimer = setTimeout(() => {
      el.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    }, 300)
    const fadeTimer = setTimeout(() => setActiveAyah(null), 4300)
    return () => {
      clearTimeout(scrollTimer)
      clearTimeout(fadeTimer)
    }
  }, [surahData, activeAyah, jumpKey])

  // Stable reader of the newest bookmarks, so memoized blocks never act on stale data.
  const getBookmarkRef = useRef(getBookmark)
  useEffect(() => {
    getBookmarkRef.current = getBookmark
  })
  const getLatestBookmark = useCallback((n: number) => getBookmarkRef.current(n), [])

  // Get bookmark for current surah
  const bookmark = getBookmark(surahNumber)

  // Show/hide scroll-to-top button based on scroll position
  useEffect(() => {
    let frame: number | null = null
    const handleScroll = () => {
      if (frame !== null) return
      frame = window.requestAnimationFrame(() => {
        frame = null
        setShowScrollTop(window.scrollY > 400)
      })
    }
    
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (frame !== null) window.cancelAnimationFrame(frame)
    }
  }, [])

  // Handle Go to Bookmark button click
  const handleGoToBookmark = () => {
    if (bookmark) goToAyah(bookmark.ayah_number)
  }

  // Handle scroll to top button click
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: scrollBehavior(),
    })
  }

  if (!surahData) {
    // Header comes from static metadata, so the page has content before the fetch ends.
    return (
      <div className="space-y-6">
        <ReaderHeader metadata={surahMetadata} />
        {error ? (
          <div className="space-y-3 py-8 text-center">
            <p role="alert" className="type-body text-destructive">
              Error loading surah: {error}
            </p>
            {typeof navigator !== 'undefined' && !navigator.onLine && (
              <p className="type-caption text-text-secondary">You appear to be offline.</p>
            )}
            <Button type="button" variant="outline" className="min-h-11" onClick={refetch}>
              Try again
            </Button>
          </div>
        ) : (
          <div role="status" aria-busy="true" className="space-y-8 py-4">
            <p className="type-body text-text-secondary">Loading surah...</p>
            {[0, 1, 2].map((i) => (
              <div key={i} aria-hidden="true" className="space-y-3">
                <div className="ml-auto h-8 w-4/5 rounded bg-surface-grouped motion-safe:animate-pulse" />
                <div className="h-4 w-full rounded bg-surface-grouped motion-safe:animate-pulse" />
                <div className="h-4 w-2/3 rounded bg-surface-grouped motion-safe:animate-pulse" />
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <ReaderHeader surah={surahData.surah} metadata={surahMetadata} />

      {/* Controls */}
      <ReadingControlsBar
        translation={translation}
        onTranslationChange={setTranslation}
        reciter={reciter}
        onReciterChange={setReciter}
        surahNumber={surahNumber}
        totalAyahs={totalAyahs}
        bookmark={bookmark}
        onGoToBookmark={handleGoToBookmark}
        onGoToAyah={goToAyah}
      />

      {/* Deep-link out-of-range: opened at ayah 1, surface the valid range. */}
      {deepLinkOutOfRange && (
        <p
          role="alert"
          aria-live="polite"
          className="type-caption text-destructive"
        >
          That ayah does not exist in this surah. Enter a number from 1 to {totalAyahs}.
        </p>
      )}

      {/* Ayahs — reading canvas region (warm ivory / tinted midnight, never teal) */}
      <p role="status" className={refreshing ? 'type-caption text-text-secondary' : 'sr-only'}>
        {refreshing ? 'Updating translation…' : ''}
      </p>
      <div
        className={refreshing ? 'bg-canvas opacity-60 transition-opacity' : 'bg-canvas transition-opacity'}
        aria-busy={refreshing || undefined}
      >
        {surahData.bismillah && (
          <p
            dir="rtl"
            lang="ar"
            data-testid="bismillah-header"
            className="type-quran-arabic py-6 text-center text-text-primary"
          >
            {surahData.bismillah}
          </p>
        )}
        {surahData.ayahs.map((ayahPair, index) => (
          <div
            key={ayahPair.numberInSurah}
            className="scroll-mt-[calc(var(--safe-area-top)+4.5rem)]"
            ref={(el) => {
              ayahRefs.current[ayahPair.numberInSurah] = el
            }}
          >
            <AyahBlock
              ayahPair={ayahPair}
              surahNumber={surahNumber}
              surahName={surahMetadata.englishName}
              reciter={reciter}
              translationId={translation}
              isFavorited={isFavorited}
              addFavorite={addFavorite}
              removeFavorite={removeFavorite}
              getBookmark={getBookmark}
              getLatestBookmark={getLatestBookmark}
              saveBookmark={saveBookmark}
              deleteBookmark={deleteBookmark}
              isFirst={index === 0}
              isActive={activeAyah === ayahPair.numberInSurah}
            />
          </div>
        ))}
      </div>

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <Button
          onClick={scrollToTop}
          size="icon"
          className="app-floating-control fixed z-30 h-12 w-12 rounded-full shadow-low transition-opacity"
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-5 w-5" />
        </Button>
      )}
    </div>
  )
}
