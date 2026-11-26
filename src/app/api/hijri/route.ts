import { NextRequest, NextResponse } from 'next/server'
import type { HijriApiResponse } from '@/types/ramadan.types'
import { rateLimit, PUBLIC_LIMIT } from '@/lib/rateLimit'

const ALADHAN_BASE_URL = 'https://api.aladhan.com/v1'

export async function GET(request: NextRequest) {
  const limited = rateLimit(request, PUBLIC_LIMIT)
  if (limited) return limited

  try {
    const searchParams = request.nextUrl.searchParams
    const parsedOffset = parseInt(searchParams.get('offset') || '0', 10)
    const offset = Number.isFinite(parsedOffset) ? Math.max(-3, Math.min(3, parsedOffset)) : 0

    // "Today" is the client's local date (YYYY-MM-DD). The server clock is only a fallback,
    // because the server runs in a different time zone than the user.
    const dateParam = searchParams.get('date')
    const clientDate = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? new Date(`${dateParam}T00:00:00Z`) : null
    const today = clientDate && !Number.isNaN(clientDate.getTime())
      ? clientDate
      : new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()))

    // The manual offset moves the Gregorian date before conversion, so month and
    // year rollovers come from the calendar itself.
    today.setUTCDate(today.getUTCDate() + offset)
    const year = today.getUTCFullYear()
    const month = today.getUTCMonth() + 1
    const day = today.getUTCDate()
    const dateString = `${day}-${month}-${year}`

    // Fetch current Hijri date
    const hijriResponse = await fetch(
      `${ALADHAN_BASE_URL}/gToH/${dateString}`,
      { next: { revalidate: 3600 } } // Cache for 1 hour
    )

    if (!hijriResponse.ok) {
      throw new Error('Failed to fetch Hijri date')
    }

    const hijriData = await hijriResponse.json()
    const currentHijri = {
      day: parseInt(hijriData.data.hijri.day, 10),
      month: parseInt(hijriData.data.hijri.month.number, 10),
      year: parseInt(hijriData.data.hijri.year, 10),
      monthName: hijriData.data.hijri.month.en,
    }

    // The offset is already applied to the date above.
    const adjustedHijri = currentHijri

    // Find the NEXT Ramadan (must be in the future)
    // Ramadan is Hijri month 9 - use hToGCalendar to convert Hijri to Gregorian
    const hijriYearsToCheck = [adjustedHijri.year, adjustedHijri.year + 1, adjustedHijri.year + 2]
    let ramadanStart = ''
    let ramadanEnd = ''
    let ramadanStartDate: Date | null = null
    let ramadanEndDate: Date | null = null
    let targetHijriYear = 0
    
    const todayTime = today.getTime()
    
    for (const hijriYear of hijriYearsToCheck) {
      // Fetch Ramadan (month 9) for this Hijri year
      const ramadanCalendarResponse = await fetch(
        `${ALADHAN_BASE_URL}/hToGCalendar/9/${hijriYear}`,
        { next: { revalidate: 86400 } } // Cache for 24 hours
      )

      if (!ramadanCalendarResponse.ok) {
        continue
      }

      const ramadanCalendar = await ramadanCalendarResponse.json()
      const ramadanData = ramadanCalendar.data
      
      if (!ramadanData || ramadanData.length === 0) {
        continue
      }
      
      const firstDay = ramadanData[0]?.gregorian
      const lastDay = ramadanData[ramadanData.length - 1]?.gregorian

      if (firstDay && lastDay) {
        const startDateStr = `${firstDay.year}-${String(firstDay.month.number).padStart(2, '0')}-${String(firstDay.day).padStart(2, '0')}`
        const endDateStr = `${lastDay.year}-${String(lastDay.month.number).padStart(2, '0')}-${String(lastDay.day).padStart(2, '0')}`
        const startDate = new Date(startDateStr)
        const endDate = new Date(endDateStr)
        
        // Check if this Ramadan is in the future OR currently happening
        if (endDate.getTime() >= todayTime) {
          ramadanStart = startDateStr
          ramadanEnd = endDateStr
          ramadanStartDate = startDate
          ramadanEndDate = endDate
          targetHijriYear = hijriYear
          break
        }
      }
    }
    
    if (!ramadanStartDate || !ramadanEndDate) {
      throw new Error('Could not determine next Ramadan dates')
    }

    // Calculate if we're in Ramadan and days until/current day
    const isRamadan = todayTime >= ramadanStartDate.getTime() && todayTime <= ramadanEndDate.getTime()
    
    let daysUntilRamadan: number | null = null
    let currentRamadanDay: number | undefined = undefined

    if (isRamadan) {
      // Calculate current day of Ramadan
      const daysSinceStart = Math.floor((todayTime - ramadanStartDate.getTime()) / (1000 * 60 * 60 * 24))
      currentRamadanDay = daysSinceStart + 1
    } else {
      // Calculate days until next Ramadan
      const diffTime = ramadanStartDate.getTime() - todayTime
      daysUntilRamadan = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    }

    const response: HijriApiResponse = {
      currentHijri: adjustedHijri,
      ramadanStart,
      ramadanEnd,
      daysUntilRamadan,
      isRamadan,
      currentRamadanDay,
      ramadanHijriYear: targetHijriYear, // The Hijri year of the next/current Ramadan
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Error in /api/hijri:', error)
    return NextResponse.json(
      { error: 'Failed to fetch Hijri calendar data' },
      { status: 500 }
    )
  }
}

