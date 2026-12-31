'use client'
import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Download, Lock, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDiary } from '@/hooks/useDiary'
import { diaryToText, listEntries, loadDiary, yearsWithEntries, type DiaryTarget } from '@/lib/ramadan/diary'
import { addDays, type Ymd } from '@/lib/ramadan/dates'
import { formatYmd } from '@/lib/ramadan/format'

const DAY_PROMPTS = [
  'What are you grateful for today?',
  'How did today feel?',
  'One thing to do better tomorrow.',
  'Someone you want to call or remember.',
  'A calm moment from today.',
  'What did you read or learn?',
]
const MONTH_PROMPTS = [
  'How is this Ramadan different from last year?',
  'What do you want to keep after Ramadan?',
  'What are you hoping for in the days that remain?',
]

type Mode = 'day' | 'month' | 'all'

interface Props {
  scope: string | null
  hijriYear: number
  startYmd: Ymd
  day: number
  monthLength: number
  /** Today's Ramadan day, or null outside the month. */
  todayDay: number | null
  onSelectDay: (day: number) => void
  /** Shared with the timetable so its note markers match. */
  diary: ReturnType<typeof useDiary>
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function DiaryCard({ scope, hijriYear, startYmd, day, monthLength, todayDay, onSelectDay, diary }: Props) {
  const [mode, setMode] = useState<Mode>('day')
  const [promptIndex, setPromptIndex] = useState(0)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleted, setDeleted] = useState<DiaryTarget | null>(null)
  const [viewYear, setViewYear] = useState(hijriYear)
  const target: DiaryTarget = mode === 'month' ? 'month' : day
  const text = diary.textOf(target)
  const prompts = mode === 'month' ? MONTH_PROMPTS : DAY_PROMPTS
  const prompt = prompts[(promptIndex + (mode === 'day' ? day : 0)) % prompts.length]
  const dateLabel = formatYmd(addDays(startYmd, day - 1), { weekday: 'long', month: 'long', day: 'numeric' })
  const years = useMemo(() => Array.from(new Set([hijriYear, ...yearsWithEntries(scope)])).sort((a, b) => b - a), [scope, hijriYear])
  const viewing = viewYear === hijriYear ? diary.data : loadDiary(scope, viewYear)
  const entries = listEntries(viewing)

  const focusField = () => document.getElementById(`diary-${mode}`)?.focus()
  const status =
    deleted === target && !text ? 'Entry deleted.'
    : diary.status === 'error' ? 'Not saved. This browser could not store your note. Keep this page open and copy your text.'
    : diary.status === 'saving' ? 'Saving on this device…'
    : diary.status === 'saved' ? 'Saved on this device'
    : text ? 'Saved on this device' : ''

