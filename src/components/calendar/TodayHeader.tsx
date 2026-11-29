import type { CalendarDate } from '@/types/calendar.types'
interface TodayHeaderProps {
  date: CalendarDate | null
  error?: string | null
}
export function TodayHeader({ date, error }: TodayHeaderProps) {
  const day = date
    ? new Date(date.gregorian.year, date.gregorian.month - 1, date.gregorian.day)
    : new Date()
  const gregorianDate = day.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
  return (
    <section className="flex flex-wrap items-baseline gap-x-4 gap-y-1" aria-label="Today">
      <h2 className="text-2xl font-semibold leading-tight tracking-[-0.02em] text-text-primary sm:text-3xl">
        {gregorianDate}
      </h2>
      {date ? (
        <p className="text-lg font-semibold leading-snug text-teal">
          {date.hijri.day} {date.hijri.monthName} {date.hijri.year}
        </p>
      ) : (
        <p className="type-body-secondary text-text-secondary" role="status">
          {error ? 'Today’s Hijri date is unavailable' : 'Loading today’s Hijri date…'}
        </p>
      )}
    </section>
  )
}
