'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { deleteDiaryEntry, loadDiary, saveDiaryEntry, type DiaryData, type DiaryTarget } from '@/lib/ramadan/diary'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

const keyOf = (t: DiaryTarget) => String(t)
const targetOf = (k: string): DiaryTarget => (k === 'month' ? 'month' : Number(k))
const EMPTY: DiaryData = { days: {}, month: null }

/**
 * Private diary for one user and Hijri year. Edits live in `drafts` until the browser confirms
 * the write, so switching day or mode, leaving the page, or a full disk never drops text.
 */
export function useDiary(scope: string | null, year: number | null) {
  const key = year === null ? null : `${scope ?? 'guest'}|${year}`
  const [data, setData] = useState<DiaryData>(EMPTY)
  const [dataKey, setDataKey] = useState<string | null>(null)
  // Load when the user or year changes (adjusting state during render, not in an effect).
  if (key !== dataKey) {
    setDataKey(key)
    setData(year === null ? EMPTY : loadDiary(scope, year))
  }
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<SaveStatus>('idle')
  const pending = useRef<Record<string, string>>({})
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const flush = useCallback(() => {
    clearTimeout(timer.current)
    if (year === null) return true
    const keys = Object.keys(pending.current)
    if (keys.length === 0) return true
    let ok = true
    for (const k of keys) {
      if (saveDiaryEntry(scope, year, targetOf(k), pending.current[k])) delete pending.current[k]
      else ok = false
    }
    setDrafts({ ...pending.current })
    setData(loadDiary(scope, year))
    setStatus(ok ? 'saved' : 'error')
    return ok
  }, [scope, year])

  // Load when the user or year is known. Save anything unsaved when they change or the page closes.
  useEffect(() => {
    if (year === null) return
    const onHide = () => { flush() }
    window.addEventListener('pagehide', onHide)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('pagehide', onHide)
      document.removeEventListener('visibilitychange', onHide)
      flush()
    }
  }, [scope, year, flush])

  // Warn before leaving with text the browser did not keep.
  useEffect(() => {
    if (status !== 'error') return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [status])

  const edit = (target: DiaryTarget, text: string) => {
    pending.current[keyOf(target)] = text
    setDrafts({ ...pending.current })
    setStatus('saving')
    clearTimeout(timer.current)
    timer.current = setTimeout(flush, 800)
  }

  const remove = (target: DiaryTarget) => {
    if (year === null) return false
    delete pending.current[keyOf(target)]
    setDrafts({ ...pending.current })
    const ok = deleteDiaryEntry(scope, year, target)
    setData(loadDiary(scope, year))
    setStatus(ok ? 'idle' : 'error')
    return ok
  }

  const textOf = (target: DiaryTarget) =>
    drafts[keyOf(target)] ?? (target === 'month' ? data.month?.text : data.days[target]?.text) ?? ''

  const hasNote = (day: number) => textOf(day).trim() !== ''

  return { data, status, textOf, hasNote, edit, remove, flush }
}
