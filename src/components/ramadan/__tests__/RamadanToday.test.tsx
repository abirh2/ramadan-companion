/**
 * @jest-environment jsdom
 */
process.env.TZ = 'America/New_York'
import { fireEvent, render, screen } from '@testing-library/react'
import { RamadanToday } from '../RamadanToday'
import { AuthContext } from '@/components/auth/AuthProvider'
import type { AuthContextType } from '@/types/auth.types'

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => '/ramadan' }))

const auth = { user: null, session: null, profile: null, loading: false } as unknown as AuthContextType
// praytime checks `date.constructor === Date`, so "now" comes from a Date subclass, not fake timers.
const RealDate = Date
const fixedNow = RealDate.parse('2026-02-20T12:00:00-05:00') // Ramadan 1447, day 3
class FixedDate extends RealDate {
  constructor(...args: [] | [number | string | Date] | [number, number, number?, number?, number?, number?, number?]) {
    if (args.length === 0) super(fixedNow)
    else super(...(args as ConstructorParameters<typeof Date>))
  }
  static now() { return fixedNow }
}

beforeEach(() => {
  global.Date = FixedDate as unknown as DateConstructor
  localStorage.clear()
  localStorage.setItem('calculation_method', '2')
  localStorage.setItem('location_lat', '40.7128')
  localStorage.setItem('location_lng', '-74.006')
  localStorage.setItem('location_city', 'New York, United States')
})
afterEach(() => { global.Date = RealDate })

it('pages the timetable in groups of 10 days', () => {
  render(<AuthContext.Provider value={auth}><RamadanToday /></AuthContext.Provider>)
  expect(screen.getByText('Days 1 to 10')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Previous 10 days' })).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: 'Next 10 days' }))
  expect(screen.getByText('Days 11 to 20')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Next 10 days' }))
  expect(screen.getByText('Days 21 to 30')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Next 10 days' })).toBeDisabled()
  expect(screen.getAllByRole('button', { name: /^Day \d+,/ })).toHaveLength(10)
  fireEvent.click(screen.getByRole('button', { name: 'Previous 10 days' }))
  expect(screen.getByText('Days 11 to 20')).toBeInTheDocument()
})
