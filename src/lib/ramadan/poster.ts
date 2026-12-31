import type { RamadanState } from '@/hooks/useRamadan'
import { CALCULATION_METHODS } from '@/types/ramadan.types'
import type { Ymd } from './dates'
import { formatYmd, placeLabel } from './format'

/**
 * Poster renderer. One SVG string feeds the preview, print, PNG and share, so they cannot differ.
 * It receives only schedule data. Diary text and exact coordinates never reach this module.
 * Fonts are a system stack because an SVG drawn as an image cannot load the page's web fonts.
 */
export type PosterStyle = 'arch' | 'dusk' | 'tile'
/** 'week' is the shareable short poster: one 10-day group (1-10, 11-20, 21-end). */
export type PosterScope = 'month' | 'week'
export type Paper = 'letter' | 'a4'

export const POSTER_STYLES: { id: PosterStyle; name: string; hint: string }[] = [
  { id: 'arch', name: 'Prayer arch', hint: 'Warm colour · most ink' },
  { id: 'dusk', name: 'Mosque at dusk', hint: 'Best for screens' },
  { id: 'tile', name: 'Blue tile', hint: 'Best for printing · least ink' },
]

export interface PosterDay {
  day: number
  ymd: Ymd
  weekday: number
  fajr: string
  maghrib: string
}

export interface PosterModel {
  hijriYear: number
  place: string
  tzName: string
  methodName: string
  notes: string[]
  estimated: boolean
  days: PosterDay[]
  scope: PosterScope
  /** e.g. "2027" or "2026 to 2027" */
  years: string
  range: string
}

export function posterSize(scope: PosterScope, paper: Paper) {
  if (scope === 'week') return { w: 1080, h: 1350 }
  return paper === 'a4' ? { w: 794, h: 1123 } : { w: 850, h: 1100 }
}

function zoneName(tz: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longGeneric' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value ?? tz
  } catch {
    return tz
  }
}

/** Keep the place line inside the poster: drop the region over 34 characters, cut with an ellipsis over 44. */
function fitPlace(p: { city: string; region: string }): string {
  const full = [p.city, p.region].filter(Boolean).join(', ')
  const text = full.length > 34 ? p.city : full
  return text.length > 44 ? `${text.slice(0, 43).trimEnd()}…` : text
}
/** Build the poster data from the same schedule the page shows. */
export function buildPosterModel(r: RamadanState, scope: PosterScope, weekStart: number): PosterModel | null {
  if (!r.month || r.schedule.length === 0 || !r.settings) return null
  const rows = scope === 'week' ? r.schedule.slice(Math.max(0, weekStart - 1), Math.max(0, weekStart - 1) + 10) : r.schedule
  const first = rows[0].ymd.slice(0, 4)
  const last = rows[rows.length - 1].ymd.slice(0, 4)
  const p = placeLabel(r.location?.city)
  const method = CALCULATION_METHODS.find((m) => m.id === r.settings!.method)
  const notes: string[] = []
  if (r.hijriOffset) notes.push(`Hijri date adjusted ${r.hijriOffset > 0 ? '+' : ''}${r.hijriOffset} day${Math.abs(r.hijriOffset) === 1 ? '' : 's'}`)
  if (!r.month.estimated) notes.push('Start date confirmed locally')
  return {
    hijriYear: r.month.hijriYear,
    place: fitPlace(p),
    tzName: zoneName(r.tz),
    methodName: method ? `${method.name} calculation` : 'Calculation method set in the app',
    notes,
    estimated: r.month.estimated,
    days: rows.map((d) => ({ day: d.day, ymd: d.ymd, weekday: d.weekday, fajr: d.fajr, maghrib: d.maghrib })),
    scope,
    years: first === last ? first : `${first} to ${last}`,
    range: `${formatYmd(rows[0].ymd, { month: 'short', day: 'numeric' })} to ${formatYmd(rows[rows.length - 1].ymd, { month: 'short', day: 'numeric' })}`,
  }
}

// ── Drawing helpers ────────────────────────────────────────────────────────
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const SANS = "-apple-system, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
const SERIF = "Georgia, 'Times New Roman', serif"
const ARABIC = "'Geeza Pro', 'Noto Naskh Arabic', 'Arabic Typesetting', 'Times New Roman', serif"
const STAR = 'M48 4 59.3 36.7 92 48 59.3 59.3 48 92 36.7 59.3 4 48 36.7 36.7 48 4Z'
const MOTIF = `${STAR}M17 17 48 30 79 17 66 48 79 79 48 66 17 79 30 48 17 17Z`

interface Theme {
  page: string; panel: string; head: string; headText: string; text: string; sub: string
  alt: string; line: string; accent: string; title: string
}

