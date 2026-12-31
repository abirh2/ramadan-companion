'use client'

import type { QuranSurah } from '@/types/quran.types'
import type { SurahMetadata } from '@/lib/quranData'
import { BackLink } from '@/components/BackLink'

interface ReaderHeaderProps {
  surah?: QuranSurah
  metadata: SurahMetadata
}

export function ReaderHeader({ metadata }: ReaderHeaderProps) {
  return (
    <header className="space-y-3 border-b border-border-subtle pb-6">
      <BackLink href="/quran" label="Quran" />

      {/* Editorial title block */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h1 className="type-page-title text-text-primary">{metadata.englishName}</h1>
          <p className="type-body text-text-secondary">{metadata.englishNameTranslation}</p>
          <p className="type-caption text-text-tertiary">
            Surah {metadata.number} · {metadata.revelationType} · {metadata.numberOfAyahs} Ayahs
          </p>
        </div>

        {/* Arabic name — Arabic font, restrained size, RTL/bidi */}
        <p
          className="type-arabic shrink-0 text-[1.75rem] leading-[1.5] text-text-primary"
          dir="rtl"
          lang="ar"
        >
          {metadata.arabicName}
        </p>
      </div>
    </header>
  )
}
