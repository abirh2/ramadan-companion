'use client'

import Link from 'next/link'
import { useHadithsByChapter } from '@/hooks/useHadithsByChapter'
import { BackLink } from '@/components/BackLink'

interface ReaderHeaderProps {
  bookSlug: string
  chapterNumber: string
  bookNameDisplay: string
}

export function ReaderHeader({ bookSlug, chapterNumber, bookNameDisplay }: ReaderHeaderProps) {
  const { book, chapter, loading } = useHadithsByChapter({ bookSlug, chapterNumber })

  // Collection name: prefer resolved data, fall back to the derived display name.
  const collectionName = (book?.bookName || bookNameDisplay).trim()

  // Chapter English title: only once resolved and non-empty. Omitted entirely
  // (no placeholder / no reserved space) when unavailable.
  const chapterTitle = !loading && chapter ? chapter.chapterEnglish.trim() : ''

  return (
    <header className="mb-4 border-b border-border-subtle pb-4">
      <BackLink href={`/hadith/${bookSlug}`} label="Chapters" />

      {/* Breadcrumb — activatable links to the Hadith Browser and Chapter Browser */}
      <nav aria-label="Breadcrumb" className="mb-3">
        <ol className="type-eyebrow flex items-center gap-2 text-text-tertiary">
          <li>
            <Link href="/hadith" className="inline-flex min-h-touch items-center transition-colors hover:text-teal">
              Hadith
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/hadith/${bookSlug}`}
              className="inline-flex min-h-touch items-center transition-colors hover:text-teal"
            >
              {collectionName || bookNameDisplay}
            </Link>
          </li>
        </ol>
      </nav>

      {/* Editorial title — Collection name and Chapter English title.
          Each field is rendered only when available; a missing field is
          omitted with no placeholder, error box, or layout gap. */}
      {collectionName && <h1 className="type-page-title">{collectionName}</h1>}
      {chapterTitle && (
        <p className="mt-1 type-section-title text-text-secondary">{chapterTitle}</p>
      )}
    </header>
  )
}