  return (
    <section aria-labelledby="diary-title" className="surface-grouped space-y-4 p-4 sm:p-5">
      <div>
        <h2 id="diary-title" className="type-section-title scroll-mt-24">Private diary</h2>
        <p className="type-caption mt-0.5 flex items-start gap-1.5 text-text-secondary">
          <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Saved only on this device. It does not sync, even when you sign in. Never on a poster.
        </p>
      </div>

      <Tabs value={mode} onValueChange={(v) => { setMode(v as Mode); setConfirmDelete(false) }}>
        <TabsList className="w-full">
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger value="month">Month</TabsTrigger>
          <TabsTrigger value="all">All entries</TabsTrigger>
        </TabsList>

        {(['day', 'month'] as const).map((m) => (
          <TabsContent key={m} value={m} className="space-y-3 pt-2">
            <div className="flex items-center justify-between gap-2">
              {m === 'day' && <Button type="button" variant="ghost" size="icon" aria-label="Previous day" disabled={day <= 1} onClick={() => onSelectDay(day - 1)}><ChevronLeft aria-hidden="true" /></Button>}
              <label htmlFor={`diary-${m}`} className="type-label block flex-1 text-center">
                {m === 'day' ? `Note for day ${day} · ${dateLabel}${day === todayDay ? ' · Today' : ''}` : `Reflection on Ramadan ${hijriYear}`}
              </label>
              {m === 'day' && <Button type="button" variant="ghost" size="icon" aria-label="Next day" disabled={day >= monthLength} onClick={() => onSelectDay(day + 1)}><ChevronRight aria-hidden="true" /></Button>}
            </div>
            <div className="flex items-start justify-between gap-2">
              <p id={`diary-prompt-${m}`} className="type-body-secondary text-text-secondary">Prompt: {prompt}</p>
              <Button type="button" variant="ghost" size="sm" className="shrink-0" onClick={() => setPromptIndex((i) => i + 1)}>Another prompt</Button>
            </div>
            <textarea
              id={`diary-${m}`}
              value={text}
              onChange={(e) => diary.edit(target, e.target.value)}
              onBlur={() => diary.flush()}
              placeholder="Write your note"
              rows={6}
              maxLength={20000}
              aria-describedby={`diary-prompt-${m} diary-status`}
              className="min-h-36 w-full resize-y placeholder:text-text-secondary rounded-control border border-border-strong bg-surface-primary p-3 type-body focus-visible:border-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p id="diary-status" role="status" className={`type-caption ${diary.status === 'error' ? 'text-destructive' : 'text-text-secondary'}`}>{status}</p>
              <div className="flex gap-2">
                {text.trim() !== '' && !confirmDelete && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDelete(true)}><Trash2 aria-hidden="true" /> Delete</Button>
                )}
              </div>
            </div>
            {confirmDelete && (
              <div className="flex flex-wrap items-center gap-2 rounded-grouped bg-destructive-muted p-3" role="alertdialog" aria-label="Delete this entry">
                <p className="type-body-secondary flex-1">Delete this entry from this device? This cannot be undone.</p>
                <Button type="button" variant="destructive" size="sm" onClick={() => { diary.remove(target); setDeleted(target); setConfirmDelete(false); focusField() }}>Delete entry</Button>
                <Button type="button" variant="outline" size="sm" autoFocus onClick={() => { setConfirmDelete(false); focusField() }}>Keep</Button>
              </div>
            )}
          </TabsContent>
        ))}

        <TabsContent value="all" className="space-y-3 pt-2">
          {years.length > 1 && (
            <div>
              <label htmlFor="diary-year" className="type-label mr-2">Ramadan</label>
              <select id="diary-year" value={viewYear} onChange={(e) => setViewYear(Number(e.target.value))} className="min-h-touch rounded-control border border-border-strong bg-surface-primary px-3 type-body-secondary">
                {years.map((y) => <option key={y} value={y}>{y} AH</option>)}
              </select>
            </div>
          )}
          {entries.length === 0 ? (
            <div className="space-y-2">
              <p className="type-body font-semibold">No notes yet for Ramadan {viewYear}</p>
              <p className="type-body-secondary text-text-secondary">A note takes one line. Only you can read it.</p>
              {viewYear === hijriYear && <Button type="button" onClick={() => { onSelectDay(todayDay ?? day); setMode('day') }}>Write {todayDay ? 'today\u2019s' : 'a'} note</Button>}
            </div>
          ) : (
            <ul className="space-y-2">
              {entries.map(({ target: t, entry }) => (
                <li key={String(t)} className="rounded-grouped border border-border-subtle bg-surface-primary p-3">
                  <p className="type-label">{t === 'month' ? 'Month reflection' : `Day ${t}`}</p>
                  <p className={`type-body-secondary mt-1 whitespace-pre-wrap break-words text-text-secondary ${viewYear === hijriYear ? 'line-clamp-3' : ''}`}>{entry.text}</p>
                  {viewYear === hijriYear && (
                    <Button type="button" variant="outline" size="sm" className="mt-2" aria-label={`Open note for ${t === 'month' ? 'month reflection' : `day ${t}`}`} onClick={() => { if (t === 'month') setMode('month'); else { onSelectDay(t); setMode('day') } }}>
                      Open
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {entries.length > 0 && (
            <div>
              <Button type="button" variant="outline" onClick={() => download(`ramadan-${viewYear}-diary.txt`, diaryToText(viewing, viewYear))}>
                <Download aria-hidden="true" /> Download my entries
              </Button>
              <p className="type-caption mt-1 text-text-secondary">Saves a text file of your own notes to this device. It is separate from the timetable poster.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </section>
  )
}
