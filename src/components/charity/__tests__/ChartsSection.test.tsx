import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChartsSection } from '../ChartsSection'
import type { DonationWithConversion } from '@/types/donation.types'

jest.mock('recharts', () => {
  const Stub = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
  return new Proxy({}, { get: () => Stub })
})

const donation = (date: string, type: string, convertedAmount: number) =>
  ({ id: date + type, date, type, convertedAmount, amount: convertedAmount, currency: 'USD' }) as unknown as DonationWithConversion

describe('ChartsSection', () => {
  it('summarises the data and offers a table alternative', async () => {
    render(
      <ChartsSection
        preferredCurrency="USD"
        donations={[donation('2025-01-10', 'zakat', 300), donation('2025-02-10', 'sadaqah', 100)]}
      />,
    )
    expect(screen.getByText(/Zakat is the largest type at 75%/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'View as table' }))
    expect(screen.getByRole('table', { name: 'Giving by type' })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Giving by month' })).toBeInTheDocument()
  })
})
