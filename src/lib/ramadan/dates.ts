import { getHijriDateParts } from '@/lib/hijriDate'

/** Civil date `YYYY-MM-DD`. All day math runs on UTC midnights, so DST never shifts a date. */
export type Ymd = string

const MS_DAY = 86_400_000

export function ymdToUtc(ymd: Ymd): number {
  const [y, m, d] = ymd.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export function utcToYmd(ms: number): Ymd {
  return new Date(ms).toISOString().slice(0, 10)
}

export function addDays(ymd: Ymd, n: number): Ymd {
  return utcToYmd(ymdToUtc(ymd) + n * MS_DAY)
}

export function diffDays(a: Ymd, b: Ymd): number {
  return Math.round((ymdToUtc(a) - ymdToUtc(b)) / MS_DAY)
}

/** 0 = Sunday. */
export function weekdayOf(ymd: Ymd): number {
  return new Date(ymdToUtc(ymd)).getUTCDay()
}

export function isYmd(value: unknown): value is Ymd {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && utcToYmd(ymdToUtc(value)) === value
}

/** Offset of `tz` from UTC at an instant, in ms (minute precision). */
function zoneOffsetMs(instant: number, tz: string): number {
  const p = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric',
  }).formatToParts(new Date(instant))
  const n = (t: string) => Number(p.find((x) => x.type === t)?.value)
  return Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute')) - Math.floor(instant / 60_000) * 60_000
}

/** Civil date of `now` in `tz`. */
export function ymdInZone(now: Date, tz: string): Ymd {
  return utcToYmd(now.getTime() + zoneOffsetMs(now.getTime(), tz))
}

/** Absolute instant for wall-clock `HH:MM` on a civil date in `tz`. Uses that date's own offset, so DST is correct. */
export function zonedInstant(ymd: Ymd, hhmm: string, tz: string): Date {
  const [h, m] = hhmm.split(':').map(Number)
  const wall = ymdToUtc(ymd) + (h * 60 + m) * 60_000
  const first = wall - zoneOffsetMs(wall, tz)
  return new Date(wall - zoneOffsetMs(first, tz))
}

export function hijriOn(ymd: Ymd, offsetDays = 0) {
  return getHijriDateParts(new Date(ymdToUtc(ymd) + MS_DAY / 2), offsetDays, 'UTC')
}

export interface RamadanMonth {
  hijriYear: number
  startYmd: Ymd
  length: 29 | 30
  endYmd: Ymd
  /** True until the user confirms a start and length. */
  estimated: boolean
}

export type RamadanPhase = 'before' | 'during' | 'after'

const key = (h: { year: number; month: number; day: number }) => h.year * 10_000 + h.month * 100 + h.day

/** Umm al-Qura Ramadan of the Hijri year `today` falls in, shifted by the user's Hijri offset. */
export function estimateRamadan(today: Ymd, offsetDays = 0): RamadanMonth | null {
  const here = hijriOn(today, offsetDays)
  if (!here) return null
  const target = key({ year: here.year, month: 9, day: 1 })
  let guess = addDays(today, Math.round((9 - here.month) * 29.53 - (here.day - 1)))
  for (let i = 0; i < 60; i++) {
    const h = hijriOn(guess, offsetDays)
    const prev = hijriOn(addDays(guess, -1), offsetDays)
    if (!h || !prev) return null
    if (key(h) < target) guess = addDays(guess, 1)
    else if (key(prev) >= target) guess = addDays(guess, -1)
    else break
  }
  let length = 0
  while (length < 31 && hijriOn(addDays(guess, length), offsetDays)?.month === 9) length++
  if (length !== 29 && length !== 30) return null
  return { hijriYear: here.year, startYmd: guess, length, endYmd: addDays(guess, length - 1), estimated: true }
}

/** Apply the user's confirmed start date and length. */
export function confirmRamadan(base: RamadanMonth, confirmed: { startYmd: Ymd; length: 29 | 30 } | null): RamadanMonth {
  if (!confirmed) return base
  return { ...base, ...confirmed, endYmd: addDays(confirmed.startYmd, confirmed.length - 1), estimated: false }
}

export function phaseOf(today: Ymd, month: Pick<RamadanMonth, 'startYmd' | 'endYmd'>): RamadanPhase {
  if (today < month.startYmd) return 'before'
  return today > month.endYmd ? 'after' : 'during'
}

/** Ramadan day (1-based) of a civil date, or null outside the month. */
export function ramadanDayOf(ymd: Ymd, month: Pick<RamadanMonth, 'startYmd' | 'length'>): number | null {
  const d = diffDays(ymd, month.startYmd) + 1
  return d >= 1 && d <= month.length ? d : null
}
