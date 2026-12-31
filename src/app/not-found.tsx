import type { Metadata } from 'next'
import Link from 'next/link'
import { StatusScreen, statusPrimaryAction, statusSecondaryAction } from '@/components/StatusScreen'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <StatusScreen
      title="We could not find that page"
      description="The link is wrong or the page moved. Your prayer times and the rest of the app are one tap away."
    >
      <Link href="/" className={statusPrimaryAction}>Home</Link>
      <Link href="/times" className={statusSecondaryAction}>Prayer times</Link>
    </StatusScreen>
  )
}
