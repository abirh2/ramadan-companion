'use client'

import { memo } from 'react'
import { AyahActionBar } from './AyahActionBar'
import { QURAN_TRANSLATIONS } from '@/types/quran.types'
import type {
  AyahPair,
  QuranReciterId,
  QuranTranslationId,
  QuranFavoriteData,
  BookmarkData,
} from '@/types/quran.types'

interface AyahBlockProps {
  ayahPair: AyahPair
  surahNumber: number
  surahName: string
  reciter: QuranReciterId
  /** Translation shown, for the provenance caption and saved favorites. */
  translationId?: QuranTranslationId
  isFavorited: (ayahNumber: number) => boolean
  addFavorite: (data: QuranFavoriteData) => Promise<boolean>
  removeFavorite: (ayahNumber: number) => Promise<boolean>
  getBookmark: (surahNumber: number) => BookmarkData | undefined
  /** Stable reader of the newest bookmark, for handlers on blocks that did not re-render. */
  getLatestBookmark?: (surahNumber: number) => BookmarkData | undefined
  saveBookmark: (surahNumber: number, ayahNumber: number) => Promise<boolean>
  deleteBookmark: (surahNumber: number) => Promise<boolean>
  /** Highlights this block as the active verse (token-based, not a card). */
  isActive?: boolean
  /** When true, no divider is drawn above this block (first block in the list). */
  isFirst?: boolean
}

function AyahBlockImpl({
  ayahPair,
  surahNumber,
  surahName,
  reciter,
  translationId = 'en.asad',
  isFavorited,
  addFavorite,
  removeFavorite,
  getBookmark,
  getLatestBookmark,
  saveBookmark,
  deleteBookmark,
  isActive = false,
  isFirst = false,
}: AyahBlockProps) {
  const { arabic, transliteration, translation, numberInSurah, globalNumber } = ayahPair

  // Vertical rhythm: larger space between ayahs than within an ayah.
  // Within-ayah spacing comes from `space-y-3`; between-ayah spacing from the
  // block's own top padding + hairline divider (suppressed on the first block).
  const dividerClasses = isFirst ? '' : 'border-t border-border-subtle pt-8 mt-8'
  const activeClasses = isActive
    ? 'bg-teal-muted px-4 -mx-4 rounded-grouped ring-2 ring-inset ring-teal'
    : ''
  const translator = QURAN_TRANSLATIONS.find((t) => t.id === translationId)?.name

  return (
    <article
      // Skip rendering off-screen ayahs: a long surah has hundreds.
      className={`space-y-3 transition-colors duration-300 [contain-intrinsic-size:auto_420px] [content-visibility:auto] ${dividerClasses} ${activeClasses}`.trim()}
      data-active={isActive || undefined}
      aria-current={isActive || undefined}
    >
      {/* Quiet ayah number — smaller and lower-contrast than Arabic/translation */}
      <p className="type-eyebrow text-text-tertiary">
        {surahNumber}:{numberInSurah}
      </p>

      {/* Arabic — largest size, greatest weight, RTL, diacritic-safe line-height */}
      <p className="type-quran-arabic text-text-primary break-words" dir="rtl" lang="ar">
        {arabic.text}
      </p>

      {/* Translation — wraps fully (no clip/truncation) even at 320px / 200% zoom */}
      <p className="type-quran-translation text-text-primary break-words">
        {translation.text}
      </p>

      {/* Transliteration — secondary, lower contrast; omitted entirely when absent */}
      {transliteration.text ? (
        <p className="type-body-secondary text-text-tertiary italic break-words">
          {transliteration.text}
        </p>
      ) : null}
      {translator ? (
        <span className="block type-caption text-text-secondary">Translation: {translator}</span>
      ) : null}

      {/* Actions — coherent icon-button group with More overflow */}
      <div className="pt-1">
        <AyahActionBar
          surahNumber={surahNumber}
          surahName={surahName}
          ayahNumber={numberInSurah}
          globalNumber={globalNumber}
          arabicText={arabic.text}
          translationText={translation.text}
          translationId={translationId}
          reciter={reciter}
          isFavorited={isFavorited}
          addFavorite={addFavorite}
          removeFavorite={removeFavorite}
          getBookmark={getBookmark}
          getLatestBookmark={getLatestBookmark}
          saveBookmark={saveBookmark}
          deleteBookmark={deleteBookmark}
        />
      </div>
    </article>
  )
}

/**
 * Re-render only when this ayah's own data or state changed. The lookup
 * functions get a new identity whenever any bookmark or favorite changes, so
 * compare their answer for this ayah instead of the function.
 */
export const AyahBlock = memo(AyahBlockImpl, (prev, next) => {
  const changed = (Object.keys(next) as (keyof AyahBlockProps)[]).some(
    (k) => k !== 'getBookmark' && k !== 'isFavorited' && prev[k] !== next[k]
  )
  if (changed) return false
  const n = next.ayahPair.numberInSurah
  return (
    prev.isFavorited(next.ayahPair.globalNumber) === next.isFavorited(next.ayahPair.globalNumber) &&
    (prev.getBookmark(next.surahNumber)?.ayah_number === n) ===
      (next.getBookmark(next.surahNumber)?.ayah_number === n)
  )
})
