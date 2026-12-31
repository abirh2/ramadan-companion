import type { Metadata } from 'next'
import { BookSelector } from '@/components/hadith/BookSelector'
import { BackLink } from '@/components/BackLink'

export const metadata: Metadata = { title: 'Hadith' }

export default function HadithBrowserPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-8">
        <BackLink href="/more" label="More" />
        <h1 className="type-page-title text-text-primary">Hadith</h1>
      </header>

      <BookSelector />
    </div>
  )
}
