import { useSyncExternalStore } from 'react'

const QUERY = '(min-width: 768px)'
const listeners = new Set<() => void>()
let mql: MediaQueryList | null = null

const notify = () => listeners.forEach((l) => l())

// One shared media query listener for every consumer (a surah mounts hundreds).
function subscribe(listener: () => void) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
  if (!mql) {
    mql = window.matchMedia(QUERY)
    mql.addEventListener('change', notify)
  }
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0 && mql) {
      mql.removeEventListener('change', notify)
      mql = null
    }
  }
}

const getSnapshot = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? (mql ?? window.matchMedia(QUERY)).matches
    : false

/** True at tablet/desktop width. Presentation-only: picks Dialog vs bottom Sheet. */
export function useIsDesktop() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}
