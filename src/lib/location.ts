import type { LocationData, GeocodingResult } from '@/types/ramadan.types'
import type { Profile } from '@/types/auth.types'
import { createClient } from '@/lib/supabase/client'
import { Capacitor } from '@capacitor/core'
import { Geolocation } from '@capacitor/geolocation'

// Default fallback location - Mecca, Saudi Arabia
export const MECCA_COORDS: LocationData = {
  lat: 21.4225,
  lng: 39.8262,
  city: 'Mecca, Saudi Arabia',
  type: 'default',
}

/**
 * Request geolocation using platform-appropriate API
 * - Native apps: Uses Capacitor Geolocation plugin with explicit permission flow
 * - Browser/PWA: Uses navigator.geolocation API
 */
export async function requestGeolocation(): Promise<LocationData | null> {
  return (await requestGeolocationWithReason()).location
}

export type GeolocationFailure = 'denied' | 'unavailable'
export interface GeolocationResult {
  location: LocationData | null
  /** Set when `location` is null, so the UI can tell "turn on permission" from "no signal". */
  reason?: GeolocationFailure
}

export async function requestGeolocationWithReason(): Promise<GeolocationResult> {
  return Capacitor.isNativePlatform() ? requestGeolocationNative() : requestGeolocationBrowser()
}

/** User-facing copy for a failed location request. */
export function geolocationFailureMessage(reason: GeolocationFailure = 'unavailable'): string {
  return reason === 'denied'
    ? 'Location access is off. Allow it in Settings or search for a city.'
    : 'Could not find your position. Try again or search for a city.'
}

/** True when location permission is already granted, so detecting needs no prompt. */
export async function isGeolocationGranted(): Promise<boolean> {
  try {
    if (Capacitor.isNativePlatform()) {
      return (await Geolocation.checkPermissions()).location === 'granted'
    }
    if (typeof navigator === 'undefined' || !navigator.permissions) return false
    return (await navigator.permissions.query({ name: 'geolocation' })).state === 'granted'
  } catch {
    return false
  }
}

/**
 * Native geolocation using Capacitor plugin
 * Handles explicit permission request flow required by mobile platforms
 */
async function requestGeolocationNative(): Promise<GeolocationResult> {
  try {
    // Check current permission status
    const permission = await Geolocation.checkPermissions()
    
    // Request permission if not already granted
    if (permission.location !== 'granted') {
      const requestResult = await Geolocation.requestPermissions()
      if (requestResult.location !== 'granted') {
        console.error('Geolocation permission denied')
        return { location: null, reason: 'denied' }
      }
    }

    // Get current position
    const position = await Geolocation.getCurrentPosition({
      timeout: 10000,
      maximumAge: 300000, // Cache for 5 minutes
      enableHighAccuracy: true,
    })

    const lat = position.coords.latitude
    const lng = position.coords.longitude

    // Try to reverse geocode to get city name
    const city = await reverseGeocode(lat, lng)

    return {
      location: {
        lat,
        lng,
        city: city || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        type: 'detected',
      },
    }
  } catch (error) {
    console.error('Geolocation error:', error)
    return { location: null, reason: 'unavailable' }
  }
}

/**
 * Browser geolocation using navigator.geolocation API
 * Used for PWA and web browser contexts
 */
async function requestGeolocationBrowser(): Promise<GeolocationResult> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    console.error('Geolocation is not supported by this browser')
    return { location: null, reason: 'unavailable' }
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude

        // Try to reverse geocode to get city name
        const city = await reverseGeocode(lat, lng)

        resolve({
          location: {
            lat,
            lng,
            city: city || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
            type: 'detected',
          },
        })
      },
      (error) => {
        console.error('Geolocation error:', error.message)
        resolve({ location: null, reason: error.code === 1 ? 'denied' : 'unavailable' })
      },
      {
        timeout: 10000,
        maximumAge: 300000, // Cache for 5 minutes
      }
    )
  })
}

// Reverse geocode: convert coordinates to city name via server-side API route
// (Nominatim requires a custom User-Agent which browsers cannot set client-side)
export async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  try {
    const response = await fetch(
      `/api/geocode/reverse?lat=${lat}&lng=${lng}`,
      { signal: AbortSignal.timeout(10000) }
    )

    if (!response.ok) {
      throw new Error(`Geocode API error: ${response.status}`)
    }

    const data = await response.json()
    return data.city || null
  } catch (error) {
    console.error('Reverse geocoding error:', error)
    return null
  }
}

