'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RetryNotice } from '@/components/dashboard/RetryNotice'
import {
  ChevronLeft,
  ChevronRight,
  Moon,
  Star,
  Gift,
  Calendar,
  Users,
  Sparkles,
  Music,
} from 'lucide-react'
import { useIslamicEvents } from '@/hooks/useIslamicEvents'
import { useRamadanCountdown } from '@/hooks/useRamadanCountdown'
import type { IslamicEventWithCountdown } from '@/hooks/useIslamicEvents'

// ── Icon resolver ──────────────────────────────────────────────────────────
const ICON_MAP: Record<string, React.ReactNode> = {
  Moon: <Moon className="h-4 w-4" aria-hidden="true" />,
  Star: <Star className="h-4 w-4" aria-hidden="true" />,
  Gift: <Gift className="h-4 w-4" aria-hidden="true" />,
  Calendar: <Calendar className="h-4 w-4" aria-hidden="true" />,
  Users: <Users className="h-4 w-4" aria-hidden="true" />,
  Sparkles: <Sparkles className="h-4 w-4" aria-hidden="true" />,
  Music: <Music className="h-4 w-4" aria-hidden="true" />,
}

function EventIcon({ name }: { name: string }) {
  return <>{ICON_MAP[name] ?? <Calendar className="h-4 w-4" aria-hidden="true" />}</>
}

// ── Format helpers ─────────────────────────────────────────────────────────
function formatDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

/** Spoken form of "38 days 6 h" / "5 h 12 min", without seconds. */
function spokenStartsIn(t: string): string {
  return t.replace(/ h\b/, ' hours').replace(/ min\b/, ' minutes').replace(/ \d+ s$/, '')
}

/** Spoken form of a countdown, without seconds so it never reads as a ticking clock. */
function spokenCountdown(t: string | null): string {
  if (!t) return ''
  const n = t.match(/\d+/g)?.map(Number) ?? []
  const [d, h, m] = t.includes('d') ? n : [0, ...n]
  const part = (v: number, u: string) => `${v} ${u}${v === 1 ? '' : 's'}`
  return [d && part(d, 'day'), part(h ?? 0, 'hour'), part(m ?? 0, 'minute')].filter(Boolean).join(', ')
}
function pluralDays(n: number): string {
  return n === 1 ? '1 day' : `${n} days`
}

// ── Daily motivational card ────────────────────────────────────────────────
// One rotating quote per day, sourced from prayerQuotes
const DAILY_REMINDERS = [
  {
    text: 'Whoever fears Allah, Allah will find a way out for him and provide for him from where he does not expect.',
    source: 'Quran 65:2-3',
  },
  {
    text: 'Verily, with hardship comes ease.',
    source: 'Quran 94:6',
  },
  {
    text: 'And He is with you wherever you are.',
    source: 'Quran 57:4',
  },
  {
    text: "The best of people are those most beneficial to others.",
    source: "Al-Mu\u2019jam al-Awsat 6026",
  },
  {
    text: 'Be in this world as if you are a stranger or a traveler.',
    source: 'Sahih Bukhari 6416',
  },
  {
    text: 'Allah does not burden a soul beyond that it can bear.',
    source: 'Quran 2:286',
  },
  {
    text: 'Indeed, Allah is with the patient.',
    source: 'Quran 2:153',
  },
]

function getDailyReminder() {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 1).getTime()) / 86_400_000
  )
  return DAILY_REMINDERS[dayOfYear % DAILY_REMINDERS.length]
}

// ── Cards ──────────────────────────────────────────────────────────────────
const CARD = 'relative h-full overflow-hidden'
const TITLE = 'type-eyebrow text-surface-feature-muted'
const MUTED = 'text-surface-feature-muted'

