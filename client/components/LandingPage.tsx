import { useAuth0 } from '@auth0/auth0-react'

export default function LandingPage() {
  const { loginWithRedirect, isLoading } = useAuth0()

  async function handleSignUp() {
    await loginWithRedirect({
      authorizationParams: {
        screen_hint: 'signup',
        prompt: 'login',
      },
    })
  }

  async function handleLogin() {
    await loginWithRedirect({
      authorizationParams: {
        prompt: 'login',
      },
    })
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream font-sans text-ink antialiased">
      <header className="flex items-center justify-between gap-6 border-b border-gold/60 px-8 py-6">
        <p className="font-display text-3xl font-bold leading-none">Booki</p>
        <nav className="flex shrink-0 items-center gap-6 text-lg">
          <button
            type="button"
            onClick={handleLogin}
            disabled={isLoading}
            className="disabled:opacity-50"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={handleSignUp}
            disabled={isLoading}
            className="rounded-full bg-terra px-5 py-2 text-cream disabled:opacity-50"
          >
            Sign up
          </button>
        </nav>
      </header>

      <main className="flex flex-1 items-center px-8">
        <div className="w-full max-w-4xl">
          <h1 className="font-display text-[44px] leading-[1.05] md:text-[56px] lg:text-[68px]">
            A home for all your books.
          </h1>
          <p className="mt-5 max-w-3xl text-xl leading-snug md:text-2xl lg:text-[30px]">
            {
              'Books you own, stories you\u2019ve loved, and adventures yet to come.'
            }
          </p>
        </div>
      </main>

      <footer className="border-t border-gold px-8 py-4">
        <p className="font-display text-lg">Booki</p>
      </footer>
    </div>
  )
}
