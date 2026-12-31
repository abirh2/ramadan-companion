'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { getUserLocation, saveLocationToStorage } from '@/lib/location'
import { extractCountryFromCity, getDefaultCalculationMethodByCountry } from '@/lib/calculationMethod'
import {
  addDays, confirmRamadan, estimateRamadan, phaseOf, ymdInZone, zonedInstant,
  type RamadanMonth, type RamadanPhase, type Ymd,
} from '@/lib/ramadan/dates'
import { buildSchedule, type ScheduleDay, type ScheduleSettings } from '@/lib/ramadan/schedule'
import { clearConfirmedStart, loadConfirmedStart, saveConfirmedStart, type ConfirmedStart } from '@/lib/ramadan/storage'
import type { CalculationMethodId, LocationData, MadhabId } from '@/types/ramadan.types'

export interface RamadanState {
  status: 'loading' | 'needs-location' | 'unavailable' | 'ready'
  today: Ymd
  tz: string
  month: RamadanMonth | null
  phase: RamadanPhase | null
  schedule: ScheduleDay[]
  settings: ScheduleSettings | null
  location: LocationData | null
  /** Whole-day Hijri correction the user set, as applied to the month. */
  hijriOffset: number
  confirmStart: (c: ConfirmedStart) => void
  resetStart: () => void
  setLocation: (lat: number, lng: number, city: string, type: LocationData['type']) => Promise<void>
}

const clampOffset = (n: number) => (Number.isFinite(n) ? Math.max(-3, Math.min(3, Math.trunc(n))) : 0)

/** Same priority chain as usePrayerTimes: profile, then this device, then a default for the country. */
function readPrefs(profile: ReturnType<typeof useAuth>['profile'], location: LocationData | null) {
  const method = (profile?.calculation_method ||
    localStorage.getItem('calculation_method') ||
    getDefaultCalculationMethodByCountry(extractCountryFromCity(location?.city ?? null))) as CalculationMethodId
  const madhab = (profile?.madhab ? (profile.madhab === 'hanafi' ? '1' : '0') : localStorage.getItem('madhab') || '0') as MadhabId
  const offset = clampOffset(profile?.hijri_offset_days ?? Number.parseInt(localStorage.getItem('hijri_offset_days') ?? '0', 10))
  return { method, madhab, offset }
}

/**
 * The one source for Ramadan: month, Fajr/Maghrib schedule and events. The Ramadan page, the Home
 * card and the posters all read from here, so they cannot disagree.
 */
export function useRamadan(): RamadanState {
  const { profile } = useAuth()
  const tz = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', [])
  const [env, setEnv] = useState<{ today: Ymd; location: LocationData | null } | null>(null)
  const [version, setVersion] = useState(0) // bumps when the confirmed start or location changes

  // Re-read "today" at local midnight and when the app returns to the foreground.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const read = () => {
      clearTimeout(timer)
      const now = new Date()
      const today = ymdInZone(now, tz)
      const location = getUserLocation(profile)
      const same = (prev: typeof env) => prev?.today === today && prev.location?.lat === location?.lat && prev.location?.lng === location?.lng && prev.location?.city === location?.city
      setEnv((prev) => (same(prev) ? prev : { today, location }))
      const tomorrow = zonedInstant(addDays(today, 1), '00:00', tz)
      timer = setTimeout(read, Math.max(1000, tomorrow.getTime() - now.getTime() + 500))
    }
    read()
    const onVisible = () => document.visibilityState === 'visible' && read()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('deen:native-foreground', read)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('deen:native-foreground', read)
    }
  }, [tz, profile, version])

  const setLocation = useCallback(async (lat: number, lng: number, city: string, type: LocationData['type']) => {
    await saveLocationToStorage(lat, lng, city, type)
    setVersion((v) => v + 1)
  }, [])

  return useMemo<RamadanState>(() => {
    const none = { month: null, phase: null, schedule: [] as ScheduleDay[], settings: null }
    const common = { tz, setLocation, confirmStart: () => undefined, resetStart: () => undefined }
    if (!env) return { ...common, ...none, status: 'loading', today: '1970-01-01', location: null, hijriOffset: 0 }
    const { method, madhab, offset } = readPrefs(profile, env.location)
    const estimate = estimateRamadan(env.today, offset)
    const withEnv = { ...common, today: env.today, location: env.location, hijriOffset: offset }
    if (!estimate) return { ...withEnv, ...none, status: 'unavailable' }
    const month = confirmRamadan(estimate, loadConfirmedStart(estimate.hijriYear))
    const result = {
      ...withEnv, month, phase: phaseOf(env.today, month),
      confirmStart: (c: ConfirmedStart) => { saveConfirmedStart(estimate.hijriYear, c); setVersion((v) => v + 1) },
      resetStart: () => { clearConfirmedStart(estimate.hijriYear); setVersion((v) => v + 1) },
    }
    if (!env.location) return { ...result, status: 'needs-location', schedule: [], settings: null }
    const settings: ScheduleSettings = { lat: env.location.lat, lng: env.location.lng, method, madhab, tz }
    try {
      return { ...result, status: 'ready', schedule: buildSchedule(month, settings), settings }
    } catch {
      return { ...result, status: 'unavailable', schedule: [], settings }
    }
    // `version` makes the memo re-read the stored start date after it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [env, profile, tz, setLocation, version])
}
