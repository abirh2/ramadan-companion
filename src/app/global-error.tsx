'use client'

import { useEffect } from 'react'

// Replaces the root layout, so it carries its own html/body and inline colours.
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#f9f5ec', color: '#1d1a14' }}>
        <main style={{ maxWidth: 480, margin: '0 auto', padding: '4rem 1rem' }}>
          <h1 style={{ fontSize: '1.75rem', lineHeight: 1.2 }}>Something went wrong</h1>
          <p style={{ lineHeight: 1.6 }}>The app could not load. Your saved data is safe. Try again.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ minHeight: 44, padding: '0 1.25rem', border: 0, borderRadius: 12, background: '#0f3d3a', color: '#fff', font: 'inherit', fontWeight: 600 }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  )
}
