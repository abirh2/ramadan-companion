import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Halal Food Nearby' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
