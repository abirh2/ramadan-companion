import type { ReactNode } from 'react'

interface StatusScreenProps {
  title: string
  description: string
  /** Buttons and links that lead the user out. */
  children: ReactNode
}

/** Shared layout for the 404 and error screens. */
export function StatusScreen({ title, description, children }: StatusScreenProps) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-8 sm:px-6 sm:py-12">
      <section className="surface-feature home-prayer-pattern relative w-full overflow-hidden p-6 sm:p-10">
        <div className="relative z-10">
          <svg viewBox="0 0 64 64" className="size-16" fill="none" aria-hidden="true">
            <circle cx="32" cy="32" r="29" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" className="text-surface-feature-foreground" />
            <path d="M32 6v5M32 53v5M6 32h5M53 32h5" stroke="currentColor" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" className="text-surface-feature-foreground" />
            <g className="compass-settle">
              <path d="M32 14 38 32H26Z" className="fill-gold" />
              <path d="M32 50 26 32h12Z" className="fill-surface-feature-muted" fillOpacity="0.5" />
            </g>
            <circle cx="32" cy="32" r="2.5" className="fill-surface-feature-foreground" />
          </svg>
          <h1 className="type-page-title mt-6 text-surface-feature-foreground">{title}</h1>
          <p className="type-body mt-3 max-w-[44ch] text-surface-feature-muted">{description}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">{children}</div>
        </div>
      </section>
    </div>
  )
}

export const statusPrimaryAction =
  'type-nav inline-flex min-h-touch items-center justify-center rounded-control bg-surface-feature-foreground px-5 text-surface-feature transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surface-feature-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-surface-feature'

export const statusSecondaryAction =
  'type-nav inline-flex min-h-touch items-center justify-center rounded-control bg-white/10 px-5 text-surface-feature-foreground transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surface-feature-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-surface-feature'
