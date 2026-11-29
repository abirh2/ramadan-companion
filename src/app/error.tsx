'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import { StatusScreen, statusPrimaryAction, statusSecondaryAction } from '@/components/StatusScreen'

export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <StatusScreen
      title="Something went wrong"
      description="This page could not load. Your saved data is safe. Try again, or go back to Home."
    >
      <button type="button" onClick={() => retry()} className={statusPrimaryAction}>Try again</button>
      <Link href="/" className={statusSecondaryAction}>Go to Home</Link>
    </StatusScreen>
  )
}
