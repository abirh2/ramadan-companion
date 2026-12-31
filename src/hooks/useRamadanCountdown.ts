'use client'
import { useMemo } from 'react'
import { useNow } from '@/hooks/useNow'
import { useRamadan } from '@/hooks/useRamadan'
import { ramadanDayOf, zonedInstant } from '@/lib/ramadan/dates'
import { formatCountdown, formatStartsIn, nextEvent } from '@/lib/ramadan/schedule'
import type { RamadanCountdown } from '@/types/ramadan.types'

/** Home card view of the same schedule the Ramadan page and posters use. */
export function useRamadanCountdown(): RamadanCountdown {
  const r = useRamadan()
  const now = useNow(1000)
  return useMemo<RamadanCountdown>(() => {
    const base: RamadanCountdown = {
      isRamadan: false, daysUntilRamadan: null, currentRamadanDay: null, nextEvent: null, timeUntilEvent: null,
      ramadanYear: r.month?.hijriYear ?? 1448, ramadanStartDate: r.month?.startYmd ?? null, loading: false, error: null,
    }
    if (r.status === 'loading') return { ...base, loading: true }
    if (!r.month || !r.phase) return { ...base, error: 'Unable to determine Ramadan start date' }
    const phase = { phase: r.phase }
    if (r.phase === 'before') {
      // Same target as the page: first suhoor when times are known, otherwise the start of day 1.
      const at = nextEvent(r.schedule, now)?.at ?? zonedInstant(r.month.startYmd, '00:00', r.tz)
      const ms = at.getTime() - now.getTime()
      return { ...base, ...phase, daysUntilRamadan: Math.floor(Math.max(0, ms) / 86_400_000), timeUntilEvent: formatStartsIn(ms) }
    }
    if (r.phase === 'after') return { ...base, ...phase }
    const day = ramadanDayOf(r.today, r.month)
    const during = { ...base, ...phase, isRamadan: true, currentRamadanDay: day }
    if (r.status === 'needs-location') return { ...during, locationNeeded: true }
    const ev = nextEvent(r.schedule, now)
    return ev ? { ...during, nextEvent: ev.kind, timeUntilEvent: formatCountdown(ev.at.getTime() - now.getTime()) } : during
  }, [r, now])
}
