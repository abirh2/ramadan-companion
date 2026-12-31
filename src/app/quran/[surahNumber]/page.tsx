import type { Metadata } from 'next'
import { getSurahByNumber, isValidSurahNumber } from '@/lib/quranData'
import { SurahReader } from '@/components/quran/SurahReader'
import { notFound } from 'next/navigation'

interface PageProps {
  params: Promise<{ surahNumber: string }>
  searchParams: Promise<{ ayah?: string }>
}

export async function generateMetadata({ params }: Pick<PageProps, 'params'>): Promise<Metadata> {
  const surah = getSurahByNumber(parseInt((await params).surahNumber))
  return { title: surah ? `Surah ${surah.englishName}` : 'Quran' }
}

export default async function SurahPage({ params, searchParams }: PageProps) {
  const resolvedParams = await params
  const resolvedSearchParams = await searchParams
  
  const surahNumber = parseInt(resolvedParams.surahNumber)

  // Validate surah number
  if (isNaN(surahNumber) || !isValidSurahNumber(surahNumber)) {
    notFound()
  }

  const surahMetadata = getSurahByNumber(surahNumber)
  if (!surahMetadata) {
    notFound()
  }

  // Pass the raw `ayah` query param through so the reader can validate it
  // against the surah's ayah count (deep-link out-of-range handling). Only an
  // invalid surah triggers notFound(); a bad ayah opens the reader at ayah 1.
  const ayahParam = resolvedSearchParams.ayah

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <SurahReader 
        surahNumber={surahNumber} 
        surahMetadata={surahMetadata}
        ayahParam={ayahParam}
      />
    </div>
  )
}
