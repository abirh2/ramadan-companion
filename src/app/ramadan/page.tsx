import type { Metadata } from 'next'
import { RamadanToday } from '@/components/ramadan/RamadanToday'

export const metadata: Metadata = {
  title: 'Ramadan Today · Deen Companion',
  description: 'Suhoor and iftar times, a Quran reading plan, a private diary, and a printable timetable.',
}

export default function RamadanPage() {
  return <RamadanToday />
}
