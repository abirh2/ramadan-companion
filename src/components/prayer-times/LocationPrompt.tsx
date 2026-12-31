'use client'
import { useState } from 'react'
import { LocateFixed, MapPin, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { geocodeCity, requestGeolocation } from '@/lib/location'
import type { GeocodingResult, LocationData } from '@/types/ramadan.types'
import { cn } from '@/lib/utils'

interface LocationPromptProps {
  onSelect: (lat: number, lng: number, city: string, type: LocationData['type']) => Promise<void>
  /** `feature` sits on the dark home card; `default` sits on a normal surface. */
  tone?: 'feature' | 'default'
}

/** Shown when no location is known. Prayer times are never guessed. */
export function LocationPrompt({ onSelect, tone = 'default' }: LocationPromptProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GeocodingResult[]>([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const feature = tone === 'feature'

  const useMyLocation = async () => {
    setBusy(true)
    setMessage(null)
    const geo = await requestGeolocation()
    if (geo) await onSelect(geo.lat, geo.lng, geo.city, 'detected')
    else setMessage('We could not get your location. Allow location access in your browser or device settings, or search for a city.')
    setBusy(false)
  }

  const search = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    setBusy(true)
    setMessage(null)
    const found = await geocodeCity(query.trim())
    setResults(found)
    if (found.length === 0) setMessage('No cities found. Try a different search.')
    setBusy(false)
  }

  const pick = async (r: GeocodingResult) => {
    setBusy(true)
    await onSelect(r.lat, r.lng, r.displayName, 'selected')
    setBusy(false)
  }

  return (
    <section
      className={cn('p-6', feature ? 'surface-feature min-h-72' : 'surface-grouped')}
      aria-labelledby="location-prompt-heading"
    >
      <MapPin className={cn('size-5', feature ? 'text-surface-feature-muted' : 'text-text-tertiary')} aria-hidden="true" />
      <h2
        id="location-prompt-heading"
        className={cn('type-section-title mt-4', feature ? 'text-surface-feature-foreground' : 'text-text-primary')}
      >
        Set your location
      </h2>
      <p className={cn('type-body-secondary mt-2 max-w-[44ch]', feature ? 'text-surface-feature-muted' : 'text-text-secondary')}>
        Prayer times depend on where you are. Your location stays on your device.
      </p>
      <Button
        onClick={useMyLocation}
        disabled={busy}
        variant={feature ? 'secondary' : 'default'}
        className={cn('mt-5 min-h-touch', feature && 'bg-surface-feature-foreground text-surface-feature hover:bg-surface-feature-foreground/90')}
      >
        <LocateFixed className="size-4" aria-hidden="true" />
        Use my location
      </Button>
      <form onSubmit={search} className="mt-4 flex gap-2" role="search">
        <label htmlFor="location-prompt-city" className="sr-only">Search for a city</label>
        <Input
          id="location-prompt-city"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a city"
          autoComplete="off"
        />
        <Button type="submit" variant="outline" disabled={busy || !query.trim()} className={cn('min-h-touch shrink-0', feature && 'border-white/40 bg-transparent text-surface-feature-foreground hover:bg-white/10 hover:text-surface-feature-foreground')} aria-label="Search">
          <Search className="size-4" aria-hidden="true" />
        </Button>
      </form>
      <p role="status" className={cn('type-caption mt-2', feature ? 'text-surface-feature-muted' : 'text-text-secondary', !message && 'sr-only')}>
        {message}
      </p>
      {results.length > 0 && (
        <ul className="mt-2 space-y-1">
          {results.map((r) => (
            <li key={`${r.lat},${r.lng}`}>
              <button
                type="button"
                onClick={() => pick(r)}
                disabled={busy}
                className={cn(
                  'type-body-secondary min-h-touch w-full rounded-control px-3 text-left',
                  feature ? 'bg-white/10 text-surface-feature-foreground hover:bg-white/15' : 'bg-surface-primary text-text-primary hover:bg-surface-elevated',
                )}
              >
                {r.displayName}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
