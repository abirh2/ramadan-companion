/**
 * AyahAudioPlayer Component
 * 
 * Audio player for individual ayah recitation.
 * Features: play/pause toggle, loading states, retry on error. Only one ayah plays at a time.
 */

'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Play, Pause, Loader2, RotateCcw, Loader } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getAyahAudioUrl } from '@/lib/quranAudio'
import type { QuranReciterId } from '@/types/quran.types'

// Stop function of the ayah that is playing now, so a new Play pauses it first.
let stopActive: (() => void) | null = null

interface AyahAudioPlayerProps {
  globalAyahNumber: number
  reciter: QuranReciterId
  className?: string
  /** Show a visible "Play"/"Pause" text label next to the icon. */
  showLabel?: boolean
}

export function AyahAudioPlayer({ globalAyahNumber, reciter, className, showLabel = false }: AyahAudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorReason, setErrorReason] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const userInitiatedRef = useRef(false) // Track if user clicked play
  const stopRef = useRef<() => void>(() => {})
  const audioUrl = getAyahAudioUrl(globalAyahNumber, reciter)

  // Create the Audio element on first Play, not on mount (286 per surah otherwise).
  const ensureAudio = () => {
    if (audioRef.current) return audioRef.current
    const audio = new Audio(audioUrl)
    audio.preload = 'none' // Don't preload to save bandwidth
    const reset = () => {
      setIsPlaying(false)
      setIsLoading(false)
      userInitiatedRef.current = false
      if (stopActive === stopRef.current) stopActive = null
    }
    audio.addEventListener('loadstart', () => {
      // Only show loading if user explicitly clicked play
      if (userInitiatedRef.current) setIsLoading(true)
    })
    audio.addEventListener('canplay', () => {
      if (userInitiatedRef.current) setIsLoading(false)
    })
    audio.addEventListener('ended', reset)
    audio.addEventListener('error', () => {
      setErrorReason(navigator.onLine === false ? 'You are offline' : 'Recitation file unavailable')
      reset()
    })
    stopRef.current = () => {
      audio.pause()
      reset()
    }
    audioRef.current = audio
    return audio
  }

  // Dispose on unmount or when the reciter changes the URL.
  useEffect(() => {
    return () => {
      const audio = audioRef.current
      if (!audio) return
      if (stopActive === stopRef.current) stopActive = null
      audio.pause()
      audio.src = ''
      audioRef.current = null
      userInitiatedRef.current = false
      setIsPlaying(false)
      setIsLoading(false)
    }
  }, [audioUrl])

  const togglePlay = async () => {
    if (isLoading) return
    if (isPlaying) {
      stopRef.current()
      return
    }
    const audio = ensureAudio()
    try {
      setErrorReason(null)
      userInitiatedRef.current = true // Mark as user-initiated
      setIsLoading(true)
      if (stopActive && stopActive !== stopRef.current) stopActive()
      stopActive = stopRef.current
      await audio.play()
      setIsPlaying(true)
      setIsLoading(false)
    } catch (error) {
      console.error('Audio playback error:', error)
      setErrorReason(navigator.onLine === false ? 'You are offline' : 'Recitation file unavailable')
      setIsLoading(false)
      userInitiatedRef.current = false
      if (stopActive === stopRef.current) stopActive = null
    }
  }

  // Shared visual treatment matching the ayah action group: an icon toggle
  // with a 44x44 touch target. State is conveyed by icon plus accessible text,
  // never by color alone, and never by flashing/high-motion animation.
  const targetClasses = 'min-h-11 min-w-11'
  const hasError = errorReason !== null
  const label = hasError
    ? 'Audio failed. Retry'
    : isLoading
      ? 'Loading recitation'
      : isPlaying
        ? 'Pause recitation'
        : 'Play recitation'
  const visibleText = hasError ? 'Retry' : isPlaying ? 'Pause' : 'Play'
  // Single polite live region so state changes reach screen readers.
  const status = hasError
    ? `Audio failed. ${errorReason}.`
    : isLoading
      ? 'Loading recitation'
      : isPlaying
        ? 'Playing recitation'
        : ''

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size={showLabel ? 'default' : 'icon'}
        onClick={togglePlay}
        aria-disabled={isLoading || undefined}
        aria-busy={isLoading || undefined}
        className={cn(
          targetClasses,
          showLabel && 'gap-2 px-3',
          hasError && 'text-destructive',
          className
        )}
        title={hasError ? `${label}: ${errorReason}` : label}
        aria-label={label}
      >
        {isLoading ? (
          <>
            {/* Animated spinner for motion; static indicator under reduced-motion */}
            <Loader2
              className="h-4 w-4 animate-spin motion-reduce:hidden"
              aria-hidden="true"
            />
            <Loader
              className="hidden h-4 w-4 motion-reduce:block"
              aria-hidden="true"
            />
          </>
        ) : hasError ? (
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        ) : isPlaying ? (
          <Pause className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Play className="h-4 w-4" aria-hidden="true" />
        )}
        {showLabel ? (
          <span aria-hidden="true">{visibleText}</span>
        ) : (
          <span className="sr-only">{label}</span>
        )}
      </Button>
      <span role="status" aria-live="polite" className="sr-only">
        {status}
      </span>
    </>
  )
}
