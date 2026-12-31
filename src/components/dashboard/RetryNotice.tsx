'use client'
import { useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'

const subscribe = (cb: () => void) => {
  window.addEventListener('online', cb)
  window.addEventListener('offline', cb)
  return () => {
    window.removeEventListener('online', cb)
    window.removeEventListener('offline', cb)
  }
}

/** Error block with a retry action. Names "offline" when the browser reports it. */
export function RetryNotice({ title, onRetry, className = '' }: { title: string; onRetry: () => void; className?: string }) {
  const offline = useSyncExternalStore(subscribe, () => !navigator.onLine, () => false)
  return (
    <div className={`rounded-grouped bg-destructive-muted p-4 ${className}`} role="alert">
      <p className="type-body font-medium text-text-primary">{title}</p>
      <p className="type-caption mt-1 text-text-secondary">
        {offline ? 'You are offline. Reconnect, then try again.' : 'Check your connection and try again.'}
      </p>
      <Button type="button" variant="outline" onClick={onRetry} className="mt-3">
        Try again
      </Button>
    </div>
  )
}
