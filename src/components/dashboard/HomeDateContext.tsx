'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CalendarDays } from 'lucide-react'
import type { DateInfo, HijriDateInfo } from '@/types/calendar.types'

interface TodayData {
  gregorian: DateInfo
  hijri: HijriDateInfo
}

export function HomeDateContext() {
  const [todayData, setTodayData] = useState<TodayData | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchToday() {
      try {
        const today = new Date()
        const date = `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`
        const response = await fetch(`/api/calendar/convert?date=${date}&direction=gToH`, {
          signal: controller.signal,
        })
        if (!response.ok) return
        const result = await response.json()
        setTodayData(result.data)
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('Unable to load Hijri date:', error)
        }
      }
    }

    fetchToday()
    return () => controller.abort()
  }, [])

  const today = new Date()
  const gregorian = today.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
  const year = todayData?.gregorian.year ?? today.getFullYear()

  return (
    <header className="flex min-w-0 items-start justify-between gap-2 px-1">
      <div className="min-w-0">
        <h1 className="type-page-title text-text-primary">{gregorian}</h1>
        <div className="mt-1.5 flex min-h-6 min-w-0 items-baseline">
          {todayData ? (
            <p className="type-body-secondary text-text-secondary">
              {todayData.hijri.day} {todayData.hijri.monthName} {todayData.hijri.year} · {year}
            </p>
          ) : (
            <span className="h-4 w-36 animate-pulse rounded-control-sm bg-surface-grouped" aria-label="Loading Hijri date" />
          )}
        </div>
      </div>
      <Link
        href="/calendar"
        className="inline-flex size-touch shrink-0 items-center justify-center rounded-control text-teal hover:bg-teal-muted"
        aria-label="Open Islamic calendar"
      >
        <CalendarDays className="size-5" aria-hidden="true" />
      </Link>
    </header>
  )
}
