'use client'
import { useRef } from 'react'
import { ChevronLeft, ChevronRight, PenLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatYmd } from '@/lib/ramadan/format'
import { formatClock, formatDuration, type ScheduleDay } from '@/lib/ramadan/schedule'
import { cn } from '@/lib/utils'

interface Props {
  schedule: ScheduleDay[]
  selectedDay: number
  todayDay: number | null
  /** First day of the 10-day group shown (1, 11 or 21). */
  blockStart: number
  fullMonth: boolean
  hour12: boolean
  hasNote: (day: number) => boolean
  onSelect: (day: number) => void
  onBlockStart: (start: number) => void
  onToggleMonth: () => void
}

export function Timetable({ schedule, selectedDay, todayDay, blockStart, fullMonth, hour12, hasNote, onSelect, onBlockStart, onToggleMonth }: Props) {
  const list = useRef<HTMLUListElement>(null)
  const start = blockStart
  const end = Math.min(start + 9, schedule.length)
  const rows = fullMonth ? schedule : schedule.slice(start - 1, end)

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const buttons = Array.from(list.current?.querySelectorAll('button') ?? [])
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (i < 0) return
    e.preventDefault()
    buttons[Math.min(buttons.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus()
  }

  return (
    <section aria-labelledby="timetable-title" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="timetable-title" className="type-section-title">Timetable</h2>
        <Button type="button" variant="outline" size="sm" onClick={onToggleMonth} aria-pressed={fullMonth}>
          {fullMonth ? 'Show 10 days' : `Full month (${schedule.length} days)`}
        </Button>
      </div>

      {!fullMonth && (
        <div className="flex items-center justify-between gap-2">
          <Button type="button" variant="ghost" size="icon" aria-label="Previous 10 days" disabled={start <= 1} onClick={() => onBlockStart(start - 10)}>
            <ChevronLeft aria-hidden="true" />
          </Button>
          <p className="type-caption text-text-secondary" aria-live="polite">Days {start} to {end}</p>
          <Button type="button" variant="ghost" size="icon" aria-label="Next 10 days" disabled={end >= schedule.length} onClick={() => onBlockStart(start + 10)}>
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}

      <div className="surface-grouped overflow-hidden">
        <div className="type-eyebrow grid grid-cols-[1.5rem_minmax(0,1fr)_4rem_4rem] items-end gap-x-1.5 border-b border-border-subtle px-3 py-2 text-text-secondary sm:grid-cols-[2.5rem_minmax(0,1fr)_6rem_6rem] sm:gap-x-2 sm:px-4" aria-hidden="true">
          <span>Day</span>
          <span>Date</span>
          <span className="text-right leading-tight">Suhoor ends<span className="block normal-case tracking-normal">(Fajr)</span></span>
          <span className="text-right leading-tight">Iftar<span className="block normal-case tracking-normal">(Maghrib)</span></span>
        </div>
        <ul ref={list} onKeyDown={onKeyDown} aria-label="Ramadan timetable. Select a day to see its times, reading and note.">
          {rows.map((d) => {
            const selected = d.day === selectedDay
            const isToday = d.day === todayDay
            const note = hasNote(d.day)
            const label = `Day ${d.day}, ${formatYmd(d.ymd, { weekday: 'long', month: 'long', day: 'numeric' })}${isToday ? ', today' : ''}. Suhoor ends at ${formatClock(d.fajr, hour12)}. Iftar at ${formatClock(d.maghrib, hour12)}. Fast of ${formatDuration(d.fastMinutes)}.${note ? ' Has a note.' : ''}`
            return (
              <li key={d.day} className="border-b border-border-subtle last:border-b-0 even:bg-surface-primary/60">
                <button
                  type="button"
                  aria-pressed={selected}
                  aria-current={isToday ? 'date' : undefined}
                  aria-label={label}
                  onClick={() => onSelect(d.day)}
                  className={cn(
                    'grid min-h-14 w-full grid-cols-[1.5rem_minmax(0,1fr)_4rem_4rem] items-center gap-x-1.5 px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal sm:grid-cols-[2.5rem_minmax(0,1fr)_6rem_6rem] sm:gap-x-2 sm:px-4',
                    selected ? 'bg-teal-muted shadow-[inset_3px_0_0_var(--teal)]' : 'hover:bg-surface-elevated',
                  )}
                >
                  <span aria-hidden="true" className="type-body font-semibold tabular-nums">{d.day}</span>
                  <span aria-hidden="true" className="min-w-0">
                    <span className="type-nav block whitespace-nowrap">{formatYmd(d.ymd, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                    {/* Own line, so the badge and note icon never run into the suhoor time on narrow phones. */}
                    {(isToday || note) && (
                      <span className="flex items-center gap-1.5">
                        {isToday && <span className="type-eyebrow rounded-full bg-primary px-1.5 py-px text-primary-foreground">Today</span>}
                        {note && <PenLine className="size-3.5 shrink-0 text-gold" />}
                      </span>
                    )}
                    <span className="type-caption block whitespace-nowrap text-text-secondary">{formatDuration(d.fastMinutes)} fast</span>
                  </span>
                  <span aria-hidden="true" className="type-body-secondary text-right font-semibold tabular-nums whitespace-nowrap">{formatClock(d.fajr, hour12)}</span>
                  <span aria-hidden="true" className="type-body-secondary text-right font-semibold tabular-nums whitespace-nowrap">{formatClock(d.maghrib, hour12)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
