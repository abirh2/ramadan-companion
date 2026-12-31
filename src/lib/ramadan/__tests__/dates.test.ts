import { addDays, confirmRamadan, diffDays, estimateRamadan, isYmd, phaseOf, ramadanDayOf, weekdayOf, ymdInZone, zonedInstant } from '../dates'

describe('civil date math', () => {
  it('rolls over months and leap days without time zone drift', () => {
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2026-03-08', -8)).toBe('2026-02-28')
    expect(diffDays('2026-03-09', '2026-03-07')).toBe(2)
    expect(weekdayOf('2026-02-18')).toBe(3) // Wednesday
  })
  it('validates real calendar dates only', () => {
    expect(isYmd('2026-02-30')).toBe(false)
    expect(isYmd('2026-2-3')).toBe(false)
    expect(isYmd('2026-02-18')).toBe(true)
  })
})

describe('zoned instants', () => {
  it('uses the offset of the date itself across the US spring-forward', () => {
    expect(zonedInstant('2026-03-07', '06:00', 'America/New_York').toISOString()).toBe('2026-03-07T11:00:00.000Z')
    expect(zonedInstant('2026-03-08', '06:00', 'America/New_York').toISOString()).toBe('2026-03-08T10:00:00.000Z')
  })
  it('handles zones ahead of UTC and half-hour zones', () => {
    expect(zonedInstant('2026-03-01', '05:00', 'Asia/Kolkata').toISOString()).toBe('2026-02-28T23:30:00.000Z')
    expect(zonedInstant('2026-03-01', '00:30', 'Pacific/Auckland').toISOString()).toBe('2026-02-28T11:30:00.000Z')
  })
  it('names the civil date in the zone, not in UTC', () => {
    const t = new Date('2026-03-01T03:30:00Z')
    expect(ymdInZone(t, 'America/New_York')).toBe('2026-02-28')
    expect(ymdInZone(t, 'Asia/Tokyo')).toBe('2026-03-01')
  })
})

describe('Ramadan month', () => {
  it('finds 1447 (30 days) and 1448 (29 days)', () => {
    expect(estimateRamadan('2026-03-01')).toMatchObject({ hijriYear: 1447, startYmd: '2026-02-18', length: 30, endYmd: '2026-03-19', estimated: true })
    expect(estimateRamadan('2026-12-31')).toMatchObject({ hijriYear: 1448, startYmd: '2027-02-08', length: 29, endYmd: '2027-03-08' })
  })
  it('keeps the same month from its first day to the day after it ends', () => {
    for (const d of ['2026-02-18', '2026-03-19', '2026-03-20', '2026-06-10']) expect(estimateRamadan(d)?.hijriYear).toBe(1447)
  })
  it('moves the estimate with the Hijri offset', () => {
    expect(estimateRamadan('2026-03-01', 1)?.startYmd).toBe('2026-02-17')
    expect(estimateRamadan('2026-03-01', -1)?.startYmd).toBe('2026-02-19')
  })
  it('lets the user confirm a start and length', () => {
    const base = estimateRamadan('2026-03-01')!
    const m = confirmRamadan(base, { startYmd: '2026-02-19', length: 29 })
    expect(m).toMatchObject({ startYmd: '2026-02-19', length: 29, endYmd: '2026-03-19', estimated: false })
    expect(confirmRamadan(base, null)).toBe(base)
  })
  it('reports the phase and Ramadan day around the edges', () => {
    const m = { startYmd: '2026-02-18', endYmd: '2026-03-19', length: 30 as const }
    expect(phaseOf('2026-02-17', m)).toBe('before')
    expect(phaseOf('2026-02-18', m)).toBe('during')
    expect(phaseOf('2026-03-19', m)).toBe('during')
    expect(phaseOf('2026-03-20', m)).toBe('after')
    expect(ramadanDayOf('2026-02-18', m)).toBe(1)
    expect(ramadanDayOf('2026-03-19', m)).toBe(30)
    expect(ramadanDayOf('2026-03-20', m)).toBeNull()
  })
})
