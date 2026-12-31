import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Prayer Times' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
