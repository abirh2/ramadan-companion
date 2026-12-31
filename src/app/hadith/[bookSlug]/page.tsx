import type { Metadata } from 'next'
import { ChapterSelector } from '@/components/hadith/ChapterSelector'
import { notFound } from 'next/navigation'
import { BackLink } from '@/components/BackLink'

interface PageProps {
  params: Promise<{ bookSlug: string }>
}

// Valid book slugs based on HadithAPI
// Note: Musnad Ahmad and Al-Silsila Sahiha excluded (no hadith content in API)
const VALID_BOOK_SLUGS = [
  'sahih-bukhari',
  'sahih-muslim',
  'al-tirmidhi',
  'abu-dawood',
  'ibn-e-majah',
  'sunan-nasai',
  'mishkat',
]

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { bookSlug } = await params
  const name = bookSlug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
  return { title: VALID_BOOK_SLUGS.includes(bookSlug) ? name : 'Hadith' }
}

export default async function BookChaptersPage({ params }: PageProps) {
  const resolvedParams = await params
  const { bookSlug } = resolvedParams

  // Validate book slug
  if (!VALID_BOOK_SLUGS.includes(bookSlug)) {
    notFound()
  }

  // Format book name for display
  const bookNameDisplay = bookSlug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')

  // Use a fixed fallback label when the derived name is empty rather than
  // rendering an empty heading.
  const headingLabel = bookNameDisplay.trim() || 'Collection'

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <div className="mb-6">
        <BackLink href="/hadith" label="Collections" />
        <h1 className="type-page-title">{headingLabel}</h1>
      </div>

      <ChapterSelector bookSlug={bookSlug} />
    </div>
  )
}
