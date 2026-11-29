'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { formatCurrency } from '@/lib/currency'
import type { DonationWithConversion } from '@/types/donation.types'
import type { CurrencyCode } from '@/types/currency.types'

interface ChartsSectionProps {
  donations: DonationWithConversion[]
  preferredCurrency: CurrencyCode
}

export function ChartsSection({ donations, preferredCurrency }: ChartsSectionProps) {
  const [showTable, setShowTable] = useState(false)
  if (donations.length === 0) {
    return (
      <Card className="rounded-xl">
        <CardContent className="p-12 text-center">
          <p className="text-muted-foreground">
            Add donations to see charts and insights about your giving patterns
          </p>
        </CardContent>
      </Card>
    )
  }

  // Prepare data for charts
  const monthlyData = prepareMonthlyData(donations)
  const typeData = prepareTypeData(donations)
  const money = (n: number) => formatCurrency(n, preferredCurrency)
  const typeTotal = typeData.reduce((sum, d) => sum + d.value, 0)
  const topMonth = monthlyData.reduce((a, b) => (b.amount > a.amount ? b : a))
  const topType = typeData.reduce((a, b) => (b.value > a.value ? b : a))
  const summary = `You gave ${money(typeTotal)} across ${monthlyData.length} ${monthlyData.length === 1 ? 'month' : 'months'}. Your highest month was ${topMonth.month} at ${money(topMonth.amount)}. ${topType.name} is the largest type at ${Math.round((topType.value / typeTotal) * 100)}% of the total.`

  return (
    <div className="space-y-6">
      {/* Currency Note */}
      <p className="type-caption text-muted-foreground text-center">
        All amounts shown in {preferredCurrency}
      </p>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="type-body-secondary text-text-secondary">{summary}</p>
        <Button variant="outline" className="shrink-0" aria-pressed={showTable} onClick={() => setShowTable((v) => !v)}>
          {showTable ? 'View as charts' : 'View as table'}
        </Button>
      </div>
      {showTable ? (
        <Card className="rounded-xl">
          <CardContent className="space-y-6 p-5">
            <table className="w-full text-left text-sm">
              <caption className="type-label mb-2 text-left text-text-primary">Giving by month</caption>
              <thead><tr><th scope="col" className="py-1">Month</th><th scope="col" className="py-1 text-right">Total</th></tr></thead>
              <tbody>
                {monthlyData.map((m) => (
                  <tr key={m.sortKey} className="border-t border-border-subtle">
                    <th scope="row" className="py-1 font-normal">{m.month}</th>
                    <td className="py-1 text-right tabular-nums">{money(m.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <table className="w-full text-left text-sm">
              <caption className="type-label mb-2 text-left text-text-primary">Giving by type</caption>
              <thead><tr><th scope="col" className="py-1">Type</th><th scope="col" className="py-1 text-right">Total</th><th scope="col" className="py-1 text-right">Share</th></tr></thead>
              <tbody>
                {typeData.map((t) => (
                  <tr key={t.name} className="border-t border-border-subtle">
                    <th scope="row" className="py-1 font-normal">{t.name}</th>
                    <td className="py-1 text-right tabular-nums">{money(t.value)}</td>
                    <td className="py-1 text-right tabular-nums">{Math.round((t.value / typeTotal) * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : (
        <>
      {/* Line Chart - Monthly Trends */}
      <Card className="rounded-xl">
        <CardHeader>
          <CardTitle className="text-lg">Monthly Donation Trends</CardTitle>
        </CardHeader>
        <CardContent role="img" aria-label={`Line chart of monthly giving totals. ${summary}`}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="month"
                className="type-caption"
                tick={{ fill: 'var(--muted-foreground)' }}
              />
              <YAxis
                className="type-caption"
                tick={{ fill: 'var(--muted-foreground)' }}
                tickFormatter={(value) => formatCurrency(value, preferredCurrency).replace(/\.\d+$/, '')}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--background)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                }}
                formatter={(value: number | undefined) => [formatCurrency(value ?? 0, preferredCurrency), 'Amount']}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="var(--primary)"
                strokeWidth={2}
                name="Monthly Total"
                dot={{ fill: 'var(--primary)', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart - Monthly Comparison */}
        <Card className="rounded-xl">
          <CardHeader>
            <CardTitle className="text-lg">Last 12 Months</CardTitle>
          </CardHeader>
          <CardContent role="img" aria-label={`Bar chart of giving for the last 12 months. ${summary}`}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData.slice(-12)}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="month"
                  className="type-caption"
                  tick={{ fill: 'var(--muted-foreground)' }}
                />
                <YAxis
                  className="type-caption"
                  tick={{ fill: 'var(--muted-foreground)' }}
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--background)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number | undefined) => [`$${value?.toFixed(2) ?? 0}`, 'Amount']}
                />
                <Bar dataKey="amount" fill="var(--primary)" name="Monthly Total" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie Chart - Donation Types */}
        <Card className="rounded-xl">
          <CardHeader>
            <CardTitle className="text-lg">Breakdown by Type</CardTitle>
          </CardHeader>
          <CardContent role="img" aria-label={`Pie chart of giving by type. ${summary}`}>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={typeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomLabel}
                  outerRadius={100}
                  fill="var(--teal)"
                  dataKey="value"
                >
                  {typeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--background)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number | undefined) => `$${value?.toFixed(2) ?? 0}`}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
        </>
      )}
    </div>
  )
}

// Helper function to prepare monthly data
function prepareMonthlyData(donations: DonationWithConversion[]) {
  const monthlyMap = new Map<string, number>()

  donations.forEach((donation) => {
    const date = new Date(donation.date)
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

    const current = monthlyMap.get(monthKey) || 0
    monthlyMap.set(monthKey, current + Number(donation.convertedAmount))
  })

  // Convert to array and sort by date
  const monthlyArray = Array.from(monthlyMap.entries())
    .map(([key, amount]) => {
      const [year, month] = key.split('-')
      const date = new Date(parseInt(year), parseInt(month) - 1)
      const monthLabel = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        year: '2-digit',
      }).format(date)
      return {
        month: monthLabel,
        amount: parseFloat(amount.toFixed(2)),
        sortKey: key,
      }
    })
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))

  return monthlyArray
}

// Helper function to prepare type data
function prepareTypeData(donations: DonationWithConversion[]) {
  const typeMap = new Map<string, number>([
    ['zakat', 0],
    ['sadaqah', 0],
    ['other', 0],
  ])

  donations.forEach((donation) => {
    const current = typeMap.get(donation.type) || 0
    typeMap.set(donation.type, current + Number(donation.convertedAmount))
  })

  const colors: Record<string, string> = {
    zakat: 'var(--success)',
    sadaqah: 'var(--teal)',
    other: 'var(--text-tertiary)',
  }

  return Array.from(typeMap.entries())
    .filter(([, value]) => value > 0)
    .map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value: parseFloat(value.toFixed(2)),
      color: colors[name] || 'var(--text-tertiary)',
    }))
}

// Custom label renderer for pie chart
function renderCustomLabel(entry: { name?: string; percent?: number }) {
  if (!entry.name || entry.percent === undefined) return ''
  const percent = (entry.percent * 100).toFixed(0)
  return `${entry.name} ${percent}%`
}
