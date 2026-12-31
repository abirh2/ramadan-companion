'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  // resolvedTheme is undefined until hydration; icons use CSS dark: classes so first paint is right.
  const next = resolvedTheme === 'dark' ? 'light' : resolvedTheme === 'light' ? 'dark' : null
  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-touch"
      onClick={() => setTheme(next ?? 'dark')}
      aria-label={next ? `Switch to ${next} mode` : 'Toggle theme'}
      title={next ? `Switch to ${next} mode` : 'Toggle theme'}
    >
      <Sun className="h-5 w-5 rotate-0 scale-100 transition-[transform,opacity] dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-[transform,opacity] dark:rotate-0 dark:scale-100" />
    </Button>
  )
}
