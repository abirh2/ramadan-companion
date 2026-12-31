'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Calendar as CalendarIcon, Loader2, Clock } from 'lucide-react'
import { calculatePrayerTimesLocal, validatePrayerTimes } from '@/lib/prayerTimes'
import type { PrayerTime, CalculationMethodId, MadhabId, LocationData } from '@/types/ramadan.types'

interface DateSelectorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentLocation: LocationData | null
  calculationMethod: CalculationMethodId
  madhab: MadhabId
}

interface DatePrayerTimes {
  date: string
  gregorianDate: string
  hijriDate: string
  times: PrayerTime | null
  /** True when the times were calculated on this device because the API was unreachable. */
  local?: boolean
  loading: boolean
  error: string | null
}

export function DateSelectorModal({
  open,
  onOpenChange,
  currentLocation,
  calculationMethod,
  madhab,
}: DateSelectorModalProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [dateTimes, setDateTimes] = useState<DatePrayerTimes>({
    date: '',
    gregorianDate: '',
    hijriDate: '',
    times: null,
    loading: false,
    error: null,
  })

  // Counts requests so a slow earlier fetch cannot overwrite a newer one.
  const requestRef = useRef(0)
  // Fetch prayer times for selected date
  const fetchPrayerTimesForDate = async (date: Date) => {
    const requestId = ++requestRef.current
    const isStale = () => requestId !== requestRef.current
    if (!currentLocation) {
      setDateTimes({
        date: date.toISOString().split('T')[0],
        gregorianDate: '',
        hijriDate: '',
        times: null,
        loading: false,
        error: 'Location not available',
      })
      return
    }

    setDateTimes((prev) => ({ ...prev, loading: true, error: null }))

    try {
      const day = String(date.getDate()).padStart(2, '0')
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const year = date.getFullYear()
      const formattedDate = `${day}-${month}-${year}`

      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone

      const response = await fetch(
        `/api/prayertimes?latitude=${currentLocation.lat}&longitude=${currentLocation.lng}&method=${calculationMethod}&school=${madhab}&timezone=${encodeURIComponent(timezone)}&date=${formattedDate}`,
        { signal: AbortSignal.timeout(10000) }
      )

      if (!response.ok) {
        throw new Error(`Failed to fetch prayer times: ${response.status}`)
      }

      const data = await response.json()

      // Format dates
      const gregorianFormatted = date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })

      const hijriFormatted = data.data.date.hijri
        ? `${data.data.date.hijri.day} ${data.data.date.hijri.month.en} ${data.data.date.hijri.year}`
        : ''

      setDateTimes({
        date: date.toISOString().split('T')[0],
        gregorianDate: gregorianFormatted,
        hijriDate: hijriFormatted,
        times: data.data.timings,
        loading: false,
        error: null,
      })
    } catch (error) {
      // A newer request replaced this one; let it own the state.
      if (isStale()) return
      console.error('Error fetching prayer times for date:', error)
      const dateKey = date.toISOString().split('T')[0]
      // Offline: calculate on this device so the sheet still shows times.
      try {
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
        const local = calculatePrayerTimesLocal(
          currentLocation.lat,
          currentLocation.lng,
          calculationMethod,
          madhab,
          timezone,
          date
        )
        if (!validatePrayerTimes(local)) throw new Error('invalid local times')
        setDateTimes({
          date: dateKey,
          gregorianDate: date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
          hijriDate: '',
          times: local,
          local: true,
          loading: false,
          error: null,
        })
      } catch {
        setDateTimes({
          date: dateKey,
          gregorianDate: '',
          hijriDate: '',
          times: null,
          loading: false,
          error: 'Could not load prayer times for this date. Check your connection and try again.',
        })
      }
    }
  }

  // Load the selected date as soon as the sheet opens so the list is never empty.
  useEffect(() => {
    if (open && selectedDate) void fetchPrayerTimesForDate(selectedDate)
    const ref = requestRef
    return () => {
      ref.current++
    }
    // Only re-run when the sheet opens; the handlers below fetch on later changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Handle date selection from calendar
  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date)
      fetchPrayerTimesForDate(date)
    }
  }

  // Handle going back to today
  const handleToday = () => {
    const today = new Date()
    setSelectedDate(today)
    void fetchPrayerTimesForDate(today)
  }

  // Format time to 12-hour format
  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':').map(Number)
    const period = hours >= 12 ? 'PM' : 'AM'
    const hour12 = hours % 12 || 12
    return `${hour12}:${minutes.toString().padStart(2, '0')} ${period}`
  }

  const prayerNames = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[90dvh] gap-0 overflow-hidden p-0">
        <SheetHeader className="border-b border-border-subtle px-5 pb-4 pt-2 text-left">
          <SheetTitle className="flex items-center gap-2 pr-12">
            <CalendarIcon className="h-5 w-5" />
            Prayer times by date
          </SheetTitle>
          <SheetDescription>
            Select a date to view prayer times for that day
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
          {/* Calendar */}
          <div className="flex justify-center">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleDateSelect}
              className="rounded-grouped border border-border-subtle bg-surface-primary"
              disabled={(date) => {
                // Disable dates more than 1 year in the future
                const oneYearFromNow = new Date()
                oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1)
                return date > oneYearFromNow
              }}
            />
          </div>

          {/* Date Information */}
          {dateTimes.gregorianDate && (
            <div className="space-y-1 rounded-grouped bg-surface-grouped p-3" role="status">
              <p className="text-sm font-medium">{dateTimes.gregorianDate}</p>
              {dateTimes.hijriDate && (
                <p className="type-caption text-muted-foreground">{dateTimes.hijriDate}</p>
              )}
            </div>
          )}

          {/* Loading State */}
          {dateTimes.loading && (
            <div className="flex items-center justify-center py-8" role="status">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-hidden="true" />
              <span className="sr-only">Loading prayer times</span>
            </div>
          )}

          {/* Error State */}
          {dateTimes.error && (
            <div role="alert" className="rounded-grouped border border-destructive/30 bg-destructive-muted p-3">
              <p className="text-sm text-destructive">{dateTimes.error}</p>
            </div>
          )}

          {/* Prayer Times Display */}
          {dateTimes.times && !dateTimes.loading && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Prayer Times</p>
              {dateTimes.local && (
                <p className="type-caption text-text-secondary">Calculated on this device.</p>
              )}
              <div className="space-y-1 overflow-hidden rounded-grouped border border-border-subtle">
                {prayerNames.map((prayer) => (
                  <div
                    key={prayer}
                    className="flex items-center justify-between px-3 py-2 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{prayer}</span>
                      {prayer === 'Sunrise' && (
                        <span className="type-caption text-muted-foreground">(Not a prayer)</span>
                      )}
                    </div>
                    <span className="text-sm font-semibold">
                      {dateTimes.times && formatTime(dateTimes.times[prayer])}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Return to Today Button */}
          <Button onClick={handleToday} variant="outline" className="w-full">
            <CalendarIcon className="h-4 w-4 mr-2" />
            Back to Today
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
