import { useAuth0 } from '@auth0/auth0-react'
import { Navigate, Outlet } from 'react-router'

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth0()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream font-sans text-xl text-ink">
        <p>Loading Booki...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
