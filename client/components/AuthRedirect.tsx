import { useEffect, useRef, useState } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { useNavigate } from 'react-router'
import { saveUser } from '../apis/users.ts'

export default function AuthRedirect() {
  const { isLoading, isAuthenticated, user, getAccessTokenSilently } =
    useAuth0()

  const navigate = useNavigate()
  const started = useRef(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isLoading || started.current) return

    if (!isAuthenticated) {
      navigate('/', { replace: true })
      return
    }

    if (!user) return

    started.current = true

    async function finishAuthentication() {
      try {
        if (!user?.email) {
          throw new Error('User email is missing')
        }

        const token = await getAccessTokenSilently()

        if (!token) {
          throw new Error('Access token is missing')
        }

        await saveUser(
          {
            name: user.name || user.nickname || user.email,
            email: user.email,
          },
          token,
        )

        // WE MAY NEED TO CHANGE ROUTE NAME LATER.
        navigate('/shelf', { replace: true })
      } catch (err) {
        console.error('Authentication failed:', err)
        started.current = false
        setError('Unable to finish authentication. Please try again.')
      }
    }

    void finishAuthentication()
  }, [isLoading, isAuthenticated, user, getAccessTokenSilently, navigate])

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream font-sans text-xl text-ink">
        <p role="alert">{error}</p>
        <button type="button" className="text-terra" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    )
  }

  return (
    <p className="flex min-h-screen items-center justify-center bg-cream font-sans text-xl text-ink">
      Setting up your account...
    </p>
  )
}