// Geocode city name to coordinates via server-side API route
// (Nominatim requires a custom User-Agent which browsers cannot set client-side)
export async function geocodeCity(cityName: string): Promise<GeocodingResult[]> {
  try {
    const response = await fetch(
      `/api/geocode/search?q=${encodeURIComponent(cityName)}`,
      { signal: AbortSignal.timeout(10000) }
    )

    if (!response.ok) {
      throw new Error(`Geocode API error: ${response.status}`)
    }

    const data = await response.json()
    return data.results || []
  } catch (error) {
    console.error('Geocoding error:', error)
    return []
  }
}

// Get stored location from localStorage
export function getStoredLocation(): LocationData | null {
  if (typeof window === 'undefined') return null

  try {
    const lat = localStorage.getItem('location_lat')
    const lng = localStorage.getItem('location_lng')
    const city = localStorage.getItem('location_city')
    const type = localStorage.getItem('location_type') as LocationData['type'] | null

    if (lat && lng) {
      return {
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        city: city || `${lat}, ${lng}`,
        type: type || 'selected',
      }
    }
  } catch (error) {
    console.error('Error reading location from localStorage:', error)
  }

  return null
}

// Get user location with fallback chain: profile → localStorage → null
export function getUserLocation(profile?: Profile | null): LocationData | null {
  // Priority 1: Profile (if authenticated and location is set)
  if (profile?.location_lat && profile?.location_lng) {
    return {
      lat: profile.location_lat,
      lng: profile.location_lng,
      city: profile.location_city || `${profile.location_lat.toFixed(4)}, ${profile.location_lng.toFixed(4)}`,
      type: profile.location_type === 'coords' ? 'detected' : 'selected',
    }
  }

  // Priority 2: localStorage
  const storedLocation = getStoredLocation()
  if (storedLocation) {
    return storedLocation
  }

  // No location found - caller should request geolocation or use default
  return null
}

// Save location to localStorage and optionally to Supabase profile
export async function saveLocationToStorage(
  lat: number,
  lng: number,
  city: string,
  type: LocationData['type'] = 'selected'
): Promise<void> {
  // Save to localStorage
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('location_lat', lat.toString())
      localStorage.setItem('location_lng', lng.toString())
      localStorage.setItem('location_city', city)
      localStorage.setItem('location_type', type)
    } catch (error) {
      console.error('Error saving location to localStorage:', error)
    }
  }

  // Save to Supabase profile if authenticated
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { error } = await supabase
        .from('profiles')
        .update({
          location_lat: lat,
          location_lng: lng,
          location_city: city,
          location_type: type === 'detected' ? 'coords' : 'coords',
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (error) {
        console.error('Error saving location to profile:', error)
      }
    }
  } catch (error) {
    console.error('Error updating profile with location:', error)
  }
}

// Validate coordinates
export function isValidCoordinates(lat: number, lng: number): boolean {
  return !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180
}

/**
 * Calculate the great-circle distance between two coordinates using the Haversine formula.
 * Returns distance in kilometres.
 */
export function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371 // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180)
  const dLng = (lng2 - lng1) * (Math.PI / 180)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/**
 * Silently obtain the device's current position for background auto-location checks.
 *
 * Key differences from requestGeolocation():
 * - Does NOT prompt for permissions — returns null if permission was not previously granted
 * - Uses low accuracy and accepts a 30-minute cached position to minimise battery impact
 * - Intended for periodic travel-detection checks, not first-time setup
 */
export async function getLocationSilently(): Promise<LocationData | null> {
  if (Capacitor.isNativePlatform()) {
    try {
      // Only proceed if permission was already granted — never prompt during background check
      const permission = await Geolocation.checkPermissions()
      if (permission.location !== 'granted') return null

      const position = await Geolocation.getCurrentPosition({
        timeout: 8000,
        maximumAge: 1800000, // Accept a position cached up to 30 minutes
        enableHighAccuracy: false,
      })

      const lat = position.coords.latitude
      const lng = position.coords.longitude
      const city = await reverseGeocode(lat, lng)

      return {
        lat,
        lng,
        city: city || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        type: 'detected',
      }
    } catch {
      return null
    }
  } else {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return null

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude
          const lng = position.coords.longitude
          const city = await reverseGeocode(lat, lng)
          resolve({
            lat,
            lng,
            city: city || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
            type: 'detected',
          })
        },
        () => resolve(null), // Permission denied or unavailable — silent fail
        {
          timeout: 8000,
          maximumAge: 1800000, // Accept a position cached up to 30 minutes
          enableHighAccuracy: false,
        }
      )
    })
  }
}

