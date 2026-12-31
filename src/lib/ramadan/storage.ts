import { GOALS, type GoalJuz, type PlanState } from './readingPlan'
import { isYmd, type Ymd } from './dates'

/** Everything Ramadan Today stores lives under this prefix, so account deletion can remove it in one pass. */
export const RAMADAN_STORAGE_PREFIX = 'deen-ramadan:'

export type Scope = string | null | undefined

export const storageKey = (kind: 'diary' | 'plan' | 'start', scope: Scope, hijriYear: number) =>
  `${RAMADAN_STORAGE_PREFIX}${kind}:${scope || 'guest'}:${hijriYear}`

function store(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null // blocked storage (private mode, policy)
  }
}

export function readRaw(key: string): string | null {
  try {
    return store()?.getItem(key) ?? null
  } catch {
    return null
  }
}

/** Parse and validate. Anything unreadable counts as "nothing saved". */
export function readJson<T>(key: string, validate: (v: unknown) => T | null): T | null {
  const raw = readRaw(key)
  if (!raw) return null
  try {
    return validate(JSON.parse(raw))
  } catch {
    return null
  }
}

/** True only when the value reads back identical, so a full or blocked store is never reported as saved. */
export function writeJson(key: string, value: unknown): boolean {
  const text = JSON.stringify(value)
  try {
    const s = store()
    if (!s) return false
    s.setItem(key, text)
    return s.getItem(key) === text
  } catch {
    return false
  }
}

export function removeKey(key: string): void {
  try {
    store()?.removeItem(key)
  } catch {
    // Nothing more to do. The caller already treats the key as gone.
  }
}

export function keysWithPrefix(prefix: string): string[] {
  const s = store()
  const out: string[] = []
  try {
    for (let i = 0; s && i < s.length; i++) {
      const k = s.key(i)
      if (k?.startsWith(prefix)) out.push(k)
    }
  } catch {
    // ignore
  }
  return out
}

/** Account deletion: remove every Ramadan Today key (diary, plan, confirmed start). */
export function clearRamadanData(): void {
  keysWithPrefix(RAMADAN_STORAGE_PREFIX).forEach(removeKey)
}

// ── Reading plan ───────────────────────────────────────────────────────────
const isPlan = (v: unknown): PlanState | null => {
  const p = v as PlanState
  const ok =
    p && GOALS.includes(p.goalJuz) && Number.isInteger(p.anchorDay) && Number.isInteger(p.baseline) &&
    Number.isInteger(p.planDays) && p.planDays >= 29 && p.planDays <= 30 && p.anchorDay >= 1 &&
    p.anchorDay <= p.planDays && p.baseline >= 0 && Array.isArray(p.done) && p.done.every(Number.isInteger)
  return ok ? { goalJuz: p.goalJuz as GoalJuz, anchorDay: p.anchorDay, baseline: p.baseline, planDays: p.planDays, done: p.done } : null
}

export const loadPlan = (scope: Scope, year: number) => readJson(storageKey('plan', scope, year), isPlan)
export const savePlan = (scope: Scope, year: number, plan: PlanState) => writeJson(storageKey('plan', scope, year), plan)

// ── Confirmed start date and month length (device setting, not personal text) ─
export interface ConfirmedStart {
  startYmd: Ymd
  length: 29 | 30
}
const isConfirmed = (v: unknown): ConfirmedStart | null => {
  const c = v as ConfirmedStart
  return c && isYmd(c.startYmd) && (c.length === 29 || c.length === 30) ? { startYmd: c.startYmd, length: c.length } : null
}
export const loadConfirmedStart = (year: number) => readJson(storageKey('start', 'device', year), isConfirmed)
export const saveConfirmedStart = (year: number, c: ConfirmedStart) => writeJson(storageKey('start', 'device', year), c)
export const clearConfirmedStart = (year: number) => removeKey(storageKey('start', 'device', year))
