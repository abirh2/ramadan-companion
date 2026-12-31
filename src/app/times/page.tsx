'use client'

import { useState, useEffect } from 'react'
import { scrollBehavior } from '@/lib/platform'
import { Clock, Loader2 } from 'lucide-react'
import { usePrayerTimes } from '@/hooks/usePrayerTimes'
import { usePrayerTracking } from '@/hooks/usePrayerTracking'
import { useAuth } from '@/hooks/useAuth'
import { QiblaCompass } from '@/components/prayer-times/QiblaCompass'
import { PrayerStatistics } from '@/components/prayer-times/PrayerStatistics'
import { DateSelectorModal } from '@/components/prayer-times/DateSelectorModal'
import { PreferencesDetailModal } from '@/components/prayer-times/PreferencesDetailModal'
import { NextPrayerHero } from '@/components/prayer-times/NextPrayerHero'
import { SectionJumpBar } from '@/components/prayer-times/SectionJumpBar'
import { PrayerSchedule } from '@/components/prayer-times/PrayerSchedule'
import { NotificationEntry } from '@/components/prayer-times/NotificationEntry'
import {
  PreferencesSection,
  deriveCalculationMethodLabel,
  deriveMadhabLabel,
  deriveLocationLabel,
} from '@/components/prayer-times/PreferencesSection'
import { buildPrayerRows, formatTime } from '@/components/prayer-times/prayerRowViewModel'
import { Button } from '@/components/ui/button'
import { FeedbackButton } from '@/components/FeedbackButton'
import type { PrayerName } from '@/types/prayer-tracking.types'
import { LocationPrompt } from '@/components/prayer-times/LocationPrompt'

// Compact countdown for the hero, e.g. "1h 20m" (mirrors the Home NextPrayerCard
// presentation). Presentation-only; introduces no new business logic.
function formatCountdown(countdown: string): string {
  const hours = countdown.match(/(\d+)h/)?.[1]
  const minutes = countdown.match(/(\d+)m/)?.[1]

  if (hours) return `${hours}h ${minutes ?? '0'}m`
  if (minutes) return `${minutes}m`
  // Short on purpose: a long string wraps at 40px and makes the hero jump. The
  // timer's aria-label carries the full wording.
  return 'Under 1m'
}

