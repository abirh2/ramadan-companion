'use client'
import { useCallback, useState } from 'react'
import { loadPlan, savePlan } from '@/lib/ramadan/storage'
import { newPlan, reconcile, replan, setDone, type GoalJuz, type PlanState } from '@/lib/ramadan/readingPlan'

/**
 * Reading plan for one user and Hijri year, kept in this browser. A plan that cannot be saved
 * stays on screen with `saveFailed` set, so progress is never silently lost.
 */
export function useReadingPlan(scope: string | null, year: number | null, monthLength: number | null) {
  const key = year === null || monthLength === null ? null : `${scope ?? 'guest'}|${year}|${monthLength}`
  const [loaded, setLoaded] = useState<{ key: string | null; plan: PlanState | null }>({ key: null, plan: null })
  const [saveFailed, setSaveFailed] = useState(false)
  // Load when the user, year or month length changes (adjusting state during render, not in an effect).
  if (key !== loaded.key) {
    setLoaded({ key, plan: key === null ? null : reconcile(loadPlan(scope, year!) ?? newPlan(30, monthLength!), monthLength!) })
  }
  const plan = loaded.plan

  const update = useCallback(
    (next: PlanState) => {
      setLoaded({ key, plan: next })
      if (year !== null) setSaveFailed(!savePlan(scope, year, next))
    },
    [scope, year, key],
  )

  return {
    plan,
    saveFailed,
    toggleDone: (day: number, done: boolean) => plan && update(setDone(plan, day, done)),
    /** Keeps everything read in order and divides the rest from `fromDay`. */
    replanFrom: (fromDay: number, goalJuz?: GoalJuz) =>
      plan && monthLength && update(replan(plan, { fromDay, planDays: monthLength, goalJuz })),
  }
}
