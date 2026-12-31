'use client'
import { BookOpen, MapPin, Moon, PenLine, Undo2 } from 'lucide-react'
import { useNow } from '@/hooks/useNow'
import type { RamadanState } from '@/hooks/useRamadan'
import { Button } from '@/components/ui/button'
import { diffDays, ramadanDayOf } from '@/lib/ramadan/dates'
import { formatYmd, placeLabel } from '@/lib/ramadan/format'
import { formatClock, formatCountdown, formatDuration, formatStartsIn, nextEvent, type ScheduleDay } from '@/lib/ramadan/schedule'

interface Props {
  ramadan: RamadanState
  /** Ramadan day shown below (1-based). */
  day: number
  hour12: boolean
  onBackToToday: () => void
}

function TimeBlock({ label, sub, time }: { label: string; sub: string; time: string }) {
  return (
    <div className="min-w-0 flex-1 rounded-grouped bg-white/10 px-3 py-3 sm:px-4">
      <p className="type-eyebrow text-surface-feature-muted">{label}</p>
      <p className="type-caption text-surface-feature-muted">{sub}</p>
      <p className="mt-2 text-[clamp(1.375rem,6.4vw,2.5rem)] font-semibold leading-none tracking-tight whitespace-nowrap tabular-nums">{time}</p>
    </div>
  )
}

/** Ticks once a second. Only this part re-renders, so the rest of the page stays still. */
function NextEventStrip({ ramadan, hour12 }: { ramadan: RamadanState; hour12: boolean }) {
  const now = useNow(1000)
  const { schedule, month, phase } = ramadan
  if (!month || !phase) return null
  if (phase === 'after') return <p className="type-body-secondary text-surface-feature-muted">Your timetable, reading and notes are below.</p>
  const ev = nextEvent(schedule, now)
  if (!ev) return null
  const when = ev.ymd === ramadan.today ? 'today' : formatYmd(ev.ymd, { weekday: 'short', month: 'short', day: 'numeric' })
  const day = schedule[ev.day - 1]
  const clock = formatClock(ev.kind === 'suhoor' ? day.fajr : day.maghrib, hour12)
  const label = ev.kind === 'suhoor' ? 'Suhoor ends (Fajr)' : 'Iftar (Maghrib)'
  const ms = ev.at.getTime() - now.getTime()
  const startsIn = phase === 'before'
  const mins = Math.max(0, Math.floor(ms / 60_000))
  return (
    <div>
      <p className="type-eyebrow text-surface-feature-muted">{startsIn ? 'First suhoor ends in' : `Next · ${label}`}</p>
      <p className="mt-1 text-[clamp(1.75rem,9vw,2.25rem)] font-semibold leading-none tabular-nums" aria-hidden="true">{startsIn ? formatStartsIn(ms) : formatCountdown(ms)}</p>
      {/* Static sentence for screen readers. It never changes every second. */}
      <p className="sr-only">
        {label} {when} at {clock}, in about {Math.floor(mins / 60)} hours and {mins % 60} minutes.
      </p>
      <p className="type-caption mt-1 text-surface-feature-muted" aria-hidden="true">
        {clock} · {when}
      </p>
    </div>
  )
}

