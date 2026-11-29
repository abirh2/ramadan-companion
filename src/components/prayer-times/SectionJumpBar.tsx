'use client'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
const SECTIONS = [
  { id: 'schedule', label: 'Times' },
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
    if (!('IntersectionObserver' in window)) return
    // Order matches the page. Section counts as current while it crosses a band just under the header + bar.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = SECTIONS.findIndex((s) => s.id === e.target.id)
          if (e.isIntersecting) setActive(i)
        }
      },
      { rootMargin: '-120px 0px -40% 0px' }
    )
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])
  const jump = (e: React.MouseEvent, id: string, i: number) => {
    e.preventDefault()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    setActive(i)
  }
  return (
    <nav
      aria-label="Jump to section"
      className={cn(
        'sticky top-[calc(var(--safe-area-top)+3.5rem)] z-30 grid grid-cols-3 rounded-grouped bg-surface-grouped p-1 shadow-sm lg:hidden',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-control bg-surface-primary shadow-sm transition-[transform,opacity] duration-200 ease-out',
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
