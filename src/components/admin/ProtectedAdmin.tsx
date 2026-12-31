/**
 * Protected admin wrapper component
 * Shows content only if user is an admin
 * Signed-out users are offered sign-in; signed-in non-admins see a neutral notice
 */
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LoginModal } from '@/components/auth/LoginModal'
import { useAdmin } from '@/hooks/useAdmin'
import { useAuth } from '@/hooks/useAuth'

interface ProtectedAdminProps {
  children: React.ReactNode
}

/**
 * Wrapper component for admin-only features
 *
 * @example
 * <ProtectedAdmin>
 *   <AdminDashboard />
 * </ProtectedAdmin>
 */
export function ProtectedAdmin({ children }: ProtectedAdminProps) {
  const { isAdmin, loading } = useAdmin()
  const { user } = useAuth()
  const [showLogin, setShowLogin] = useState(false)

  if (loading) {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center" role="status">
        <div className="text-center">
          <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]" aria-hidden="true" />
          <p className="type-body-secondary text-text-secondary">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center px-4">
        <div className="max-w-md text-center">
          <Lock className="mx-auto mb-4 size-8 text-text-secondary" aria-hidden="true" />
          <h1 className="type-page-title mx-auto mb-2 text-text-primary">Admin area</h1>
          <p className="type-body-secondary mb-6 text-text-secondary">
            {user
              ? 'This area is not available for your account.'
              : 'Sign in with an administrator account to continue.'}
          </p>
          {user ? (
            <Button asChild>
              <Link href="/">Return to Home</Link>
            </Button>
          ) : (
            <>
              <Button onClick={() => setShowLogin(true)}>Sign in</Button>
              <LoginModal open={showLogin} onOpenChange={setShowLogin} />
            </>
          )}
        </div>
      </div>
    )
  }

  return <>{children}</>
}
