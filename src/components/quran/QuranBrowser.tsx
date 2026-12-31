'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SurahSelector } from './SurahSelector'
import { JuzList } from './JuzList'

/**
 * Surah/Juz tabs and the surah search live in the URL (?tab=juz&q=...), so
 * Back from a surah returns to the same tab and search.
 */
export function QuranBrowser() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const tab = params.get('tab') === 'juz' ? 'juz' : 'surah'

  const update = (key: 'tab' | 'q', value: string) => {
    const next = new URLSearchParams(params.toString())
    if (value && !(key === 'tab' && value === 'surah')) next.set(key, value)
    else next.delete(key)
    const query = next.toString()
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  return (
    <Tabs value={tab} onValueChange={(v) => update('tab', v)} className="w-full">
      <TabsList className="mx-auto mb-6 grid w-full max-w-md grid-cols-2" aria-label="Quran browsing options">
        <TabsTrigger value="surah">Surahs</TabsTrigger>
        <TabsTrigger value="juz">Juz</TabsTrigger>
      </TabsList>
      <TabsContent value="surah">
        <SurahSelector initialQuery={params.get('q') ?? ''} onQueryChange={(v) => update('q', v)} />
      </TabsContent>
      <TabsContent value="juz">
        <JuzList />
      </TabsContent>
    </Tabs>
  )
}
