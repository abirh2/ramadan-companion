'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { HadithChapter } from '@/types/hadith.types'

interface ChapterRowProps {
  chapter: HadithChapter
  bookSlug: string
  showUrdu?: boolean
}

/**
 * ChapterRow — presentational Chapter Browser row.
 *
 * The whole row is the navigation Link to `/hadith/{bookSlug}/{chapterNumber}`.
 * All displayed fields are sourced from the `chapter` (HadithChapter) record;
 * no data fetching here. Arabic and Urdu titles render only when non-empty,
 * with no reserved space when absent.
 */
export function ChapterRow({ chapter, bookSlug, showUrdu = false }: ChapterRowProps) {
  const hasArabicTitle = chapter.chapterArabic?.trim().length > 0
  const hasUrduTitle = chapter.chapterUrdu?.trim().length > 0
  // Long Arabic titles squeeze the English one into a narrow column, so they stack under it.
  const stackArabic = hasArabicTitle && chapter.chapterArabic.trim().length > 16
  const arabicTitle = (
    <span
      className={cn(
        'type-arabic break-words text-text-primary',
        stackArabic ? 'mt-1 block text-right' : 'min-w-0 max-w-[35%] text-right text-base'
      )}
      dir="rtl"
      lang="ar"
    >
      {chapter.chapterArabic}
    </span>
  )

  return (
    <Link
      href={`/hadith/${bookSlug}/${chapter.chapterNumber}`}
      className={cn(
        'flex items-center gap-4 px-4 py-3',
        'min-h-[var(--spacing-touch)]',
        'touch-manipulation transition-[background-color,transform] duration-150 hover:bg-accent active:scale-[0.99] active:bg-teal-muted motion-reduce:active:scale-100 focus-visible:bg-accent',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
      )}
    >
      {/* Leading quiet Chapter number — no filled circle */}
      <span className="type-eyebrow w-8 flex-shrink-0 text-text-tertiary tabular-nums">
        {chapter.chapterNumber}
      </span>

      {/* Titles */}
      <span className="min-w-0 flex-1">
        <span className="type-nav block text-text-primary">
          {chapter.chapterEnglish}
        </span>
        {showUrdu && hasUrduTitle && (
          <span lang="ur" dir="rtl" className="mt-0.5 block text-sm text-text-secondary">
            {chapter.chapterUrdu}
          </span>
        )}
      </span>

      {/* Short Arabic titles sit trailing; omitted entirely when empty. */}
      {hasArabicTitle && !stackArabic && arabicTitle}
      <ChevronRight
        className="h-4 w-4 flex-shrink-0 text-text-tertiary"
        aria-hidden="true"
      />
    </Link>
  )
}
