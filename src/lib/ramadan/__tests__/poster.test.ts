import type { RamadanState } from '@/hooks/useRamadan'
import { buildSchedule } from '../schedule'
import { buildPosterModel, posterSize, renderPosterSvg, type PosterStyle } from '../poster'

const settings = { lat: 40.7128, lng: -74.006, method: '2' as const, madhab: '0' as const, tz: 'America/New_York' }
function state(length: 29 | 30, city = 'New York, New York, United States', offset = 0): RamadanState {
  const month = { hijriYear: 1447, startYmd: '2026-02-18', length, endYmd: length === 30 ? '2026-03-19' : '2026-03-18', estimated: true }
  return {
    status: 'ready', today: '2026-02-20', tz: settings.tz, month, phase: 'during', schedule: buildSchedule(month, settings), settings,
    location: { lat: settings.lat, lng: settings.lng, city, type: 'selected' }, hijriOffset: offset,
    confirmStart: () => undefined, resetStart: () => undefined, setLocation: async () => undefined,
  }
}

describe.each(['arch', 'dusk', 'tile'] as PosterStyle[])('%s poster', (style) => {
  it.each([29, 30] as const)('lists every day of a %i day month, with the page\u2019s times', (n) => {
    const r = state(n)
    const m = buildPosterModel(r, 'month', 1)!
    const svg = renderPosterSvg(m, style, posterSize('month', 'letter'))
    expect(m.days).toHaveLength(n)
    expect(svg).toContain('5:30<tspan')
    expect(svg).toContain('5:35<tspan')
    expect(svg).toContain('Suhoor ends')
    expect(svg).toContain('(Maghrib)')
    expect(svg).toContain('Eastern Time')
    expect(svg).toContain('ISNA calculation')
    expect(svg).toContain('moon sighting')
    expect(svg).toContain('Dates are estimated')
    expect(svg).not.toMatch(/fast of|40\.7128|-74\.006/i)
  })
})

describe('poster content rules', () => {
  it('shortens long place names so they fit the title block', () => {
    expect(buildPosterModel(state(30, 'Llanfairpwllgwyngyll, Isle of Anglesey, United Kingdom'), 'month', 1)!.place).toBe('Llanfairpwllgwyngyll')
    const long = buildPosterModel(state(30, 'A'.repeat(60)), 'month', 1)!.place
    expect(long).toHaveLength(44)
    expect(long.endsWith('…')).toBe(true)
    expect(buildPosterModel(state(30), 'month', 1)!.place).toBe('New York, New York, United States')
  })
  it('replaces a raw coordinate place name', () => {
    const m = buildPosterModel(state(30, '40.7128, -74.0060'), 'month', 1)!
    expect(m.place).toBe('Your location')
    expect(renderPosterSvg(m, 'arch', posterSize('month', 'a4'))).not.toContain('40.7128')
  })
  it('notes Hijri adjustment and 24 hour clocks', () => {
    const m = buildPosterModel(state(30, undefined, 1), 'month', 1)!
    const svg = renderPosterSvg(m, 'tile', posterSize('month', 'letter'), false)
    expect(svg).toContain('Hijri date adjusted +1 day')
    expect(svg).toContain('>05:30<')
  })
  it('short poster shows the 10-day group from the chosen start, clamped at the end', () => {
    expect(buildPosterModel(state(30), 'week', 11)!.days.map((d) => d.day)).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20])
    expect(buildPosterModel(state(29), 'week', 21)!.days.map((d) => d.day)).toEqual([21, 22, 23, 24, 25, 26, 27, 28, 29])
  })
  it('uses true paper proportions', () => {
    expect(posterSize('month', 'letter')).toEqual({ w: 850, h: 1100 })
    expect(posterSize('month', 'a4')).toEqual({ w: 794, h: 1123 })
  })
  it('has nothing to build without a schedule', () => {
    expect(buildPosterModel({ ...state(30), schedule: [] }, 'month', 1)).toBeNull()
  })
})
