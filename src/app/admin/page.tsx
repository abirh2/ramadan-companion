/**
 * Admin Dashboard Page
 * Feedback management and system analytics for administrators
 */

'use client'

import { useState, useEffect } from 'react'
import { ProtectedAdmin } from '@/components/admin/ProtectedAdmin'
import { FeedbackTable } from '@/components/admin/FeedbackTable'
import { FeedbackFilters } from '@/components/admin/FeedbackFilters'
import { AnalyticsPanel } from '@/components/admin/AnalyticsPanel'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useFeedback } from '@/hooks/useFeedback'
import type { FeedbackFilters as Filters } from '@/types/feedback.types'
import { Shield } from 'lucide-react'
import { BackLink } from '@/components/BackLink'

/** Rendered only for admins, so feedback is never fetched for other visitors. */
function AdminDashboard() {
  const [filters, setFilters] = useState<Filters>({})
  const { feedback, loading, error, fetchAllFeedback, updateFeedback } = useFeedback()

  // Extract unique page paths for filter options
  const pageOptions = Array.from(new Set(feedback.map((item) => item.page_path))).sort()

  // Fetch feedback on mount and when filters change
  useEffect(() => {
    fetchAllFeedback(filters)
  }, [filters, fetchAllFeedback])

  return (
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="mb-6">
          <BackLink href="/" label="Home" />
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8 text-primary" aria-hidden="true" />
            <div>
              <h1 className="type-page-title text-text-primary">Admin Dashboard</h1>
              <p className="type-body-secondary mt-1 text-text-secondary">
                Manage feedback and monitor system health
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
          <Tabs defaultValue="feedback" className="space-y-6">
            <TabsList>
              <TabsTrigger value="feedback">Feedback Management</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            {/* Feedback Management Tab */}
            <TabsContent value="feedback" className="space-y-6">
              {/* Filters */}
              <FeedbackFilters
                filters={filters}
                onFiltersChange={setFilters}
                pageOptions={pageOptions}
              />

              {/* Feedback count */}
              <div className="flex items-center justify-between">
                <p className="text-sm text-text-secondary" aria-live="polite">
                  {loading ? (
                    'Loading feedback...'
                  ) : error ? (
                    <span className="text-destructive">Error: {error}</span>
                  ) : (
                    <>
                      Showing <span className="font-medium">{feedback.length}</span>{' '}
                      {feedback.length === 1 ? 'item' : 'items'}
                    </>
                  )}
                </p>
              </div>

              {/* Feedback Table */}
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]" />
                    <p className="text-sm text-muted-foreground">Loading feedback...</p>
                  </div>
                </div>
              ) : (
                <FeedbackTable feedback={feedback} onUpdate={updateFeedback} />
              )}
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics">
              <AnalyticsPanel />
            </TabsContent>
        </Tabs>
      </div>
  )
}

export default function AdminPage() {
  return (
    <ProtectedAdmin>
      <AdminDashboard />
    </ProtectedAdmin>
  )
}
