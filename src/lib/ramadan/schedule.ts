import { calculatePrayerTimesLocal } from '@/lib/prayerTimes'
import type { CalculationMethodId, MadhabId } from '@/types/ramadan.types'
import { addDays, weekdayOf, zonedInstant, type RamadanMonth, type Ymd } from './dates'

export interface ScheduleSettings {
  lat: number
  lng: number
  method: CalculationMethodId
  madhab: MadhabId
  tz: string
}

export interface ScheduleDay {
  day: number
  ymd: Ymd
  /** 0 = Sunday */
  weekday: number
  /** Suhoor ends at Fajr, wall-clock `HH:MM` 24h in the zone. */
  fajr: string
  /** Iftar at Maghrib. */
  maghrib: string
  fajrAt: Date
  maghribAt: Date
  fastMinutes: number
}

export type RamadanEventKind = 'suhoor' | 'iftar'

export interface RamadanEvent {
  kind: RamadanEventKind
  at: Date
  day: number
  ymd: Ymd
}

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/

/**
 * The one source of Ramadan Fajr and Maghrib times. Computed on the device with the user's
 * method and madhab, so it works offline. Throws when a day cannot be calculated (for
 * example at extreme latitudes), so nobody sees a guessed time.
 */
export function buildSchedule(month: Pick<RamadanMonth, 'startYmd' | 'length'>, s: ScheduleSettings): ScheduleDay[] {
  return Array.from({ length: month.length }, (_, i) => {
    const ymd = addDays(month.startYmd, i)
    const [y, m, d] = ymd.split('-').map(Number)
    // Noon avoids any local midnight edge; praytime reads the local y/m/d of this Date.
    const t = calculatePrayerTimesLocal(s.lat, s.lng, s.method, s.madhab, s.tz, new Date(y, m - 1, d, 12))
    if (!HHMM.test(t.Fajr) || !HHMM.test(t.Maghrib)) throw new Error(`No Fajr or Maghrib for ${ymd}`)
    const fajrAt = zonedInstant(ymd, t.Fajr, s.tz)
    const maghribAt = zonedInstant(ymd, t.Maghrib, s.tz)
    return {
      day: i + 1, ymd, weekday: weekdayOf(ymd), fajr: t.Fajr, maghrib: t.Maghrib, fajrAt, maghribAt,
      fastMinutes: Math.round((maghribAt.getTime() - fajrAt.getTime()) / 60_000),
    }
  })
}

/**
 * Next suhoor cutoff or iftar after `now`. After Fajr this is that day's Iftar; after Maghrib it
 * is tomorrow's own Fajr. Before day 1 it is day 1 suhoor. After the last Iftar it is null.
 */
export function nextEvent(schedule: readonly ScheduleDay[], now: Date): RamadanEvent | null {
  for (const d of schedule) {
    if (d.fajrAt > now) return { kind: 'suhoor', at: d.fajrAt, day: d.day, ymd: d.ymd }
    if (d.maghribAt > now) return { kind: 'iftar', at: d.maghribAt, day: d.day, ymd: d.ymd }
  }
  return null
}

/** `HH:MM` -> "5:12 AM" or "05:12". */
export function formatClock(hhmm: string, hour12 = true): string {
  if (!hour12) return hhmm
  const [h, m] = hhmm.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

export function formatDuration(minutes: number): string {
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`
}

/** "HH:MM:SS" for a positive millisecond span. */
export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':')
}
/** One calm format for the time before Ramadan: days and hours far out, seconds only in the last hour. */
export function formatStartsIn(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  const d = Math.floor(s / 86_400), h = Math.floor((s % 86_400) / 3600), m = Math.floor((s % 3600) / 60)
  if (d >= 1) return `${d} ${d === 1 ? 'day' : 'days'} ${h} h`
  if (h >= 1) return `${h} h ${m} min`
  return `${m} min ${s % 60} s`
}
