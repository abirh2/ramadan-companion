'use client'
import { useRef, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Check, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useReadingPlan } from '@/hooks/useReadingPlan'
import {
  GOALS, ayahsRead, goalEnd, isComplete, portionFor, progressFraction, readThrough, readerHref, refAt, unfinishedBefore,
  type GoalJuz, type Portion,
} from '@/lib/ramadan/readingPlan'
import { Choice } from './Choice'

interface Props {
  scope: string | null
  hijriYear: number
  monthLength: number
  /** Selected Ramadan day. */
  day: number
  /** Today's Ramadan day, or null before or after the month. */
  todayDay: number | null
  onSelectDay: (day: number) => void
  /** Ramadan is over: offer catch-up only, with no re-plan. */
  ended?: boolean
}

const GOAL_LABEL: Record<GoalJuz, string> = { 30: 'Full Quran', 15: 'Half', 10: 'One third' }
const range = (p: Portion) =>
  `${p.from.surahName} ${p.from.surah}:${p.from.ayah} to ${p.to.surahName} ${p.to.surah}:${p.to.ayah}`

export function ReadingPlanCard({ scope, hijriYear, monthLength, day, todayDay, onSelectDay, ended = false }: Props) {
  const { plan, saveFailed, toggleDone, replanFrom } = useReadingPlan(scope, hijriYear, monthLength)
  const [confirm, setConfirm] = useState<{ goal?: GoalJuz } | null>(null)
  const [notice, setNotice] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  if (!plan) return <div className="surface-grouped h-[35rem] animate-pulse" aria-hidden="true" />

  const portion = portionFor(plan, day)
  const done = plan.done.includes(day)
  const fraction = progressFraction(plan)
  const complete = isComplete(plan)
  const behind = todayDay ? unfinishedBefore(plan, todayDay) : ended ? unfinishedBefore(plan, monthLength + 1) : []
  const lengthChanged = plan.planDays !== monthLength && plan.done.length > 0
  const replanDay = todayDay ?? plan.anchorDay
  const next = refAt(Math.min(readThrough(plan), goalEnd(plan.goalJuz) - 1))

  const askGoal = (goal: GoalJuz) => {
    if (goal === plan.goalJuz) return
    if (plan.done.length === 0 && plan.baseline === 0 && replanDay === plan.anchorDay) replanFrom(replanDay, goal)
    else setConfirm({ goal })
  }

  return (
    <section aria-labelledby="reading-title" className="surface-grouped space-y-4 p-4 sm:p-5">
      <div>
        <h2 id="reading-title" className="type-section-title scroll-mt-24">Quran reading plan</h2>
        <p className="type-caption mt-0.5 text-text-secondary">Portions follow the juz divisions. Pick a goal that fits your month.</p>
      </div>

      <div role="group" aria-label="Reading goal" className="grid grid-cols-3 gap-2">
        {GOALS.map((g) => (
          <Choice key={g} pressed={plan.goalJuz === g} onClick={() => askGoal(g)} className="px-2 text-center">
            <span className="block">{g} juz</span>
            <span className="type-caption block font-normal">{GOAL_LABEL[g]}</span>
          </Choice>
        ))}
      </div>

      <div>
        <div
          role="progressbar"
          aria-label="Reading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(fraction * 100)}
          className="h-2 overflow-hidden rounded-full bg-border-subtle ring-1 ring-inset ring-border-strong"
        >
          <div className="h-full w-full bg-primary motion-safe:transition-[clip-path] motion-safe:duration-200" style={{ clipPath: `inset(0 ${100 - fraction * 100}% 0 0 round 9999px)` }} />
        </div>
        <p className="type-caption mt-1.5 text-text-secondary">
          {Math.round(fraction * 100)}% · {ayahsRead(plan).toLocaleString('en-US')} of {goalEnd(plan.goalJuz).toLocaleString('en-US')} ayahs
        </p>
      </div>

      {complete && <p className="type-body-secondary rounded-grouped bg-success-muted px-3 py-2 text-text-primary" role="status">You have finished this goal.</p>}

      <div className="border-t border-border-subtle pt-4">
        <h3 ref={heading} tabIndex={-1} className="type-eyebrow text-text-secondary focus:outline-none">Day {day} reading</h3>
        {portion ? (
          <>
            <p className="type-body mt-1 font-semibold">{range(portion)}</p>
            <p className="type-caption text-text-secondary">
              {portion.juzFrom === portion.juzTo ? `Juz ${portion.juzFrom}` : `Juz ${portion.juzFrom} to ${portion.juzTo}`} · {portion.ayahs} ayahs
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button asChild>
                <Link href={readerHref(portion.from)}><BookOpen aria-hidden="true" /> Open in reader</Link>
              </Button>
              <Button type="button" variant="outline" onClick={() => toggleDone(day, !done)}>
                {done ? <><Undo2 aria-hidden="true" /> Undo done</> : <><Check aria-hidden="true" /> Mark done</>}
              </Button>
            </div>
          </>
        ) : (
          <p className="type-body-secondary mt-1 text-text-secondary">
            {complete ? 'Nothing more is assigned.' : day < plan.anchorDay ? `Your plan was re-planned to start on day ${plan.anchorDay}. Earlier readings are counted in your progress.` : 'No reading is assigned for this day.'}
          </p>
        )}
      </div>
      <p className="type-caption text-text-secondary">The reader opens at the first ayah. Bookmarks stay under your control in the reader.</p>

      {behind.length > 0 && !confirm && (
        <div className="border-l-2 border-warning pl-3" role="region" aria-label="Catch up">
          <p className="type-body-secondary">
            {behind.length === 1 ? '1 earlier reading is' : `${behind.length} earlier readings are`} not marked done.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => onSelectDay(behind[0])}>Go to day {behind[0]}</Button>
            {!ended && <Button type="button" variant="ghost" size="sm" onClick={() => setConfirm({})}>Re-plan from today</Button>}
          </div>
        </div>
      )}
      {lengthChanged && !confirm && (
        <div className="border-l-2 border-warning pl-3">
          <p className="type-body-secondary">Your month is now {monthLength} days, but this plan was made for {plan.planDays}. Finished readings stay as they are.</p>
          <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => setConfirm({})}>Re-plan remaining readings</Button>
        </div>
      )}

      {confirm && (
        <div className="rounded-grouped border border-border-strong p-3" role="alertdialog" aria-labelledby="replan-title" aria-describedby="replan-desc">
          <p id="replan-title" className="type-body font-semibold">{confirm.goal ? `Switch to ${confirm.goal} juz?` : 'Re-plan the remaining readings?'}</p>
          <p id="replan-desc" className="type-body-secondary mt-1 text-text-secondary">
            Everything you finished in order stays counted. What is left is shared across day {replanDay} to day {monthLength}, starting at {next.surahName} {next.surah}:{next.ayah}. Readings you marked after a gap are scheduled again. Nothing is skipped.
          </p>
          <div className="mt-3 flex gap-2">
            <Button type="button" onClick={() => { replanFrom(replanDay, confirm.goal); setNotice(`Plan updated. Readings now run from day ${replanDay} to day ${monthLength}.`); heading.current?.focus(); setConfirm(null) }}>Re-plan</Button>
            <Button type="button" variant="outline" autoFocus onClick={() => { heading.current?.focus(); setConfirm(null) }}>Keep my plan</Button>
          </div>
        </div>
      )}
      <p role="status" className="type-caption text-text-secondary empty:hidden">{notice}</p>
      {saveFailed && <p role="alert" className="type-caption text-destructive">This browser could not save your progress. It stays on screen until you leave the page.</p>}
    </section>
  )
}