export default function TimesPage() {
  const { user } = useAuth()
  const {
    prayerTimes,
    nextPrayer,
    qiblaDirection,
    location,
    calculationMethod,
    madhab,
    loading,
    error,
    calculationSource,
    locationNeeded,
    refetch,
    updateLocation,
    updateCalculationMethod,
    updateMadhab,
  } = usePrayerTimes()

  const {
    todayCompletion,
    statistics,
    timeRange,
    loading: trackingLoading,
    error: trackingError,
    accountCreatedAt,
    togglePrayer,
    setTimeRange,
  } = usePrayerTracking()

  // Modal states
  const [dateModalOpen, setDateModalOpen] = useState(false)
  const [prefsModalOpen, setPrefsModalOpen] = useState(false)

  // Clock used to derive the schedule row states. Row text only changes by the
  // minute, so tick on the minute boundary and catch up when the tab returns.
  const [now, setNow] = useState<Date>(() => new Date())
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      setNow(new Date())
      timer = setTimeout(tick, 60000 - (Date.now() % 60000) + 50)
    }
    timer = setTimeout(tick, 60000 - (Date.now() % 60000) + 50)
    const onVisible = () => {
      if (document.visibilityState === 'visible') setNow(new Date())
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])
  // Scroll to qibla section when navigating from the menu (#qibla hash)
  useEffect(() => {
    if (loading) return
    if (typeof window === 'undefined') return
    if (window.location.hash !== '#qibla') return
    // Small delay lets the layout settle after data loads
    const timer = setTimeout(() => {
      document.getElementById('qibla')?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    }, 150)
    return () => clearTimeout(timer)
  }, [loading])

  // Hijri date state
  const [hijriDate, setHijriDate] = useState<string>('')
  const [hijriUnavailable, setHijriUnavailable] = useState(false)

  // Fetch Hijri date with a 5-second timeout. On a successful response within
  // 5s we display the returned Hijri date; on any failure OR timeout (the
  // request aborts) we set hijriUnavailable so the Schedule_Header shows the
  // "unavailable" indicator while keeping the Gregorian date visible (R2.2, R2.3).
  useEffect(() => {
    const fetchHijriDate = async () => {
      try {
        const response = await fetch('/api/hijri', { signal: AbortSignal.timeout(5000) })
        if (response.ok) {
          const data = await response.json()
          const hijri = data.currentHijri
          // Format: "24 Rajab 1447"
          setHijriDate(`${hijri.day} ${hijri.monthName} ${hijri.year}`)
        } else {
          setHijriUnavailable(true)
        }
      } catch (error) {
        // Covers network failures and the 5s timeout abort (TimeoutError).
        console.error('Error fetching Hijri date:', error)
        setHijriUnavailable(true)
      }
    }

    fetchHijriDate()
  }, [])

  // Format Gregorian date
  const gregorianDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })

  // Build the six-entry schedule rows from the pure module using the current clock.
  const rows = buildPrayerRows(prayerTimes, todayCompletion, now)

  // Normalize the hook's nextPrayer (whose isTomorrow is optional) into the
  // hero's prop shape without changing any values.
  const heroNextPrayer = nextPrayer
    ? {
        name: nextPrayer.name,
        countdown: nextPrayer.countdown,
        time: nextPrayer.time,
        isTomorrow: Boolean(nextPrayer.isTomorrow),
      }
    : null

  const completedCount = todayCompletion
    ? (['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const).filter(
        (p) => todayCompletion[`${p}_completed`]
      ).length
    : 0
  const scheduleNotes = [
    heroNextPrayer?.isTomorrow
      ? `${heroNextPrayer.name} tomorrow ${formatTime(heroNextPrayer.time)}`
      : null,
    calculationSource === 'local' ? 'Calculated on this device.' : null,
    todayCompletion
      ? user
        ? 'Tap a circle to mark a prayer.'
        : 'Tap a circle to mark a prayer. Saved on this device.'
      : null,
  ].filter((n): n is string => Boolean(n))
  // Derive preference labels using the reused CALCULATION_METHODS/MADHABS logic.
  const calculationMethodLabel = deriveCalculationMethodLabel(calculationMethod)
  const madhabLabel = deriveMadhabLabel(madhab)
  const locationLabel = deriveLocationLabel(location)

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6">
        <h1 className="sr-only">Prayer</h1>
      </div>

      {loading && !prayerTimes ? (
        // Loading State (first load only; later refreshes keep the page mounted) — semantic tokens only, with an sr-only status message.
        <div className="flex items-center justify-center py-20" role="status" aria-live="polite">
          <div className="space-y-3 text-center">
            <Loader2
              className="mx-auto h-12 w-12 animate-spin text-text-tertiary"
              aria-hidden="true"
            />
            <p className="type-body text-text-secondary" aria-hidden="true">
              Loading prayer times...
            </p>
            <span className="sr-only">Loading prayer times, please wait.</span>
          </div>
        </div>
      ) : locationNeeded ? (
        <LocationPrompt
          onSelect={async (lat, lng, city, type) => {
            await updateLocation(lat, lng, city, type)
            await refetch() // restarts the countdown for the new place
          }}
        />
      ) : error ? (
        // Error State — retry plus the settings sheet, so the user is never stuck.
        <div className="flex items-center justify-center py-20" role="alert" aria-live="assertive">
          <div className="max-w-md space-y-3 text-center">
            <Clock className="mx-auto h-12 w-12 text-text-tertiary" aria-hidden="true" />
            <h2 className="type-section-title text-text-primary">Could not load prayer times.</h2>
            <p className="type-body text-text-secondary">{error}</p>
            <div className="flex flex-col items-center gap-2 pt-2">
              <Button onClick={() => void refetch()} className="min-h-touch">
                Try again
              </Button>
              <Button variant="ghost" onClick={() => setPrefsModalOpen(true)} className="min-h-touch">
                Change location or settings
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left Column - Main Content */}
          {/* contents on mobile: lets the sticky jump bar span the whole grid */}
          <section className="contents lg:col-span-2 lg:block lg:space-y-6" aria-label="Prayer times and statistics">
            {/* Next Prayer Hero */}
            <NextPrayerHero
              nextPrayer={heroNextPrayer}
              location={location}
              loading={loading && !prayerTimes}
              error={error}
              formatTime={formatTime}
              formatCountdown={formatCountdown}
            />
            <SectionJumpBar />

            {/* Prayer Schedule (with integrated ScheduleHeader) */}
            <div id="schedule" tabIndex={-1} className="focus:outline-none scroll-mt-[calc(var(--safe-area-top)+7rem)] lg:scroll-mt-6">
            <PrayerSchedule
              header={{
                gregorianDate,
                hijriDate: hijriDate || null,
                hijriUnavailable,
                onOpenDatePicker: () => setDateModalOpen(true),
                progress: todayCompletion ? `${completedCount} of 5 prayed today` : null,
              }}
              rows={rows}
              showCompletion={Boolean(todayCompletion)}
              onToggle={(name: PrayerName) => togglePrayer(name)}
              formatTime={formatTime}
              notes={scheduleNotes}
              error={trackingError ? 'Could not save that change. Try again.' : null}
            />
            </div>
            {/* Prayer Statistics */}
            <div id="stats" tabIndex={-1} className="scroll-mt-[calc(var(--safe-area-top)+7rem)] focus:outline-none lg:scroll-mt-6">
            <PrayerStatistics
              statistics={statistics}
              timeRange={timeRange}
              onTimeRangeChange={setTimeRange}
              loading={trackingLoading}
              isAuthenticated={!!user}
              accountCreatedAt={accountCreatedAt}
            />
            </div>
          </section>

          {/* Right Column - Sidebar */}
          <aside className="space-y-6" aria-label="Settings and Qibla compass">
            {/* Preferences (with notifications entry) */}
            <section id="preferences" tabIndex={-1} aria-labelledby="preferences-title" className="focus:outline-none scroll-mt-[calc(var(--safe-area-top)+7rem)] lg:scroll-mt-6">
              <h2 id="preferences-title" className="sr-only">Prayer Preferences</h2>
              <PreferencesSection
                calculationMethodLabel={calculationMethodLabel}
                madhabLabel={madhabLabel}
                locationLabel={locationLabel}
                onEditCalculationMethod={() => setPrefsModalOpen(true)}
                onEditMadhab={() => setPrefsModalOpen(true)}
                onEditLocation={() => setPrefsModalOpen(true)}
                notifications={<NotificationEntry />}
              />
            </section>

            {/* Qibla Compass */}
            <section id="qibla" tabIndex={-1} aria-label="Qibla compass" className="focus:outline-none scroll-mt-[calc(var(--safe-area-top)+7rem)] lg:scroll-mt-6">
              <QiblaCompass
                qiblaDirection={qiblaDirection}
                locationLabel={locationLabel}
                loading={loading}
                error={!qiblaDirection && location ? 'Unable to determine direction' : error}
              />
            </section>
          </aside>
        </div>
      )}

      {/* Modals */}
      <DateSelectorModal
        open={dateModalOpen}
        onOpenChange={setDateModalOpen}
        currentLocation={location}
        calculationMethod={calculationMethod}
        madhab={madhab}
      />

      <PreferencesDetailModal
        open={prefsModalOpen}
        onOpenChange={setPrefsModalOpen}
        calculationMethod={calculationMethod}
        madhab={madhab}
        location={location}
        onCalculationMethodChange={updateCalculationMethod}
        onMadhabChange={updateMadhab}
        onLocationChange={updateLocation}
      />

      {/* Feedback Button */}
      <FeedbackButton pagePath="/times" />
    </div>
  )
}
