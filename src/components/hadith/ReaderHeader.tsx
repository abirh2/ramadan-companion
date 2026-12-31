import { BackLink } from '@/components/BackLink'
interface ReaderHeaderProps {
  bookSlug: string
  chapterNumber: string
  /** Collection name; names the back link. */
  collectionName: string
  /** Chapter English title; omitted until the chapter has loaded. */
  chapterTitle?: string
}
// Presentational only: HadithList owns the chapter fetch and passes the result down.
export function ReaderHeader({ bookSlug, chapterNumber, collectionName, chapterTitle }: ReaderHeaderProps) {
  return (
    <header className="mb-4 border-b border-border-subtle pb-4">
      <BackLink href={`/hadith/${bookSlug}`} label={collectionName} />
      <h1 className="type-page-title">{chapterTitle || `Chapter ${chapterNumber}`}</h1>
      {chapterTitle && (
        <p className="mt-1 type-caption text-text-secondary">Chapter {chapterNumber}</p>
      )}
    </header>
  )
}
