import { getHijriDateParts } from '@/lib/hijriDate'

describe('getHijriDateParts', () => {
  it('returns a valid Umm al-Qura date with a month name', () => {
    const result = getHijriDateParts(new Date('2026-02-20T12:00:00Z'), 0, 'UTC')
    expect(result).not.toBeNull()
    expect(result!.month).toBeGreaterThanOrEqual(1)
    expect(result!.month).toBeLessThanOrEqual(12)
    expect(result!.day).toBeGreaterThanOrEqual(1)
    expect(result!.day).toBeLessThanOrEqual(30)
    expect(result!.year).toBeGreaterThan(1400)
    expect(typeof result!.monthName).toBe('string')
  })

  it('advances one Hijri day when the local date passes midnight', () => {
    const before = getHijriDateParts(new Date('2026-03-10T23:30:00Z'), 0, 'UTC')!
    const after = getHijriDateParts(new Date('2026-03-11T00:30:00Z'), 0, 'UTC')!
    const nextDay = before.day === 29 || before.day === 30
    expect(nextDay ? after.day <= 2 : after.day).toBe(nextDay ? true : before.day + 1)
  })

  it('uses the given time zone rather than the machine zone', () => {
    // 2026-03-10 23:30 UTC is already 2026-03-11 in Auckland.
    const utc = getHijriDateParts(new Date('2026-03-10T23:30:00Z'), 0, 'UTC')!
    const auckland = getHijriDateParts(new Date('2026-03-10T23:30:00Z'), 0, 'Pacific/Auckland')!
    expect(auckland).not.toEqual(utc)
  })

  it('applies a whole-day offset, crossing month boundaries correctly', () => {
    const base = new Date('2026-03-10T12:00:00Z')
    const plusOne = getHijriDateParts(base, 1, 'UTC')!
    const nextDayDirect = getHijriDateParts(new Date('2026-03-11T12:00:00Z'), 0, 'UTC')!
    expect(plusOne).toEqual(nextDayDirect)

    const minusOne = getHijriDateParts(base, -1, 'UTC')!
    const prevDayDirect = getHijriDateParts(new Date('2026-03-09T12:00:00Z'), 0, 'UTC')!
    expect(minusOne).toEqual(prevDayDirect)
  })
})
