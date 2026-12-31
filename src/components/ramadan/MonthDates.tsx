'use client'
import { useState } from 'react'
import { CalendarCheck, Check, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { RamadanState } from '@/hooks/useRamadan'
import { addDays, estimateRamadan, isYmd } from '@/lib/ramadan/dates'
import { formatYmd } from '@/lib/ramadan/format'

/** Confirm the local start date and month length. Moon sighting can differ from the calendar by a day. */
export function MonthDates({ ramadan }: { ramadan: RamadanState }) {
  const { month } = ramadan
  const [start, setStart] = useState(month?.startYmd ?? '')
  const [length, setLength] = useState<29 | 30>(month?.length ?? 30)
  if (!month) return null
  const base = estimateRamadan(ramadan.today, ramadan.hijriOffset)
  const changed = start !== month.startYmd || length !== month.length
  const valid = isYmd(start) && !!base && Math.abs(Math.round((Date.parse(start) - Date.parse(base.startYmd)) / 86_400_000)) <= 3

  return (
    <details className="surface-grouped group p-4" onToggle={(e) => { if ((e.currentTarget as HTMLDetailsElement).open) { setStart(month.startYmd); setLength(month.length) } }}>
      <summary className="type-body-secondary flex min-h-touch cursor-pointer list-none items-center gap-2 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal">
        <CalendarCheck className="size-4 shrink-0 text-text-secondary" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          Starts <strong>{formatYmd(month.startYmd, { weekday: 'short', month: 'short', day: 'numeric' })}</strong> · {month.length} days ·{' '}
          <span className="text-text-secondary">{month.estimated ? 'Estimated' : <><Check className="mr-0.5 inline size-3.5" aria-hidden="true" />Confirmed by you</>}</span>
        </span>
        <span className="type-caption flex items-center gap-1 text-teal">Change <ChevronDown className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" /></span>
      </summary>
      <div className="mt-3 space-y-3">
        <p className="type-caption text-text-secondary">
          The estimate follows the Umm al-Qura calendar{ramadan.hijriOffset ? ` with your ${ramadan.hijriOffset > 0 ? '+' : ''}${ramadan.hijriOffset} day adjustment` : ''}. Your local community may start on a different day. Set the date they follow. Timetable and posters use it.
        </p>
        <div>
          <label htmlFor="ramadan-start" className="type-label mb-1 block">First day of Ramadan</label>
          <Input id="ramadan-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} aria-invalid={!valid} aria-describedby="ramadan-start-help" />
          <p id="ramadan-start-help" className="type-caption mt-1 text-text-secondary">{valid ? `Ends ${formatYmd(addDays(start, length - 1), { month: 'short', day: 'numeric' })}.` : 'Pick a date within 3 days of the estimate.'}</p>
        </div>
        <fieldset>
          <legend className="type-label mb-1">Month length</legend>
          <div className="flex gap-2">
            {([29, 30] as const).map((n) => (
              <label key={n} className="type-nav group/len flex min-h-touch flex-1 cursor-pointer items-center justify-center gap-2 rounded-control border-2 border-border-strong bg-surface-primary has-[:checked]:border-teal has-[:checked]:bg-teal-muted has-[:checked]:font-semibold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-teal">
                <input type="radio" name="ramadan-length" className="sr-only" checked={length === n} onChange={() => setLength(n)} />
                <Check className="hidden size-4 text-teal group-has-[:checked]/len:block" aria-hidden="true" />
                {n} days
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex gap-2">
          <Button type="button" disabled={!valid || !changed} onClick={() => ramadan.confirmStart({ startYmd: start, length })}>Save dates</Button>
          {!month.estimated && <Button type="button" variant="outline" onClick={ramadan.resetStart}>Use estimate</Button>}
        </div>
      </div>
    </details>
  )
}
