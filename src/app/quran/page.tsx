import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SurahSelector } from '@/components/quran/SurahSelector'
import { JuzList } from '@/components/quran/JuzList'
import { BackLink } from '@/components/BackLink'

export default function QuranBrowserPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6">
        <BackLink href="/" label="Home" />
        <h1 className="type-page-title text-text-primary">Quran</h1>
      </div>

      <Tabs defaultValue="surah" className="w-full">
        <TabsList className="mx-auto mb-6 grid w-full max-w-md grid-cols-2" aria-label="Quran browsing options">
          <TabsTrigger value="surah">Surahs</TabsTrigger>
          <TabsTrigger value="juz">Juz</TabsTrigger>
        </TabsList>

        <TabsContent value="surah" role="tabpanel">
          <div className="surface-grouped p-4">
            <SurahSelector />
          </div>
        </TabsContent>

        <TabsContent value="juz" role="tabpanel">
          <JuzList />
        </TabsContent>
      </Tabs>
    </div>
  )
}
