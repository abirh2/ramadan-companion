'use client'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Download, Printer, Share2 } from 'lucide-react'
import { Capacitor } from '@capacitor/core'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { RamadanState } from '@/hooks/useRamadan'
import {
  POSTER_STYLES, buildPosterModel, posterSize, renderPosterSvg,
  type Paper, type PosterScope, type PosterStyle,
} from '@/lib/ramadan/poster'
import { Choice } from './Choice'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  ramadan: RamadanState
  weekStart: number
  hour12: boolean
}

const toDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

function toPng(svg: string, width: number, height: number, pixels: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = pixels
      canvas.height = Math.round((pixels * height) / width)
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('Canvas is not available'))
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not make the image'))), 'image/png')
    }
    img.onerror = () => reject(new Error('Could not draw the poster'))
    img.src = toDataUrl(svg)
  })
}

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export default function ExportDialog({ open, onOpenChange, ramadan, weekStart, hour12: initialHour12 }: Props) {
  const [scope, setScope] = useState<PosterScope>('month')
  const [style, setStyle] = useState<PosterStyle>('arch')
  const [touched, setTouched] = useState(false)
  const [paper, setPaper] = useState<Paper>('letter')
  const [hour12, setHour12] = useState(initialHour12)
  const [message, setMessage] = useState('')
  const native = typeof window !== 'undefined' && Capacitor.isNativePlatform()

  const model = useMemo(() => buildPosterModel(ramadan, scope, weekStart), [ramadan, scope, weekStart])
  const size = posterSize(scope, paper)
  const svg = useMemo(() => (model ? renderPosterSvg(model, style, size, hour12) : ''), [model, style, size, hour12])
  const src = svg ? toDataUrl(svg) : ''
  const fileName = `ramadan-${model?.hijriYear}-${scope === 'week' ? `days-${model?.days[0]?.day}-${model?.days.at(-1)?.day}` : 'timetable'}-${style}.png`
  const pixels = scope === 'week' ? 1080 : 1700

  // Print only the poster: hide the app, size the page to the chosen paper.
  const [printRoot] = useState<HTMLElement | null>(() => {
    if (typeof document === 'undefined') return null
    const el = document.createElement('div')
    el.id = 'ramadan-print-root'
    return el
  })
  useEffect(() => {
    if (!open || !printRoot) return
    document.body.append(printRoot)
    return () => printRoot.remove()
  }, [open, printRoot])

  const pickScope = (s: PosterScope) => {
    setScope(s)
    if (!touched) setStyle(s === 'week' ? 'dusk' : 'arch')
  }

  const run = async (action: () => Promise<void>) => {
    setMessage('')
    try { await action() } catch (e) { if ((e as Error).name !== 'AbortError') setMessage('That did not work here. Try Download image instead.') }
  }
  const download = () => run(async () => { saveBlob(await toPng(svg, size.w, size.h, pixels), fileName); setMessage('Image saved to your downloads.') })
  const share = () => run(async () => {
    const file = new File([await toPng(svg, size.w, size.h, pixels)], fileName, { type: 'image/png' })
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: `Ramadan ${model?.hijriYear} timetable` })
    else { saveBlob(file, fileName); setMessage('Sharing is not available here, so the image was saved instead.') }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Print or share your timetable</DialogTitle>
          <DialogDescription>Uses the same times as this page. Your notes and exact location are never included.</DialogDescription>
        </DialogHeader>

        {!model ? (
          <p className="type-body-secondary text-text-secondary">Add your location to make a timetable.</p>
        ) : (
          <>
          <div className="grid gap-5 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
            <div className="space-y-4">
              <fieldset>
                <legend className="type-label mb-1.5">Range</legend>
                <div className="grid grid-cols-2 gap-2">
                  {([['month', 'Full month'], ['week', 'Share these 10 days']] as const).map(([id, label]) => (
                    <Choice key={id} pressed={scope === id} onClick={() => pickScope(id)}>{label}</Choice>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="type-label mb-1.5">Style</legend>
                <div className="space-y-2">
                  {POSTER_STYLES.map((s) => (
                    <Choice key={s.id} pressed={style === s.id} onClick={() => { setStyle(s.id); setTouched(true) }} className="text-left">
                      <span className="block pr-6">{s.name}</span>
                      <span className="type-caption block font-normal text-text-secondary">{s.hint}</span>
                    </Choice>
                  ))}
                </div>
              </fieldset>
              <div className="grid grid-cols-2 gap-3">
                  <fieldset>
                    <legend className="type-label mb-1.5">Paper</legend>
                    <div className="grid gap-2">
                      <Choice pressed={paper === 'letter'} onClick={() => setPaper('letter')}>US Letter</Choice>
                      <Choice pressed={paper === 'a4'} onClick={() => setPaper('a4')}>A4</Choice>
                    </div>
                  </fieldset>
                <fieldset>
                  <legend className="type-label mb-1.5">Clock</legend>
                  <div className="grid gap-2">
                    <Choice pressed={hour12} onClick={() => setHour12(true)}>AM / PM</Choice>
                    <Choice pressed={!hour12} onClick={() => setHour12(false)}>24-hour</Choice>
                  </div>
                </fieldset>
              </div>
            </div>

            <div className="min-w-0 space-y-3">
              <div className="mx-auto max-h-[55dvh] overflow-auto rounded-grouped border border-border-subtle bg-surface-grouped p-2">
                {/* Preview is the exact image that is printed and shared. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={`${scope}-${style}-${paper}-${hour12}`} src={src} alt={`Preview of the ${scope === 'week' ? '10-day' : 'monthly'} timetable poster`} width={size.w} height={size.h} className="mx-auto h-auto max-h-[52dvh] w-auto max-w-full motion-safe:animate-in motion-safe:fade-in motion-safe:duration-150" />
              </div>
            </div>
          </div>
          {/* Pinned so Print, Share and Save stay reachable while the options scroll. */}
          <div className="sticky -bottom-5 z-10 -mx-5 space-y-1 border-t border-border-subtle bg-surface-elevated px-5 py-3 sm:-bottom-6 sm:-mx-6 sm:px-6">
              <div className="flex flex-wrap gap-2">
                {!native && <Button type="button" onClick={() => window.print()}><Printer aria-hidden="true" /> Print or save PDF</Button>}
                <Button type="button" variant={native ? 'default' : 'secondary'} onClick={share}><Share2 aria-hidden="true" /> Share image</Button>
                <Button type="button" variant="outline" onClick={download}><Download aria-hidden="true" /> Download image</Button>
              </div>
              <p role="status" className="type-caption min-h-5 text-text-secondary">{message}</p>
          </div>
          </>
        )}
      </DialogContent>
      {printRoot && model && createPortal(
        <>
          <style>{`@page { size: ${paper} portrait; margin: 0.25in }`}</style>
          {/* 0.25 in margin: home printers cannot print to the edge. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" />
        </>,
        printRoot,
      )}
    </Dialog>
  )
}
