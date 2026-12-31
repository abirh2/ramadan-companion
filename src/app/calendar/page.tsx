'use client'

import { useCalendar } from '@/hooks/useCalendar'
import { useIslamicEvents } from '@/hooks/useIslamicEvents'
import { CalendarControls } from '@/components/calendar/CalendarControls'
import { GregorianCalendar } from '@/components/calendar/GregorianCalendar'
import { IslamicCalendar } from '@/components/calendar/IslamicCalendar'
import { CalendarSidebar } from '@/components/calendar/CalendarSidebar'
import { TodayHeader } from '@/components/calendar/TodayHeader'
import { UpcomingEvents } from '@/components/calendar/UpcomingEvents'
import { useState } from 'react'
import Link from 'next/link'
import { FeedbackButton } from '@/components/FeedbackButton'
import { BackLink } from '@/components/BackLink'
import { DateDetails } from '@/components/calendar/DateDetails'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import type { CalendarDate } from '@/types/calendar.types'

export default function CalendarPage() {
  const {
    view,
    currentMonth,
    currentYear,
    selectedDate,
    todayDate,
    calendarDates,
    schoolFilters,
    loading,
    error,
    setView,
    goToNextMonth,
    goToPreviousMonth,
    goToToday,
    selectDate,
    setSchoolFilters,
  } = useCalendar()
  const upcoming = useIslamicEvents()
  const [sheetOpen, setSheetOpen] = useState(false)
  // Below lg the details card sits under the fold, so open it as a sheet instead.
  const handleSelect = (date: CalendarDate) => {
    selectDate(date)
    if (window.matchMedia?.('(max-width: 1023px)').matches) setSheetOpen(true)
  }

  const firstDate = calendarDates[0]
  const lastDate = calendarDates.at(-1)
  const secondaryLabel = firstDate && lastDate
    ? view === 'gregorian'
      ? `${firstDate.hijri.day} ${firstDate.hijri.monthName} – ${lastDate.hijri.day} ${lastDate.hijri.monthName} ${lastDate.hijri.year}`
      : `${firstDate.gregorian.monthName} ${firstDate.gregorian.day} – ${lastDate.gregorian.monthName} ${lastDate.gregorian.day}, ${lastDate.gregorian.year}`
    : undefined

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-9">
      <header>
        <BackLink href="/more" label="More" />
        <h1 className="mt-2 type-page-title text-text-primary">Islamic Calendar</h1>
      </header>

      <div className="mt-2">
        <TodayHeader date={todayDate} error={error} />
      </div>

      <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-start">
        <section className="min-w-0 flex-1 rounded-grouped border border-border-subtle bg-surface-primary p-3 sm:p-5" aria-label="Month calendar">
          <div>
            <CalendarControls
              view={view}
              currentMonth={currentMonth}
              currentYear={currentYear}
              onViewChange={setView}
              onPreviousMonth={goToPreviousMonth}
              onNextMonth={goToNextMonth}
              onToday={goToToday}
              secondaryLabel={secondaryLabel}
            />
          </div>

          {error ? (
            <div
              className="mt-5 flex h-96 items-center justify-center rounded-grouped bg-surface-grouped px-5 text-center"
              role="alert"
              aria-live="polite"
            >
              <div>
                <p className="text-base font-semibold text-text-primary">
                  Unable to load calendar
                </p>
                <p className="mt-1 type-caption text-text-secondary">{error}</p>
              </div>
            </div>
          ) : (
            <div className={`mt-5 transition-opacity ${loading ? 'opacity-60' : ''}`} aria-busy={loading}>
              {calendarDates.length === 0 ? (
                <div role="status" className="grid grid-cols-7 gap-px overflow-hidden rounded-grouped bg-border-subtle">
                  <span className="sr-only">Loading calendar...</span>
                  {Array.from({ length: 35 }, (_, i) => (
                    <div key={i} className="min-h-16 animate-pulse bg-surface-primary sm:min-h-20" aria-hidden="true" />
                  ))}
                </div>
              ) : view === 'gregorian' ? (
                <GregorianCalendar dates={calendarDates} onDateSelect={handleSelect} />
              ) : (
                <IslamicCalendar dates={calendarDates} onDateSelect={handleSelect} />
              )}
            </div>
          )}

          <p className="mt-4 type-caption text-text-secondary">
            Hijri dates are calculated by the AlAdhan service, not by moon sighting. Local sighting can differ by one day.{' '}
            <Link href="/about" className="text-teal underline underline-offset-2">Sources</Link>
          </p>
        </section>

        <CalendarSidebar
          selectedDate={selectedDate}
          schoolFilters={schoolFilters}
          onSchoolFiltersChange={setSchoolFilters}
        />
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="overflow-y-auto p-0 lg:hidden" aria-describedby={undefined}>
          <DateDetails date={selectedDate} inSheet />
        </SheetContent>
      </Sheet>
      <div className="mt-10">
        <UpcomingEvents events={upcoming.events} loading={upcoming.loading} error={upcoming.error} />
      </div>

      <FeedbackButton pagePath="/calendar" />
    </div>
  )
}
