'use client'

import { useMemo } from 'react'
import { SURAHS } from '@/lib/quranData'
import { useQuranBookmarks } from '@/hooks/useQuranBookmarks'
import { Button } from '@/components/ui/button'
import { SurahRow } from './SurahRow'

interface SurahListProps {
  searchQuery: string
  onClearSearch?: () => void
}

// Fold spelling variants: "Al-Baqara"/"Baqarah", "Fatiha"/"Faatiha", "Yasin"/"Ya-Sin", Arabic diacritics.
function normalize(text: string) {
  return text
    .normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/^(?:al|an|ar|as|ash|at|az|ad)[-\s]/, '')
    .replace(/[-'\u2019\u02bf\u02be\s]/g, '')
    .replace(/(.)\1/g, '$1')
    .replace(/(?<=.)h$/, '')
    .replace(/e/g, 'i') // Yaseen / Yasin
}

export function SurahList({ searchQuery, onClearSearch }: SurahListProps) {
  const { getBookmark } = useQuranBookmarks()

  const filteredSurahs = useMemo(() => {
    if (!searchQuery.trim()) return SURAHS

    const query = searchQuery.trim().toLowerCase()
    const folded = normalize(searchQuery.trim())
    return SURAHS.filter(
      (surah) =>
        surah.englishName.toLowerCase().includes(query) ||
        surah.englishNameTranslation.toLowerCase().includes(query) ||
        surah.number.toString().includes(query) ||
        (folded.length > 0 &&
          (normalize(surah.englishName).includes(folded) ||
            normalize(surah.arabicName).includes(folded)))
    )
  }, [searchQuery])

  if (filteredSurahs.length === 0) {
    return (
      <div role="status" className="space-y-3 py-12 text-center">
        <p className="text-text-secondary">
          No surah matches &quot;{searchQuery}&quot;. Try the number or the Arabic name.
        </p>
        {onClearSearch && (
          <Button type="button" variant="outline" className="min-h-11" onClick={onClearSearch}>
            Clear search
          </Button>
        )}
      </div>
    )
  }

  return (
    <div>
      <p role="status" className="sr-only">
        {searchQuery.trim() ? `${filteredSurahs.length} surahs` : ''}
      </p>
    <div className="surface-grouped overflow-hidden">
      {filteredSurahs.map((surah, index) => (
        <div
          key={surah.number}
          className={
            index === 0 ? '' : 'border-t border-border-subtle'
          }
        >
          <SurahRow
            surah={surah}
            bookmark={getBookmark(surah.number)}
            isFavorited={false}
          />
        </div>
      ))}
    </div>
    </div>
  )
}