const THEMES: Record<PosterStyle, Theme> = {
  arch: { page: '#12433f', panel: '#fbf5e6', head: '#12433f', headText: '#f6efdc', text: '#1c2321', sub: '#4b4638', alt: '#efe6cf', line: '#b98a2e', accent: '#b98a2e', title: '#12433f' },
  dusk: { page: '#fbf7ec', panel: '#fbf7ec', head: '#f1d9a8', headText: '#2a2314', text: '#14213d', sub: '#444b5e', alt: '#eceff7', line: '#c9b98f', accent: '#c78f2e', title: '#f8f1dc' },
  tile: { page: '#ffffff', panel: '#ffffff', head: '#d9ecec', headText: '#0c3a44', text: '#0c2f38', sub: '#3d5961', alt: '#eef6f6', line: '#6fa5aa', accent: '#1f6f78', title: '#124c58' },
}

const fmtTime = (hhmm: string, hour12: boolean) => {
  if (!hour12) return { t: hhmm, s: '' }
  const [h, m] = hhmm.split(':').map(Number)
  return { t: `${h % 12 || 12}:${String(m).padStart(2, '0')}`, s: h < 12 ? 'AM' : 'PM' }
}

function timeText(x: number, y: number, hhmm: string, hour12: boolean, fs: number, fill: string) {
  const { t, s } = fmtTime(hhmm, hour12)
  return `<text x="${x}" y="${y}" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="${fs}" fill="${fill}">${t}${s ? `<tspan font-size="${(fs * 0.67).toFixed(1)}" font-weight="600" dx="${(fs * 0.12).toFixed(1)}">${s}</tspan>` : ''}</text>`
}

function table(m: PosterModel, th: Theme, x: number, y: number, w: number, h: number, hour12: boolean, week: boolean) {
  const n = m.days.length
  const rowH = h / (n + 1.6)
  const headH = rowH * 1.6
  const fs = Math.min(rowH * 0.56, week ? 42 : 18)
  const cols = { day: x + w * 0.065, date: x + w * 0.13, fajr: x + w * 0.64, maghrib: x + w * 0.88 }
  const hf = Math.min(fs * 0.95, week ? 28 : 14)
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${headH}" fill="${th.head}"/>`
  const hy = y + headH * 0.5
  const hl = (cx: number, a: string, b: string, anchor = 'middle') =>
    `<text x="${cx}" y="${hy - hf * 0.05}" text-anchor="${anchor}" font-family="${SANS}" font-weight="700" font-size="${hf}" fill="${th.headText}">${a}<tspan x="${cx}" dy="${hf * 1.05}" font-size="${hf * 0.78}" font-weight="500">${b}</tspan></text>`
  out += hl(cols.day, 'Day', '')
  out += hl(cols.date, 'Date', '', 'start')
  out += hl(cols.fajr, 'Suhoor ends', '(Fajr)')
  out += hl(cols.maghrib, 'Iftar', '(Maghrib)')
  m.days.forEach((d, i) => {
    const ry = y + headH + i * rowH
    const base = ry + rowH * 0.5 + fs * 0.35
    if (i % 2 === 1) out += `<rect x="${x}" y="${ry}" width="${w}" height="${rowH}" fill="${th.alt}"/>`
    const label = `${formatYmd(d.ymd, { weekday: 'short' })}, ${formatYmd(d.ymd, { month: 'short', day: 'numeric' })}`
    out += `<text x="${cols.day}" y="${base}" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="${fs}" fill="${th.sub}">${d.day}</text>`
    out += `<text x="${cols.date}" y="${base}" font-family="${SANS}" font-weight="600" font-size="${fs}" fill="${th.text}">${esc(label)}</text>`
    out += timeText(cols.fajr, base, d.fajr, hour12, fs, th.text) + timeText(cols.maghrib, base, d.maghrib, hour12, fs, th.text)
    if (d.weekday === 0 && i < n - 1) out += `<line x1="${x}" x2="${x + w}" y1="${ry + rowH}" y2="${ry + rowH}" stroke="${th.line}" stroke-width="${week ? 2 : 1}"/>`
  })
  return out + `<line x1="${x}" x2="${x + w}" y1="${y + headH + n * rowH}" y2="${y + headH + n * rowH}" stroke="${th.line}" stroke-width="1.5"/>`
}

function logo(cx: number, cy: number, r: number, id: string, fill: string, gold: string) {
  return `<mask id="${id}"><rect x="${cx - r * 2}" y="${cy - r * 2}" width="${r * 4}" height="${r * 4}" fill="#fff"/><circle cx="${cx + r * 0.42}" cy="${cy - r * 0.18}" r="${r * 0.82}" fill="#000"/></mask>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" mask="url(#${id})"/><circle cx="${cx - r * 0.12}" cy="${cy + r * 0.04}" r="${r * 0.82}" fill="none" stroke="${gold}" stroke-width="${Math.max(0.8, r * 0.07)}" mask="url(#${id})"/>`
}

