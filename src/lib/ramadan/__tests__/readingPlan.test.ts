import { JUZ_DATA, SURAHS } from '@/lib/quranData'
import {
  GOALS, TOTAL_AYAHS, ayahsRead, goalEnd, isComplete, juzAt, newPlan, portionFor, progressFraction, reconcile,
  readerHref, refAt, replan, setDone, unfinishedBefore, type GoalJuz, type PlanState,
} from '../readingPlan'

const portions = (plan: PlanState) =>
  Array.from({ length: plan.planDays }, (_, i) => portionFor(plan, i + 1)).filter((p): p is NonNullable<typeof p> => !!p)

describe('ayah index', () => {
  it('matches the surah table and the juz table', () => {
    expect(TOTAL_AYAHS).toBe(6236)
    expect(refAt(0)).toMatchObject({ surah: 1, ayah: 1 })
    expect(refAt(TOTAL_AYAHS - 1)).toMatchObject({ surah: 114, ayah: SURAHS[113].numberOfAyahs })
    expect(refAt(7)).toMatchObject({ surah: 2, ayah: 1 })
    const before = (n: number) => SURAHS.filter((s) => s.number < n).reduce((a, s) => a + s.numberOfAyahs, 0)
    for (const j of JUZ_DATA) {
      const idx = before(j.startSurah) + j.startAyah - 1
      expect(juzAt(idx)).toBe(j.number)
      if (idx > 0) expect(juzAt(idx - 1)).toBe(j.number - 1)
    }
    expect(juzAt(0)).toBe(1)
    expect(juzAt(TOTAL_AYAHS - 1)).toBe(30)
  })
})

describe.each([29, 30])('portions over a %i day month', (days) => {
  it.each(GOALS)('tile the %i juz goal exactly with no gap or overlap', (goal: GoalJuz) => {
    const p = portions(newPlan(goal, days))
    expect(p).toHaveLength(days)
    expect(p[0].start).toBe(0)
    expect(p[p.length - 1].end).toBe(goalEnd(goal))
    for (let i = 1; i < p.length; i++) expect(p[i].start).toBe(p[i - 1].end)
    expect(p.reduce((n, x) => n + x.ayahs, 0)).toBe(goalEnd(goal))
  })
})

describe('juz alignment', () => {
  it('gives one juz per day for 30 juz in 30 days', () => {
    const p = portions(newPlan(30, 30))
    expect(p[0]).toMatchObject({ juzFrom: 1, juzTo: 1, from: { surah: 1, ayah: 1 } })
    expect(p[1].from).toMatchObject({ surah: 2, ayah: 142 })
    expect(p[29]).toMatchObject({ juzFrom: 30, juzTo: 30, to: { surah: 114, ayah: 6 } })
  })
  it('stops 10 and 15 juz goals at the end of that juz', () => {
    const last = portions(newPlan(10, 30)).pop()!
    expect(last.juzTo).toBe(10)
    expect(last.to).toMatchObject({ surah: 9, ayah: 92 })
    expect(portions(newPlan(15, 29)).pop()!.juzTo).toBe(15)
  })
  it('builds a reader deep link for the first ayah', () => {
    expect(readerHref(portionFor(newPlan(30, 30), 2)!.from)).toBe('/quran/2?ayah=142')
  })
})

describe('progress', () => {
  it('marks done and undoes, and counts ayahs', () => {
    let plan = newPlan(30, 30)
    plan = setDone(plan, 1, true)
    expect(plan.done).toEqual([1])
    expect(ayahsRead(plan)).toBe(portionFor(plan, 1)!.ayahs)
    expect(progressFraction(plan)).toBeCloseTo(148 / 6236, 3)
    plan = setDone(plan, 1, false)
    expect(plan.done).toEqual([])
    expect(ayahsRead(plan)).toBe(0)
  })
  it('lists unfinished earlier days (missed days stay visible)', () => {
    let plan = setDone(newPlan(30, 30), 2, true)
    expect(unfinishedBefore(plan, 4)).toEqual([1, 3])
    plan = setDone(plan, 1, true)
    expect(unfinishedBefore(plan, 3)).toEqual([])
  })
  it('completes after every portion', () => {
    let plan = newPlan(10, 29)
    for (let d = 1; d <= 29; d++) plan = setDone(plan, d, true)
    expect(isComplete(plan)).toBe(true)
  })
})

describe('re-plan', () => {
  it('late start: remaining Quran is split across the days left, from the first unread ayah', () => {
    const plan = replan(newPlan(30, 30), { fromDay: 11, planDays: 30 })
    const p = portions(plan)
    expect(plan.baseline).toBe(0)
    expect(p[0].start).toBe(0)
    expect(portionFor(plan, 10)).toBeNull()
    expect(p).toHaveLength(20)
    expect(p[p.length - 1].end).toBe(TOTAL_AYAHS)
    expect(p.reduce((n, x) => n + x.ayahs, 0)).toBe(TOTAL_AYAHS)
  })
  it('keeps the finished run and never skips a missed portion', () => {
    let plan = newPlan(30, 30)
    for (const d of [1, 2, 3, 5]) plan = setDone(plan, d, true) // day 4 missed
    const next = replan(plan, { fromDay: 6, planDays: 30 })
    expect(next.baseline).toBe(portionFor(plan, 3)!.end)
    expect(portionFor(next, 6)!.start).toBe(next.baseline)
    expect(portions(next).reduce((n, x) => n + x.ayahs, 0) + next.baseline).toBe(TOTAL_AYAHS)
  })
  it('switching goal keeps progress and covers the new range', () => {
    let plan = newPlan(30, 30)
    for (const d of [1, 2, 3]) plan = setDone(plan, d, true)
    const light = replan(plan, { fromDay: 4, planDays: 30, goalJuz: 10 })
    expect(light.baseline).toBe(portionFor(plan, 3)!.end)
    expect(portions(light).pop()!.end).toBe(goalEnd(10))
    const done = replan(plan, { fromDay: 4, planDays: 30, goalJuz: 30 })
    expect(done.baseline).toBe(light.baseline)
  })
  it('a goal already passed is complete', () => {
    let plan = newPlan(30, 30)
    for (let d = 1; d <= 12; d++) plan = setDone(plan, d, true)
    const light = replan(plan, { fromDay: 13, planDays: 30, goalJuz: 10 })
    expect(isComplete(light)).toBe(true)
    expect(portions(light)).toHaveLength(0)
  })
})

describe('month length change', () => {
  it('follows the confirmed length while nothing is marked done', () => {
    expect(reconcile(newPlan(30, 30), 29).planDays).toBe(29)
  })
  it('does not move portions that already carry progress', () => {
    const plan = setDone(newPlan(30, 30), 1, true)
    expect(reconcile(plan, 29)).toBe(plan)
  })
})
