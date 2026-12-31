import type { Metadata } from 'next'
import { Suspense } from 'react'
import { QuranBrowser } from '@/components/quran/QuranBrowser'

export const metadata: Metadata = { title: 'Quran' }

export default function QuranBrowserPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6">
        <h1 className="type-page-title text-text-primary">Quran</h1>
      </div>

      <Suspense>
        <QuranBrowser />
      </Suspense>
    </div>
  )
}
