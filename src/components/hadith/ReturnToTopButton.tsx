'use client'
import { useState, useEffect } from 'react'
import { scrollBehavior } from '@/lib/platform'
import { Button } from '@/components/ui/button'
import { ArrowUp } from 'lucide-react'
import { cn } from '@/lib/utils'
export function ReturnToTopButton() {
  const [isVisible, setIsVisible] = useState(false)
  useEffect(() => {
    let frame = 0
    // Show button when page is scrolled down 300px; one check per frame.
    const toggleVisibility = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setIsVisible(window.scrollY > 300))
    }
    window.addEventListener('scroll', toggleVisibility, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', toggleVisibility)
    }
  }, [])
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: scrollBehavior(),
    })
  }
  // Always mounted so the fade can run; inert keeps it out of tab order while hidden.
  return (
    <Button
      onClick={scrollToTop}
      size="icon"
      inert={!isVisible}
      className={cn(
        'app-floating-control fixed z-30 size-touch rounded-full shadow-low transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none',
        isVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
      )}
      aria-label="Scroll to top"
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </Button>
  )
}