function footer(m: PosterModel, th: Theme, w: number, y: number, week: boolean, id: string) {
  const l1 = [m.tzName, m.methodName, ...m.notes].join(' · ')
  const l2 = `${m.estimated ? 'Dates are estimated. ' : ''}Local moon sighting may shift the start or end by a day.`
  const c = th.sub
  const ink = th.text
  const fs = Math.min(week ? 20 : 10.5, (w * 0.88) / (Math.max(l1.length, l2.length) * 0.55))
  const t = (s: string, yy: number) => `<text x="${w / 2}" y="${yy}" text-anchor="middle" font-family="${SANS}" font-size="${fs}" fill="${c}">${esc(s)}</text>`
  return t(l1, y) + t(l2, y + fs * 1.5) + logo(w / 2 - fs * 5.2, y + fs * 3.4, fs * 0.85, id, ink, th.accent) +
    `<text x="${w / 2 - fs * 3.9}" y="${y + fs * 3.75}" font-family="${SANS}" font-weight="700" font-size="${fs * 1.1}" fill="${ink}">Deen Companion</text>`
}

function titleBlock(m: PosterModel, cx: number, y: number, fs: number, color: string, sub: string, arabicColor: string) {
  const week = m.scope === 'week'
  const place = m.place.length > 34 ? fs * 0.3 : fs * 0.36
  return `<text x="${cx}" y="${y}" text-anchor="middle" font-family="${ARABIC}" font-size="${fs * 0.42}" fill="${arabicColor}" direction="rtl">رمضان مبارك</text>` +
    `<text x="${cx}" y="${y + fs * 0.95}" text-anchor="middle" font-family="${SERIF}" font-size="${fs}" fill="${color}">Ramadan<tspan font-size="${fs * 0.5}" dx="${fs * 0.15}">${m.hijriYear} AH</tspan></text>` +
    `<text x="${cx}" y="${y + fs * 1.4}" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="${place}" fill="${sub}">${esc(m.place)}${week ? '' : ' · ' + esc(m.years)}</text>` +
    (week ? `<text x="${cx}" y="${y + fs * 1.4 + place * 1.5}" text-anchor="middle" font-family="${SANS}" font-weight="600" font-size="${place * 0.8}" fill="${sub}">${esc(m.range)}, ${esc(m.years)} · Suhoor and iftar</text>` : '')
}

function mosque(cx: number, base: number, s: number, fill: string) {
  const dome = (x: number, r: number, h: number) => `<path d="M${x - r} ${base - h} A${r} ${r} 0 0 1 ${x + r} ${base - h} V${base} H${x - r} Z"/><rect x="${x - 1.2 * s}" y="${base - h - r - 16 * s}" width="${2.4 * s}" height="${16 * s}"/>`
  const minaret = (x: number, h: number) => `<rect x="${x - 7 * s}" y="${base - h}" width="${14 * s}" height="${h}"/><rect x="${x - 11 * s}" y="${base - h * 0.78}" width="${22 * s}" height="${5 * s}"/><path d="M${x - 8 * s} ${base - h} L${x} ${base - h - 34 * s} L${x + 8 * s} ${base - h}Z"/>`
  return `<g fill="${fill}">${dome(cx, 62 * s, 60 * s)}${dome(cx - 98 * s, 32 * s, 36 * s)}${dome(cx + 98 * s, 32 * s, 36 * s)}${minaret(cx - 150 * s, 150 * s)}${minaret(cx + 150 * s, 150 * s)}<rect x="${cx - 170 * s}" y="${base - 30 * s}" width="${340 * s}" height="${30 * s}"/></g>`
}

function stars(w: number, h: number, count: number) {
  let seed = 7
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  return Array.from({ length: count }, () => `<circle cx="${(rnd() * w).toFixed(0)}" cy="${(rnd() * h * 0.7).toFixed(0)}" r="${(0.6 + rnd() * 1.1).toFixed(1)}" fill="#fff" opacity="${(0.5 + rnd() * 0.5).toFixed(2)}"/>`).join('')
}

