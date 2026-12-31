'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { CSSProperties } from 'react'
import { BookOpen, Clock3, Ellipsis, Home, CircleDot } from 'lucide-react'
import { cn } from '@/lib/utils'

const primaryTabs = [
  { label: 'Home', href: '/', icon: Home, matches: ['/'] },
  { label: 'Quran', href: '/quran', icon: BookOpen, matches: ['/quran'] },
  { label: 'Prayer', href: '/times', icon: Clock3, matches: ['/times'] },
  { label: 'Zikr', href: '/zikr', icon: CircleDot, matches: ['/zikr'] },
  {
    label: 'More',
    href: '/more',
    icon: Ellipsis,
    matches: [
      '/more',
      '/hadith',
      '/quran-hadith',
      '/charity',
      '/favorites',
      '/calendar',
      '/places',
      '/profile',
      '/about',
      '/privacy',
    ],
  },
] as const

const routesWithoutPrimaryNavigation = ['/admin', '/privacy/delete-account']

function matchesRoute(pathname: string, route: string) {
  if (route === '/') return pathname === route
  return pathname === route || pathname.startsWith(`${route}/`)
}

export function BottomNavigation() {
  const pathname = usePathname()

  if (routesWithoutPrimaryNavigation.some((route) => matchesRoute(pathname, route))) {
    return null
  }

  const activeTabIndex = primaryTabs.findIndex(({ matches }) =>
    matches.some((route) => matchesRoute(pathname, route))
  )

  return (
    <nav className="mobile-tab-bar md:hidden" aria-label="Primary navigation">
      <div className="mobile-tab-list">
        <span
          data-testid="mobile-tab-indicator"
          className="mobile-tab-indicator"
          style={{ '--active-tab-index': Math.max(activeTabIndex, 0), opacity: activeTabIndex >= 0 ? 1 : 0 } as CSSProperties}
          aria-hidden="true"
        />
        {primaryTabs.map(({ label, href, icon: Icon, matches }) => {
          const isActive = matches.some((route) => matchesRoute(pathname, route))

          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              className={cn('mobile-tab-link type-caption', isActive && 'is-active')}
            >
              <Icon
                className="mobile-tab-icon"
                strokeWidth={isActive ? 2 : 1.8}
                fill={isActive ? 'currentColor' : 'none'}
                fillOpacity={isActive ? 0.18 : undefined}
                aria-hidden="true"
              />
              <span>{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
