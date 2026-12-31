import { ymdToUtc, type Ymd } from './dates'

/** Format a civil date. The date is read in UTC, so the viewer's zone never moves it a day. */
export function formatYmd(ymd: Ymd, opts: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-US', { ...opts, timeZone: 'UTC' }).format(new Date(ymdToUtc(ymd)))
}

const COORDS = /^\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*$/

/**
 * City and region for display and posters. The app falls back to "lat, lng" when no place name
 * is known. That text must never reach a poster, so it becomes a generic label.
 */
export function placeLabel(city: string | null | undefined): { city: string; region: string } {
  const text = (city ?? '').trim()
  if (!text || COORDS.test(text)) return { city: 'Your location', region: '' }
  const [first, ...rest] = text.split(',').map((p) => p.trim()).filter(Boolean)
  return { city: first, region: rest.join(', ') }
}
