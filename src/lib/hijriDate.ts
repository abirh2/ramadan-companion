/**
 * Device-side Hijri date (Umm al-Qura calendar), used to feed home and lock
 * screen widgets. Computed from the device clock and time zone, so it does not
 * depend on the network or the server's time zone.
 *
 * The date changes at local midnight, like the Umm al-Qura civil calendar.
 * The Islamic day technically begins at Maghrib; that is deferred.
 */

export const HIJRI_MONTH_NAMES = [
  'Muharram',
  'Safar',
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Awwal',
  'Jumada al-Thani',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qi'dah",
  'Dhu al-Hijjah',
] as const

export interface HijriDateParts {
  day: number
  month: number
  year: number
  monthName: string
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

/**
 * @param now Current moment.
 * @param offsetDays User's manual correction (moon-sighting differences), in whole days.
 * @param timeZone IANA zone. Defaults to the device zone.
 */
export function getHijriDateParts(
  now: Date,
  offsetDays = 0,
  timeZone?: string
): HijriDateParts | null {
  try {
    const shifted = new Date(now.getTime() + Math.trunc(offsetDays) * MS_PER_DAY)
    const parts = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      ...(timeZone ? { timeZone } : {}),
    }).formatToParts(shifted)

    const read = (type: string) => parseInt(parts.find((p) => p.type === type)?.value ?? '', 10)
    const day = read('day')
    const month = read('month')
    const year = read('year')
    if (![day, month, year].every(Number.isFinite) || month < 1 || month > 12) return null

    return { day, month, year, monthName: HIJRI_MONTH_NAMES[month - 1] }
  } catch {
    return null
  }
}
