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
    <p className="flex min-h-6 flex-wrap items-baseline gap-x-2 type-body-secondary text-text-secondary" aria-label="Today">
      <span className="font-semibold text-text-primary">{gregorianDate}</span>
      {date ? (
        <>
          <span aria-hidden="true">·</span>
          <span>{date.hijri.day} {date.hijri.monthName} {date.hijri.year}</span>
        </>
      ) : (
        <span role="status">{error ? 'Hijri date unavailable' : 'Loading Hijri date…'}</span>
      )}
    </p>
  )
}