export function renderPosterSvg(m: PosterModel, style: PosterStyle, size: { w: number; h: number }, hour12 = true): string {
  const { w, h } = size
  const th = THEMES[style]
  const week = m.scope === 'week'
  const k = w / 850
  const defs = `<pattern id="mot" width="96" height="96" patternUnits="userSpaceOnUse" patternTransform="scale(${(0.36 * k).toFixed(3)})"><path d="${MOTIF}" fill="none" stroke="${style === 'arch' ? '#e6c77a' : style === 'tile' ? '#a9d6da' : th.accent}" stroke-width="1.6"/></pattern>`
  let body = ''
  const tableX = w * (week ? 0.07 : 0.085)
  const tableW = w - tableX * 2
  // The week footer sits higher so its logo clears the inner border.
  const footY = h - h * (week ? 0.11 : 0.088)
  const tableB = h * (week ? 0.14 : 0.115)

  if (style === 'arch') {
    const m0 = w * 0.03, cx = w / 2, ys = h * 0.17
    const arch = (inset: number) => `M${m0 + inset} ${h - m0 - inset}V${ys}C${m0 + inset} ${ys - h * 0.05} ${cx - w * 0.28} ${ys - h * 0.075} ${cx} ${m0 + inset + h * 0.0}C${cx + w * 0.28} ${ys - h * 0.075} ${w - m0 - inset} ${ys - h * 0.05} ${w - m0 - inset} ${ys}V${h - m0 - inset}Z`
    const headH = h * (week ? 0.27 : 0.185)
    const tableY = headH + h * (week ? 0.045 : -0.01) // month: use the empty band under the title
    body = `<rect width="${w}" height="${h}" fill="${th.page}"/><rect width="${w}" height="${h}" fill="url(#mot)" opacity=".5"/>` +
      `<path d="${arch(0)}" fill="${th.panel}" stroke="${th.accent}" stroke-width="${3 * k}"/><path d="${arch(w * 0.012)}" fill="none" stroke="${th.accent}" stroke-width="${1 * k}"/>` +
      `<path d="${STAR}" transform="translate(${cx - 14 * k} ${m0 - 4 * k}) scale(${0.3 * k})" fill="${th.accent}"/>` +
      titleBlock(m, cx, headH * 0.4, w * (week ? 0.085 : 0.056), th.title, th.sub, '#8a6516') + // darker brass: the accent gold is 2.87:1 on the cream panel
      table(m, th, tableX, tableY, tableW, h - tableY - tableB, hour12, week) +
      footer(m, th, w, footY, week, 'lg')
  } else if (style === 'dusk') {
    const headH = h * (week ? 0.3 : 0.225)
    const moonX = week ? 0.085 : 0.165
    body = `<rect width="${w}" height="${h}" fill="${th.page}"/><defs><linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0d1838"/><stop offset=".62" stop-color="#27407a"/><stop offset="1" stop-color="#e0a35e"/></linearGradient></defs>` +
      `<rect width="${w}" height="${headH}" fill="url(#sky)"/>${stars(w, headH, 46)}` +
      `<mask id="cm"><rect width="${w}" height="${h}" fill="#fff"/><circle cx="${w * (moonX + 0.02)}" cy="${headH * 0.22}" r="${w * 0.03}" fill="#000"/></mask><circle cx="${w * moonX}" cy="${headH * 0.26}" r="${w * 0.04}" fill="#f3cf7a" mask="url(#cm)"/>` +
      mosque(w * (week ? 0.055 : 0.12), headH, w / 850 * 0.78, '#0a1330') + mosque(w * (week ? 0.945 : 0.9), headH, w / 850 * 0.78, '#0a1330') +
      titleBlock(m, w / 2, headH * 0.2, w * (week ? 0.09 : 0.06), th.title, '#f1e7cc', '#f3cf7a') +
      table(m, th, tableX, headH + h * 0.012, tableW, h - headH - h * 0.012 - tableB, hour12, week) +
      footer(m, th, w, footY, week, 'lg')
  } else {
    const b = w * 0.022
    const headH = h * (week ? 0.27 : 0.17)
    body = `<rect width="${w}" height="${h}" fill="${th.accent}"/><rect width="${w}" height="${h}" fill="url(#mot)" opacity=".9"/>` +
      `<rect x="${b}" y="${b}" width="${w - b * 2}" height="${h - b * 2}" fill="#fff"/>` +
      [0.1, 0.9].map((fx) => `<path d="${STAR}" transform="translate(${w * fx - 24 * k} ${headH * 0.3}) scale(${0.5 * k})" fill="${th.accent}"/>`).join('') +
      titleBlock(m, w / 2, headH * 0.34, w * (week ? 0.09 : 0.058), th.title, th.sub, th.accent) +
      table(m, th, tableX, headH + h * 0.015, tableW, h - headH - h * 0.015 - tableB, hour12, week) +
      footer(m, th, w, footY, week, 'lg')
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Ramadan ${m.hijriYear} timetable, ${esc(m.place)}"><defs>${defs}</defs>${body}</svg>`
}
