/**
 * @jest-environment jsdom
 */
process.env.TZ = 'America/New_York'
import { act, renderHook } from '@testing-library/react'
import { useRamadanCountdown } from '../useRamadanCountdown'
import { AuthContext } from '@/components/auth/AuthProvider'
import type { AuthContextType } from '@/types/auth.types'

const auth = { user: null, session: null, profile: null, loading: false } as unknown as AuthContextType
const wrapper = ({ children }: { children: React.ReactNode }) => <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>

// Fixture: New York, ISNA. Ramadan 1447 = 2026-02-18 for 30 days (Umm al-Qura). Fajr 05:30, Maghrib 17:35 on day 1.
// jest's fake Date breaks praytime's `date.constructor === Date` check, so only timers are faked
// and "now" comes from a small Date subclass.
const RealDate = Date
let fixedNow = 0
class FixedDate extends RealDate {
  constructor(...args: [] | [number | string | Date] | [number, number, number?, number?, number?, number?, number?]) {
    if (args.length === 0) super(fixedNow)
    else super(...(args as ConstructorParameters<typeof Date>))
  }
  static now() { return fixedNow }
}
function setNow(iso: string) { fixedNow = RealDate.parse(iso) }

function setup(iso: string, withLocation = true) {
  jest.useFakeTimers({ doNotFake: ['Date'] })
  global.Date = FixedDate as unknown as DateConstructor
  setNow(iso)
  localStorage.clear()
  localStorage.setItem('calculation_method', '2')
  if (withLocation) {
    localStorage.setItem('location_lat', '40.7128')
    localStorage.setItem('location_lng', '-74.006')
    localStorage.setItem('location_city', 'New York, United States')
  }
  return renderHook(() => useRamadanCountdown(), { wrapper })
}

afterEach(() => { global.Date = RealDate; jest.useRealTimers() })

describe('useRamadanCountdown (shared Ramadan schedule)', () => {
  it('counts down to iftar during the day', () => {
    const { result } = setup('2026-02-18T12:35:00-05:00')
    expect(result.current).toMatchObject({ isRamadan: true, phase: 'during', currentRamadanDay: 1, nextEvent: 'iftar', timeUntilEvent: '05:00:00', ramadanYear: 1447 })
  })

  it('after iftar, counts to tomorrow\u2019s own Fajr', () => {
    const { result } = setup('2026-02-18T20:00:00-05:00')
    expect(result.current).toMatchObject({ nextEvent: 'suhoor', currentRamadanDay: 1 })
    expect(result.current.timeUntilEvent).toBe('09:28:00') // 20:00 -> 05:28 next day
  })

  it('stays correct across the spring-forward night', () => {
    const { result } = setup('2026-03-07T21:00:00-05:00')
    expect(result.current.nextEvent).toBe('suhoor')
    expect(result.current.timeUntilEvent).toBe('08:04:00') // Fajr 06:04 EDT = 10:04Z, now 02:00Z
  })

  it('moves to the next day at local midnight', () => {
    const { result } = setup('2026-02-18T23:59:50-05:00')
    expect(result.current.currentRamadanDay).toBe(1)
    setNow('2026-02-19T00:00:05-05:00')
    act(() => { jest.advanceTimersByTime(15_000) })
    expect(result.current.currentRamadanDay).toBe(2)
  })

  it('shows the time until Ramadan before it starts', () => {
    const { result } = setup('2026-02-16T00:00:00-05:00')
    expect(result.current).toMatchObject({ isRamadan: false, phase: 'before', daysUntilRamadan: 2, ramadanStartDate: '2026-02-18' })
    // Same target as the page: day 1 suhoor (Fajr 05:30), not midnight.
    expect(result.current.timeUntilEvent).toBe('2 days 5 h')
  })

  it('reports an ended month after the last day', () => {
    const { result } = setup('2026-03-25T12:00:00-04:00')
    expect(result.current).toMatchObject({ isRamadan: false, phase: 'after' })
  })

  it('does not guess times without a saved location', () => {
    const { result } = setup('2026-02-18T12:35:00-05:00', false)
    expect(result.current).toMatchObject({ isRamadan: true, locationNeeded: true, nextEvent: null, timeUntilEvent: null })
  })
})
