import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Quran and Hadith' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