export function TodayHero({ ramadan, day, hour12, onBackToToday }: Props) {
  const { month, phase, schedule, location, today, tz } = ramadan
  const row: ScheduleDay | undefined = schedule[day - 1]
  const todayDay = month ? ramadanDayOf(today, month) : null
  const place = placeLabel(location?.city)
  const viewingOther = phase === 'during' && todayDay !== null && todayDay !== day
  const isToday = phase === 'during' && todayDay === day
  const daysLeft = month ? diffDays(month.startYmd, today) : 0
  // The most useful fact leads in each phase: the wait, the day, or the end.
  const title = phase === 'before' && month ? `Starts in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}`
    : phase === 'after' ? `Ramadan ${month?.hijriYear} ended`
    : row ? `Day ${row.day} of ${month?.length} · ${formatYmd(row.ymd, { weekday: 'long' })}` : 'Ramadan Today'
  const sub = phase === 'before' && month ? `${formatYmd(month.startYmd, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}${month.estimated ? ' · Estimated' : ''}`
    : phase === 'after' && row ? `Last day: ${formatYmd(row.ymd, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}`
    : row ? `${isToday ? 'Today · ' : ''}${formatYmd(row.ymd, { month: 'long', day: 'numeric', year: 'numeric' })} · Ramadan ${row.day}, ${month?.hijriYear} AH`
    : formatYmd(today, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
  const labels = phase === 'before' ? ['Day 1 suhoor', 'Day 1 iftar'] : phase === 'after' ? ['Last suhoor', 'Last iftar'] : ['Suhoor ends', 'Iftar']

  return (
    <section aria-labelledby="ramadan-hero-title" className="surface-feature home-prayer-pattern relative overflow-hidden p-5 sm:p-6">
      <div className="relative z-10 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="type-eyebrow flex items-center gap-1.5 text-surface-feature-muted">
              <Moon className="size-3.5" aria-hidden="true" />
              Ramadan {month?.hijriYear}
              {month?.estimated && phase === 'during' && <span className="rounded-full bg-white/15 px-2 py-0.5 normal-case tracking-normal text-surface-feature-foreground">Estimated</span>}
            </p>
            <h2 id="ramadan-hero-title" className="type-section-title mt-1 text-surface-feature-foreground">
              {title}
            </h2>
            <p className="type-body-secondary text-surface-feature-muted">
              {sub}
            </p>
          </div>
          {location && (
            <p className="type-caption flex max-w-[40%] shrink-0 items-center gap-1 text-right text-surface-feature-muted">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{place.city}</span>
            </p>
          )}
        </div>

        {viewingOther && (
          <div className="flex items-center justify-between gap-3 rounded-grouped bg-white/10 px-3 py-2">
            <p className="type-caption">Viewing a different day. Today is day {todayDay}.</p>
            <Button type="button" variant="secondary" size="sm" onClick={onBackToToday} className="shrink-0 bg-surface-feature-foreground text-surface-feature hover:bg-surface-feature-foreground/90">
              <Undo2 aria-hidden="true" /> Back to today
            </Button>
          </div>
        )}

        {row ? (
          <>
            <div className="flex gap-2 sm:gap-3">
              <TimeBlock label={labels[0]} sub="Fajr" time={formatClock(row.fajr, hour12)} />
              <TimeBlock label={labels[1]} sub="Maghrib" time={formatClock(row.maghrib, hour12)} />
            </div>
            <p className="type-caption text-surface-feature-muted">Fast of {formatDuration(row.fastMinutes)}</p>
            {/* The live countdown is for the real next event, so it hides while another day shows. */}
            {!viewingOther && <NextEventStrip ramadan={ramadan} hour12={hour12} />}
            <div className="flex flex-wrap gap-2 lg:hidden">
              <a href="#reading-title" className="type-nav inline-flex min-h-touch items-center gap-2 rounded-control bg-white/10 px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surface-feature-foreground"><BookOpen className="size-4" aria-hidden="true" /> Go to reading plan</a>
              <a href="#diary-title" className="type-nav inline-flex min-h-touch items-center gap-2 rounded-control bg-white/10 px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surface-feature-foreground"><PenLine className="size-4" aria-hidden="true" /> Go to diary</a>
            </div>
          </>
        ) : (
          <p className="type-body-secondary text-surface-feature-muted">
            {ramadan.status === 'needs-location' ? 'Add your location to see suhoor and iftar times.' : 'Times are not available yet.'}
          </p>
        )}
        <p className="sr-only">Time zone {tz}</p>
      </div>
    </section>
  )
}
