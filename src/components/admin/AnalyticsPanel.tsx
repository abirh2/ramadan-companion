/**
 * Analytics panel for admin dashboard
 * Displays system metrics and feedback statistics
 */

'use client'

import { useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAnalytics } from '@/hooks/useAnalytics'
import { Users, MessageSquare, AlertCircle, TrendingUp } from 'lucide-react'

/**
 * Analytics dashboard panel
 * Shows user counts and feedback metrics
 */
export function AnalyticsPanel() {
  const { totalUsers, feedbackMetrics, loading, refreshAll } = useAnalytics()

  useEffect(() => {
    refreshAll()
  }, [refreshAll])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12" role="status">
        <div className="text-center">
          <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]" />
          <p className="text-sm text-text-secondary">Loading analytics...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Key metrics */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Users */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="type-feature-number">
              {totalUsers !== null ? totalUsers.toLocaleString() : 'Unavailable'}
            </div>
            <p className="text-xs text-text-secondary">Registered accounts</p>
          </CardContent>
        </Card>

        {/* Total Feedback */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Feedback</CardTitle>
            <MessageSquare className="h-4 w-4 text-text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="type-feature-number">
              {feedbackMetrics ? feedbackMetrics.total.toLocaleString() : 'Unavailable'}
            </div>
            <p className="text-xs text-text-secondary">All submissions</p>
          </CardContent>
        </Card>

        {/* Unresolved Issues */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unresolved</CardTitle>
            <AlertCircle className="h-4 w-4 text-text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="type-feature-number">
              {feedbackMetrics ? feedbackMetrics.unresolved.toLocaleString() : 'Unavailable'}
            </div>
            <p className="text-xs text-text-secondary">Need attention</p>
          </CardContent>
        </Card>

        {/* Review Rate */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reviewed share</CardTitle>
            <TrendingUp className="h-4 w-4 text-text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="type-feature-number">
              {feedbackMetrics ? `${feedbackMetrics.reviewedPercentage}%` : 'Unavailable'}
            </div>
            <p className="text-xs text-text-secondary">Feedback marked reviewed or resolved</p>
          </CardContent>
        </Card>
      </div>

    </div>
  )
}

