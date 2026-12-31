import { buildSchedule, formatClock, formatCountdown, formatDuration, formatStartsIn, nextEvent, type ScheduleSettings } from '../schedule'

// Fixture: New York, ISNA, Ramadan 1447. US daylight saving begins on 2026-03-08, inside the month.
const NYC: ScheduleSettings = { lat: 40.7128, lng: -74.006, method: '2', madhab: '0', tz: 'America/New_York' }
const s30 = buildSchedule({ startYmd: '2026-02-18', length: 30 }, NYC)
const s29 = buildSchedule({ startYmd: '2026-02-18', length: 29 }, NYC)

describe('buildSchedule', () => {
  it('has one row per day for 29 and 30 day months', () => {
    expect(s30).toHaveLength(30)
    expect(s29).toHaveLength(29)
    expect(s30[0]).toMatchObject({ day: 1, ymd: '2026-02-18', weekday: 3, fajr: '05:30', maghrib: '17:35' })
    expect(s30[29]).toMatchObject({ day: 30, ymd: '2026-03-19' })
  })
  it('keeps instants about 24 hours apart through the DST change', () => {
    for (let i = 1; i < s30.length; i++) {
      const gap = (s30[i].fajrAt.getTime() - s30[i - 1].fajrAt.getTime()) / 3_600_000
      expect(gap).toBeGreaterThan(23.9)
      expect(gap).toBeLessThan(24.1)
    }
    // Wall clock jumps one hour on 03-08, the instant does not.
    expect(s30[18]).toMatchObject({ ymd: '2026-03-08', fajr: '06:04', maghrib: '18:56' })
    expect(s30[18].fajrAt.toISOString()).toBe('2026-03-08T10:04:00.000Z')
  })
  it('computes fasting minutes from the two instants', () => {
    expect(s30[0].fastMinutes).toBe(12 * 60 + 5)
    expect(formatDuration(s30[0].fastMinutes)).toBe('12h 05m')
  })
  it('throws instead of guessing when a day has no Fajr', () => {
    expect(() => buildSchedule({ startYmd: '2026-06-20', length: 29 }, { ...NYC, lat: 78, lng: 15, tz: 'Arctic/Longyearbyen', method: '2' })).toThrow()
  })
})

describe('nextEvent', () => {
  const at = (iso: string) => nextEvent(s30, new Date(iso))
  it('before day 1 Fajr the next event is day 1 suhoor (first night)', () => {
    expect(at('2026-02-17T23:00:00-05:00')).toMatchObject({ kind: 'suhoor', day: 1, ymd: '2026-02-18' })
  })
  it('during the day it is that day\u2019s iftar', () => {
    expect(at('2026-02-18T12:00:00-05:00')).toMatchObject({ kind: 'iftar', day: 1 })
  })
  it('after Maghrib it is tomorrow\u2019s own Fajr, not today\u2019s', () => {
    const e = at('2026-02-18T20:00:00-05:00')!
    expect(e).toMatchObject({ kind: 'suhoor', day: 2, ymd: '2026-02-19' })
    expect(e.at.toISOString()).toBe('2026-02-19T10:28:00.000Z')
  })
  it('uses the new offset when suhoor falls after the clocks change', () => {
    const e = at('2026-03-07T21:00:00-05:00')!
    expect(e).toMatchObject({ kind: 'suhoor', ymd: '2026-03-08' })
    expect(e.at.toISOString()).toBe('2026-03-08T10:04:00.000Z') // 06:04 EDT, not 05:04 EST
  })
  it('after Fajr exactly, the next event is iftar', () => {
    expect(nextEvent(s30, s30[3].fajrAt)).toMatchObject({ kind: 'iftar', day: 4 })
  })
  it('has no event after the final iftar, for both month lengths', () => {
    expect(nextEvent(s30, s30[29].maghribAt)).toBeNull()
    expect(nextEvent(s29, new Date(s29[28].maghribAt.getTime() - 1000))).toMatchObject({ kind: 'iftar', day: 29 })
    expect(nextEvent(s29, s29[28].maghribAt)).toBeNull()
  })
})

describe('formatting', () => {
  it('formats 12 and 24 hour clocks', () => {
    expect(formatClock('00:05')).toBe('12:05 AM')
    expect(formatClock('12:00')).toBe('12:00 PM')
    expect(formatClock('17:35')).toBe('5:35 PM')
    expect(formatClock('05:30', false)).toBe('05:30')
  })
  it('formats a countdown', () => {
    expect(formatCountdown(3_723_000)).toBe('01:02:03')
    expect(formatCountdown(-5)).toBe('00:00:00')
  })
})
describe('formatStartsIn', () => {
  it('shows days and hours far out, seconds only in the last hour', () => {
    expect(formatStartsIn((38 * 24 + 6) * 3600_000 + 59_000)).toBe('38 days 6 h')
    expect(formatStartsIn(25 * 3600_000)).toBe('1 day 1 h')
    expect(formatStartsIn(5 * 3600_000 + 12 * 60_000)).toBe('5 h 12 min')
    expect(formatStartsIn(12 * 60_000 + 5_000)).toBe('12 min 5 s')
    expect(formatStartsIn(-1)).toBe('0 min 0 s')
  })
})
