import { useAuth0 } from '@auth0/auth0-react'
import { Navigate } from 'react-router'

import LandingPage from './LandingPage.tsx'

export default function LandingRedirect() {
  const { isAuthenticated, isLoading } = useAuth0()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream font-sans text-xl text-ink">
        <p>Loading Booki...</p>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/shelf" replace />
  }

  return <LandingPage />
}
