'use client'

import * as React from 'react'
import { ThemeProvider as NextThemesProvider, useTheme } from 'next-themes'

// Keep the browser chrome colour in step with the in-app theme, not only the OS setting.
function ThemeColorSync() {
  const { resolvedTheme } = useTheme()
  React.useEffect(() => {
    if (!resolvedTheme) return
    const color = resolvedTheme === 'dark' ? '#061116' : '#f9f5ec'
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', color))
  }, [resolvedTheme])
  return null
}

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: string
  storageKey?: string
}

export function ThemeProvider({
  children,
  defaultTheme = 'system',
  storageKey = 'ramadan-companion-theme',
  ...props
}: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={defaultTheme}
      storageKey={storageKey}
      enableSystem
      disableTransitionOnChange
      {...props}
    >
      <ThemeColorSync />
      {children}
    </NextThemesProvider>
  )
}

