import { keysWithPrefix, readJson, readRaw, storageKey, writeJson, type Scope } from './storage'

export interface DiaryEntry {
  text: string
  updatedAt: number
}

/** One note per Ramadan day and one reflection for the whole month. Private to this device, user and Hijri year. */
export interface DiaryData {
  days: Record<number, DiaryEntry>
  month: DiaryEntry | null
}

export type DiaryTarget = number | 'month'

const empty = (): DiaryData => ({ days: {}, month: null })

const entry = (v: unknown): DiaryEntry | null => {
  const e = v as DiaryEntry
  return e && typeof e.text === 'string' && e.text.trim() !== '' && Number.isFinite(e.updatedAt) ? { text: e.text, updatedAt: e.updatedAt } : null
}

const parse = (v: unknown): DiaryData | null => {
  const d = v as DiaryData
  if (!d || typeof d !== 'object') return null
  const out = empty()
  for (const [k, e] of Object.entries(d.days ?? {})) {
    const day = Number(k)
    const ok = entry(e)
    if (Number.isInteger(day) && day >= 1 && day <= 30 && ok) out.days[day] = ok
  }
  out.month = entry(d.month)
  return out
}

export const loadDiary = (scope: Scope, year: number): DiaryData => readJson(storageKey('diary', scope, year), parse) ?? empty()

/**
 * Save one entry, leaving the others as stored (another tab may have changed them). Empty text
 * removes the entry. Returns false when the browser did not keep the write.
 */
export function saveDiaryEntry(scope: Scope, year: number, target: DiaryTarget, text: string): boolean {
  const key = storageKey('diary', scope, year)
  const raw = readRaw(key)
  const current = loadDiary(scope, year)
  // The stored value exists but cannot be read: keep a copy before it is replaced.
  if (raw && !readJson(key, parse)) writeJson(`${key}:unreadable-backup`, raw)
  const next: DiaryData = { days: { ...current.days }, month: current.month }
  const value = text.trim() === '' ? null : { text, updatedAt: Date.now() }
  if (target === 'month') next.month = value
  else if (value) next.days[target] = value
  else delete next.days[target]
  return writeJson(key, next)
}

export const deleteDiaryEntry = (scope: Scope, year: number, target: DiaryTarget) => saveDiaryEntry(scope, year, target, '')

export function listEntries(data: DiaryData): { target: DiaryTarget; entry: DiaryEntry }[] {
  const days = Object.entries(data.days).map(([d, e]) => ({ target: Number(d), entry: e }))
  return [...(data.month ? [{ target: 'month' as const, entry: data.month }] : []), ...days.sort((a, b) => a.target - b.target)]
}

/** Hijri years that have saved entries for this user, newest first. */
export function yearsWithEntries(scope: Scope): number[] {
  const prefix = storageKey('diary', scope, 0).replace(/0$/, '')
  return keysWithPrefix(prefix)
    .filter((k) => /^\d+$/.test(k.slice(prefix.length)))
    .filter((k) => listEntries(readJson(k, parse) ?? empty()).length > 0)
    .map((k) => Number(k.slice(prefix.length)))
    .sort((a, b) => b - a)
}

/** Plain-text copy of the user's own entries. Only built from an explicit "Download" action. */
export function diaryToText(data: DiaryData, hijriYear: number): string {
  const lines = [`My Ramadan ${hijriYear} diary (private, from this device)`, '']
  for (const { target, entry: e } of listEntries(data)) {
    lines.push(target === 'month' ? 'Month reflection' : `Day ${target}`, e.text.trim(), '')
  }
  return lines.join('\n')
}