function FeatureCard({
  icon,
  title,
  decor,
  children,
}: {
  icon: React.ReactNode
  title: string
  decor?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Card variant="feature" className={CARD}>
      <div className="absolute top-0 right-0 p-4 opacity-10" aria-hidden="true">
        {decor ?? <div className="flex h-16 w-16 items-center justify-center">{icon}</div>}
      </div>
      <CardHeader className="relative z-10 pb-3">
        <div className="flex items-center gap-2">
          {icon}
          <CardTitle className={TITLE}>{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="relative z-10 space-y-3">{children}</CardContent>
    </Card>
  )
}

function GenericEventCard({ event }: { event: IslamicEventWithCountdown }) {
  const isMultiDay = event.durationDays > 1
  const isPast = event.daysUntil < 0
  return (
    <FeatureCard
      icon={<EventIcon name={event.icon} />}
      title={event.isActive && isMultiDay ? `${event.name} — Day ${event.currentDay} of ${event.durationDays}` : event.name}
    >
      {event.isActive ? (
        <>
          <p className="type-feature-number leading-normal">{event.arabicName}</p>
          <p className={`type-body-secondary ${MUTED}`}>{event.description}</p>
          {isMultiDay && <p className={`type-caption ${MUTED}`}>Ends {formatDate(event.endDate)}</p>}
        </>
      ) : isPast ? (
        <p className={`type-body-secondary ${MUTED}`}>{event.description}</p>
      ) : (
        <>
          <div>
            <p className={`type-caption mb-1 ${MUTED}`}>Starts in</p>
            <p className="type-feature-number tabular-nums">{pluralDays(event.daysUntil)}</p>
          </div>
          <p className={`type-caption ${MUTED}`}>{formatDate(event.startDate)}</p>
        </>
      )}
    </FeatureCard>
  )
}

// Ramadan card reads the same schedule as the Ramadan page. The ticking text is hidden from
// screen readers; a static sentence without seconds replaces it.
function RamadanEventCard() {
  const countdown = useRamadanCountdown()
  const moon = <Moon className="h-4 w-4" aria-hidden="true" />
  const decor = false // DESIGN.md: no decorative crescents
  // The link's ::after covers the whole card, so the whole card opens the page.
  const open = (
    <Link href="/ramadan" className="type-nav inline-flex min-h-touch items-center gap-1 rounded-control after:absolute after:inset-0 after:z-20 after:rounded-feature focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-surface-feature-foreground">
      Open Ramadan Today <ChevronRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  )
  if (countdown.loading) {
    return (
      <FeatureCard icon={moon} title={`Ramadan ${countdown.ramadanYear}`} decor={decor}>
        <div className="space-y-3" role="status">
          <div className="h-9 w-40 animate-pulse rounded-control bg-white/10" />
          <div className="h-4 w-32 animate-pulse rounded-control bg-white/10" />
          <span className="sr-only">Loading Ramadan countdown…</span>
        </div>
      </FeatureCard>
    )
  }
  if (countdown.phase === 'after') {
    return (
      <FeatureCard icon={moon} title={`Ramadan ${countdown.ramadanYear}`} decor={decor}>
        <p className="type-feature-number">Ramadan ended</p>
        <p className={`type-body-secondary ${MUTED}`}>Your timetable, reading and notes are saved on this device.</p>
        {open}
      </FeatureCard>
    )
  }
  if (!countdown.isRamadan) {
    return (
      <FeatureCard icon={moon} title={`Ramadan ${countdown.ramadanYear}`} decor={decor}>
        <div>
          <p className={`type-caption mb-1 ${MUTED}`}>Starts in</p>
          <p className="type-feature-number tabular-nums" aria-hidden="true">{countdown.timeUntilEvent ?? '—'}</p>
          {countdown.timeUntilEvent && <p className="sr-only">Ramadan starts in {spokenStartsIn(countdown.timeUntilEvent)}</p>}
        </div>
        <p className={`type-caption ${MUTED}`}>
          {countdown.ramadanStartDate ? `Expected: ${formatDate(countdown.ramadanStartDate)} · Confirm your local start date` : 'Prepare your timetable'}
        </p>
        {open}
      </FeatureCard>
    )
  }
  const label = countdown.nextEvent === 'iftar' ? 'Until Iftar (Maghrib)' : 'Until Suhoor ends (Fajr)'
  return (
    <FeatureCard icon={moon} title={`Ramadan ${countdown.ramadanYear} · Day ${countdown.currentRamadanDay}`} decor={decor}>
      {countdown.nextEvent && countdown.timeUntilEvent ? (
        <>
          <p className="type-feature-number tabular-nums" aria-hidden="true">{countdown.timeUntilEvent}</p>
          <p className="sr-only">{spokenCountdown(countdown.timeUntilEvent)} {label.toLowerCase()}</p>
          <p className={`type-body-secondary ${MUTED}`} aria-hidden="true">{label}</p>
        </>
      ) : (
        <p className={`type-body-secondary ${MUTED}`}>
          {countdown.locationNeeded ? 'Add your location to see suhoor and iftar times.' : 'Ramadan Mubarak. The last iftar has passed.'}
        </p>
      )}
      {open}
    </FeatureCard>
  )
}
function DailyMotivationCard() {
  const reminder = getDailyReminder()
  return (
    <FeatureCard icon={<Star className="h-4 w-4" aria-hidden="true" />} title="Daily Reminder" decor={<Star className="h-16 w-16" />}>
      <p className="type-body-secondary font-medium text-surface-feature-foreground">&ldquo;{reminder.text}&rdquo;</p>
      <p className={`type-caption ${MUTED}`}>{reminder.source}</p>
    </FeatureCard>
  )
}

// ── Carousel ───────────────────────────────────────────────────────────────
// Native scroll-snap row: swipe, momentum and RTL come from the browser.
export function IslamicEventsCarousel() {
  const { events: rawEvents, loading, error, refetch } = useIslamicEvents()
  const scroller = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  if (loading) {
    return (
      <Card variant="feature" className={`${CARD} min-h-44`} aria-busy="true">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Moon className="h-4 w-4" aria-hidden="true" />
            <CardTitle className={TITLE}>Islamic Events</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3" role="status">
          <div className="h-9 w-40 animate-pulse rounded-control bg-white/10" />
          <div className="h-4 w-32 animate-pulse rounded-control bg-white/10" />
          <span className="sr-only">Loading Islamic events…</span>
        </CardContent>
      </Card>
    )
  }

  if (error) return <RetryNotice title="Unable to load events" onRetry={refetch} />

  // From 40 days before Ramadan until it ends, the Ramadan card leads. Otherwise keep calendar order.
  const pinRamadan = (e: IslamicEventWithCountdown) => !!e.flags?.isRamadan && (e.isActive || (e.daysUntil >= 0 && e.daysUntil <= 40))
  const events = [...rawEvents.filter(pinRamadan), ...rawEvents.filter((e) => !pinRamadan(e))]
  const slides = [...events.map((e) => e.id), '__motivation__']
  const total = slides.length
  const current = Math.min(index, total - 1)

  const goTo = (i: number) => {
    const el = scroller.current
    if (el) el.scrollTo({ left: ((i + total) % total) * el.clientWidth })
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') goTo(current - 1)
    else if (e.key === 'ArrowRight') goTo(current + 1)
    else return
    e.preventDefault()
  }

  return (
    <section aria-roledescription="carousel" aria-label="Islamic events">
      <div
        ref={scroller}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex snap-x snap-mandatory overflow-x-auto rounded-feature motion-safe:scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((id, i) => {
          const event = events[i]
          return (
            <div
              key={id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${total}`}
              className="w-full shrink-0 snap-center snap-always"
            >
              {!event ? <DailyMotivationCard /> : event.flags?.isRamadan ? <RamadanEventCard /> : <GenericEventCard event={event} />}
            </div>
          )
        })}
      </div>
      {total > 1 && (
        <div className="mt-3 flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() => goTo(current - 1)}
            className="flex size-touch shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {slides.map((id, i) => (
              <span
                key={id}
                className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${i === current ? 'w-4 bg-primary' : 'w-1.5 bg-muted-foreground/40'}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => goTo(current + 1)}
            className="flex size-touch shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
            aria-label="Next slide"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  )
}
