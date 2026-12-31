'use client'
import { useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LocationPrompt } from '@/components/prayer-times/LocationPrompt'
import { useAuth } from '@/hooks/useAuth'
import { useDiary } from '@/hooks/useDiary'
import { useRamadan } from '@/hooks/useRamadan'
import { ramadanDayOf } from '@/lib/ramadan/dates'
import { formatYmd } from '@/lib/ramadan/format'
import { CALCULATION_METHODS } from '@/types/ramadan.types'
import { DiaryCard } from './DiaryCard'
import { MonthDates } from './MonthDates'
import { ReadingPlanCard } from './ReadingPlanCard'
import { Timetable } from './Timetable'
import { TodayHero } from './TodayHero'

// Export code (poster renderer, canvas, print) loads only when the dialog is first opened.
const ExportDialog = dynamic(() => import('./ExportDialog'), { ssr: false })

const HOUR12 = true // The app has no 24-hour setting yet. The export dialog offers one.

const centerStart = (day: number, length: number) => Math.max(1, Math.min(day - 3, length - 6))
/** First day of the 10-day group (1-10, 11-20, 21-end) that holds `day`. */
const blockOf = (day: number) => Math.floor((day - 1) / 10) * 10 + 1

export function RamadanToday() {
  const ramadan = useRamadan()
  const { user, loading: authLoading } = useAuth()
  const { month, phase, schedule, status } = ramadan
  const length = month?.length ?? null
  const todayDay = month ? ramadanDayOf(ramadan.today, month) : null
  const defaultDay = todayDay ?? (phase === 'after' && length ? length : 1)
  const [picked, setPicked] = useState<number | null>(null)
  const day = Math.min(picked ?? defaultDay, length ?? 1)
  const [blockPicked, setBlockStart] = useState<number | null>(null)
  const [fullMonth, setFullMonth] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [exportMounted, setExportMounted] = useState(false)
  const [choosingPlace, setChoosingPlace] = useState(false)

  // The diary waits for sign-in state so a signed-in person's notes never load under the guest key.
  const diary = useDiary(user?.id ?? null, authLoading || !month ? null : month.hijriYear)

  // Paging keeps its own group; selecting a day (here or from the diary) brings its group back.
  const blockStart = Math.min(blockPicked ?? blockOf(day), blockOf(length ?? 29))
  const select = (d: number) => { setPicked(d); setBlockStart(null) }
  const backToToday = () => { setPicked(null); setBlockStart(null) }
  const placeName = ramadan.location?.city && !/^-?\d/.test(ramadan.location.city) ? ramadan.location.city : 'your location'
  const method = ramadan.settings && CALCULATION_METHODS.find((m) => m.id === ramadan.settings!.method)

  // Keep the title and a hero-sized block so nothing jumps when the data arrives.
  if (status === 'loading') return <div className="mx-auto w-full max-w-5xl px-4 pb-12 pt-6 sm:px-6 sm:pt-8" role="status" aria-busy="true"><h1 className="type-page-title mb-5">Ramadan Today</h1><div className="h-80 animate-pulse rounded-feature bg-surface-grouped" /><span className="sr-only">Loading Ramadan Today…</span></div>

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-12 pt-6 sm:px-6 sm:pt-8">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <h1 className="type-page-title">Ramadan Today</h1>
          <p className="type-body-secondary text-text-secondary">
            {month ? `Ramadan ${month.hijriYear} · ${formatYmd(month.startYmd, { month: 'short', day: 'numeric' })} to ${formatYmd(month.endYmd, { month: 'short', day: 'numeric', year: 'numeric' })}` : 'Suhoor, iftar, reading and reflection'}
          </p>
        </div>
        {status === 'ready' && (
          <Button type="button" variant="outline" size="icon" className="sm:w-auto sm:px-4" aria-label="Print or share" onClick={() => { setExportMounted(true); setExportOpen(true) }}>
            <Printer aria-hidden="true" /> <span className="hidden sm:inline">Print or share</span>
          </Button>
        )}
      </div>

      {!month ? (
        <p role="alert" className="surface-grouped p-4 type-body-secondary">We could not work out the dates for Ramadan on this device. Try again, or check the Islamic calendar.</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
          <div className="min-w-0 space-y-6">
            {status === 'unavailable' && (
              <div role="alert" className="surface-grouped space-y-3 p-4">
                <p className="type-body-secondary">Times cannot be calculated for {placeName}{method ? ` with the ${method.name} method` : ''}.</p>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline"><Link href="/times#preferences">Change calculation method</Link></Button>
                  <Button type="button" variant="outline" onClick={() => setChoosingPlace((v) => !v)} aria-expanded={choosingPlace}>Choose another location</Button>
                </div>
              </div>
            )}
            {(status === 'ready' || status === 'needs-location') && <TodayHero ramadan={ramadan} day={day} hour12={HOUR12} onBackToToday={backToToday} />}
            {(status === 'needs-location' || (status === 'unavailable' && choosingPlace)) && <LocationPrompt onSelect={ramadan.setLocation} />}
            {phase !== 'after' && <MonthDates ramadan={ramadan} />}
            {status === 'ready' && (
              <>
                <Timetable
                  schedule={schedule} selectedDay={day} todayDay={todayDay} blockStart={blockStart} fullMonth={fullMonth} hour12={HOUR12}
                  hasNote={diary.hasNote} onSelect={select} onBlockStart={setBlockStart} onToggleMonth={() => setFullMonth((v) => !v)}
                />
                <p className="type-caption text-text-secondary">
                  Calculated on this device for {placeName}{method ? ` with the ${method.name} method` : ''}. It can differ by a minute from the Prayer page. Local moon sighting may move the start by a day.
                </p>
              </>
            )}
            {phase === 'after' && <MonthDates ramadan={ramadan} />}
          </div>
          <div className="min-w-0 space-y-6">
            {!authLoading && <ReadingPlanCard scope={user?.id ?? null} hijriYear={month.hijriYear} monthLength={month.length} day={day} todayDay={todayDay} onSelectDay={select} ended={phase === 'after'} />}
            {!authLoading && <DiaryCard scope={user?.id ?? null} hijriYear={month.hijriYear} startYmd={month.startYmd} day={day} monthLength={month.length} todayDay={todayDay} onSelectDay={select} diary={diary} />}
          </div>
        </div>
      )}
      {exportMounted && <ExportDialog open={exportOpen} onOpenChange={setExportOpen} ramadan={ramadan} weekStart={centerStart(day, length ?? 29)} hour12={HOUR12} />}
    </div>
  )
}
