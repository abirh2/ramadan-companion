'use client'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { X } from 'lucide-react'
const HIDE_AFTER_MS = 8000
// Shown once after /privacy/delete-account redirects here with ?accountDeleted=1.
export function AccountDeletedNotice() {
  const searchParams = useSearchParams()
  const [dismissed, setDismissed] = useState(false)
  const visible = searchParams.get('accountDeleted') === '1' && !dismissed
  // Drop the flag only when hiding, so the banner survives the URL change.
  const hide = useCallback(() => {
    setDismissed(true)
    window.history.replaceState(null, '', window.location.pathname)
  }, [])
  useEffect(() => {
    if (!visible) return
    const timer = setTimeout(hide, HIDE_AFTER_MS)
    return () => clearTimeout(timer)
  }, [visible, hide])
  if (!visible) return null
  return (
    <div role="status" className="flex items-start gap-3 rounded-surface border border-border-subtle bg-surface-primary p-4">
      <p className="type-body-secondary flex-1 text-text-primary">Your account and cloud data are deleted.</p>
      <button type="button" onClick={hide} aria-label="Dismiss" className="-m-2 flex size-11 shrink-0 items-center justify-center text-text-secondary">
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}
