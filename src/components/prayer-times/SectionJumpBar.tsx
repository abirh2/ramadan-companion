'use client'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { scrollBehavior } from '@/lib/platform'
const SECTIONS = [
  { id: 'schedule', label: 'Times' },
  { id: 'stats', label: 'Stats' },
  { id: 'preferences', label: 'Settings' },
  { id: 'qibla', label: 'Qibla' },
] as const
/**
 * Mobile-only sticky switch that jumps to a page section and follows the scroll.
 * Must be a direct child of the page grid so it stays pinned past the first column.
 */
export function SectionJumpBar({ className }: { className?: string }) {
  const [active, setActive] = useState(-1)
  useEffect(() => {
    // Current section = the last one whose top has passed the band under the header + bar.
    const update = () => {
      let current = -1
      SECTIONS.forEach((s, i) => {
        const el = document.getElementById(s.id)
        if (el && el.getBoundingClientRect().top <= 140) current = i
      })
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = SECTIONS.length - 1
      }
      setActive(current)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  const jump = (e: React.MouseEvent, id: string, i: number) => {
    e.preventDefault()
    const el = document.getElementById(id)
    el?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    // Move focus to the target so keyboard and screen reader users continue from there.
    el?.focus({ preventScroll: true })
    setActive(i)
  }
  return (
    <nav
      aria-label="Jump to section"
      className={cn(
        'sticky top-[calc(var(--safe-area-top)+3.5rem)] z-30 grid grid-cols-4 rounded-grouped bg-surface-grouped p-1 shadow-sm lg:hidden',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/4)] rounded-control bg-surface-primary shadow-sm transition-[transform,opacity] duration-200 ease-out',
          active < 0 && 'opacity-0'
        )}
        style={{ transform: `translateX(${Math.max(active, 0) * 100}%)` }}
      />
      {SECTIONS.map((s, i) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          onClick={(e) => jump(e, s.id, i)}
          aria-current={active === i ? 'location' : undefined}
          className={cn(
            'relative flex min-h-touch items-center justify-center rounded-control text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            active === i ? 'text-text-primary' : 'text-text-secondary'
          )}
        >
          {s.label}
        </a>
      ))}
    </nav>
  )
}
