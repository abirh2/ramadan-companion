'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export const UNDO_WINDOW_MS = 6000

type RemoveResult = { success: boolean; error?: string }

/**
 * Delays a destructive remove for UNDO_WINDOW_MS so the user can undo it.
 * A pending remove is committed if the component unmounts (e.g. navigation).
 */
export function useUndoableRemove(remove: () => Promise<RemoveResult>, onRemoved: () => void) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const removeRef = useRef(remove)
  const onRemovedRef = useRef(onRemoved)
  useEffect(() => {
    removeRef.current = remove
    onRemovedRef.current = onRemoved
  })

  const commit = useCallback(async () => {
    timer.current = null
    const result = await removeRef.current()
    if (result.success) {
      onRemovedRef.current()
    } else {
      setPending(false)
      setError(result.error || 'Could not remove this favorite. Try again.')
    }
  }, [])

  const start = useCallback(() => {
    setError(null)
    setPending(true)
    timer.current = setTimeout(commit, UNDO_WINDOW_MS)
  }, [commit])

  const undo = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    setPending(false)
  }, [])

  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current)
        void removeRef.current()
      }
    },
    []
  )

  return { pending, error, start, undo }
}
