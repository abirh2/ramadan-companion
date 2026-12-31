import { JUZ_DATA, SURAHS, getSurahByNumber } from '@/lib/quranData'

/**
 * The Quran as one running ayah index (0-based, in mushaf order). A reading is a half-open
 * index range, so the portions of a plan tile the goal exactly with no gap or overlap.
 * Only numbers and names from `quranData.ts` are used. No Quran text is produced here.
 */
const SURAH_START: number[] = []
let running = 0
for (const s of SURAHS) {
  SURAH_START[s.number] = running
  running += s.numberOfAyahs
}
export const TOTAL_AYAHS = running

/** Index of the first ayah of each juz, plus the end of the Quran at [30]. */
const JUZ_START: number[] = [...JUZ_DATA.map((j) => SURAH_START[j.startSurah] + j.startAyah - 1), TOTAL_AYAHS]

export type GoalJuz = 30 | 15 | 10
export const GOALS: readonly GoalJuz[] = [30, 15, 10]

export interface PlanState {
  goalJuz: GoalJuz
  /** Ramadan day the current plan starts on. */
  anchorDay: number
  /** Ayahs before this index count as read. */
  baseline: number
  /** Month length the portions were divided for. Kept so confirming a new length never moves a finished portion. */
  planDays: number
  /** Ramadan days whose portion is marked done. */
  done: number[]
}

export interface AyahRef {
  surah: number
  ayah: number
  surahName: string
}

export interface Portion {
  start: number
  /** Exclusive. */
  end: number
  from: AyahRef
  to: AyahRef
  juzFrom: number
  juzTo: number
  ayahs: number
}

export function newPlan(goalJuz: GoalJuz, planDays: number, anchorDay = 1, baseline = 0): PlanState {
  return { goalJuz, anchorDay, baseline, planDays, done: [] }
}

export const goalEnd = (goal: GoalJuz) => JUZ_START[goal]

export function refAt(index: number): AyahRef {
  let surah = SURAHS.length
  while (SURAH_START[surah] > index) surah--
  return { surah, ayah: index - SURAH_START[surah] + 1, surahName: getSurahByNumber(surah)?.englishName ?? '' }
}

export function juzAt(index: number): number {
  let j = 29
  while (JUZ_START[j] > index) j--
  return j + 1
}

/** Position on the juz scale (0..30), so portions can follow juz boundaries. */
function unitsAt(index: number): number {
  const j = juzAt(index) - 1
  return j + (index - JUZ_START[j]) / (JUZ_START[j + 1] - JUZ_START[j])
}

function indexAtUnits(u: number): number {
  const j = Math.min(29, Math.floor(u))
  return JUZ_START[j] + Math.round((u - j) * (JUZ_START[j + 1] - JUZ_START[j]))
}

function describe(start: number, end: number): Portion {
  const last = Math.max(start, end - 1)
  return { start, end, from: refAt(start), to: refAt(last), juzFrom: juzAt(start), juzTo: juzAt(last), ayahs: end - start }
}

function bounds(plan: PlanState, day: number): [number, number] | null {
  const days = plan.planDays - plan.anchorDay + 1
  const k = day - plan.anchorDay + 1
  const goal = goalEnd(plan.goalJuz)
  if (k < 1 || k > days || plan.baseline >= goal) return null
  const u0 = unitsAt(plan.baseline)
  const u1 = plan.goalJuz
  const at = (i: number) => (i <= 0 ? plan.baseline : i >= days ? goal : indexAtUnits(u0 + ((u1 - u0) * i) / days))
  return [at(k - 1), at(k)]
}

/** The reading assigned to a Ramadan day, or null when the plan assigns nothing that day. */
export function portionFor(plan: PlanState, day: number): Portion | null {
  const b = bounds(plan, day)
  return b && b[1] > b[0] ? describe(b[0], b[1]) : null
}

const isDone = (plan: PlanState, day: number) => plan.done.includes(day)

/** Ayahs read: everything before the baseline plus every portion marked done. */
export function ayahsRead(plan: PlanState): number {
  let n = plan.baseline
  for (const d of plan.done) {
    const p = portionFor(plan, d)
    if (p) n += p.ayahs
  }
  return Math.min(n, goalEnd(plan.goalJuz))
}

export function progressFraction(plan: PlanState): number {
  return ayahsRead(plan) / goalEnd(plan.goalJuz)
}

export function isComplete(plan: PlanState): boolean {
  return ayahsRead(plan) >= goalEnd(plan.goalJuz)
}

/** Earlier days (from the plan start up to, not including, `day`) with an assigned but unfinished reading. */
export function unfinishedBefore(plan: PlanState, day: number): number[] {
  const out: number[] = []
  for (let d = plan.anchorDay; d < Math.min(day, plan.planDays + 1); d++) if (portionFor(plan, d) && !isDone(plan, d)) out.push(d)
  return out
}

export function setDone(plan: PlanState, day: number, done: boolean): PlanState {
  if (!portionFor(plan, day)) return plan
  const rest = plan.done.filter((d) => d !== day)
  return { ...plan, done: done ? [...rest, day].sort((a, b) => a - b) : rest }
}

/** First index not yet read in order: the end of the finished run of portions. */
export function readThrough(plan: PlanState): number {
  let at = plan.baseline
  for (let d = plan.anchorDay; d <= plan.planDays; d++) {
    const b = bounds(plan, d)
    if (!b) break
    if (b[1] > b[0] && !isDone(plan, d)) break
    at = b[1]
  }
  return at
}

/**
 * Optional re-plan: keep everything read in order, then split what is left over the days from
 * `fromDay` to the end. Portions marked done after a gap are scheduled again, never lost.
 */
export function replan(plan: PlanState, opts: { fromDay: number; planDays: number; goalJuz?: GoalJuz }): PlanState {
  const goalJuz = opts.goalJuz ?? plan.goalJuz
  const baseline = Math.min(readThrough(plan), goalEnd(goalJuz))
  return newPlan(goalJuz, opts.planDays, Math.max(1, Math.min(opts.fromDay, opts.planDays)), baseline)
}

/** With no portion marked done, follow the confirmed month length. Otherwise keep the portions as they are. */
export function reconcile(plan: PlanState, monthLength: number): PlanState {
  return plan.planDays === monthLength || plan.done.length > 0
    ? plan
    : { ...plan, planDays: monthLength, anchorDay: Math.min(plan.anchorDay, monthLength) }
}

export function readerHref(ref: Pick<AyahRef, 'surah' | 'ayah'>): string {
  return `/quran/${ref.surah}?ayah=${ref.ayah}`
}
