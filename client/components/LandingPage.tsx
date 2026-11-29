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
    <div className="flex min-h-screen flex-col bg-cream font-sans text-[#1c1a17] antialiased">
      <header className="flex items-start justify-between gap-6 px-8 pt-10">
        <div>
          <p className="font-display text-2xl font-bold uppercase leading-none tracking-[0.14em]">
            Booki
          </p>
          <p className="font-display mt-2 text-sm italic leading-none text-[#3a342e]">
            A home for your books
          </p>
        </div>
        <nav className="flex shrink-0 items-center gap-4">
          <button
            type="button"
            onClick={handleLogin}
            disabled={isLoading}
            className="rounded-full border border-[#2b2724] px-7 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors hover:bg-[#1c1a17] hover:text-[#e9e7e4] disabled:opacity-50"
          >
            Log in
          </button>

          <button
            type="button"
            onClick={handleSignUp}
            disabled={isLoading}
            className="rounded-full border border-[#2b2724] px-7 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors hover:bg-[#1c1a17] hover:text-[#e9e7e4] disabled:opacity-50"
          >
            Sign up
          </button>
        </nav>
      </header>

      <main className="flex flex-1 items-center px-8">
        <div className="w-full max-w-4xl">
          <h1 className="font-display text-[44px] font-bold leading-[1.05] tracking-[-0.01em] md:text-[56px] lg:text-[68px]">
            A home for all your books
          </h1>
          <p className="mt-5 max-w-3xl text-xl leading-snug text-[#2b2620] md:text-2xl lg:text-[30px]">
            {
              'Books you own, stories you\u2019ve loved, and adventures yet to come.'
            }
          </p>
        </div>
      </main>

      <footer className="border-t border-[#2b2724] px-8 py-3">
        <p className="text-sm font-semibold uppercase tracking-[0.14em]">
          Booki
        </p>
      </footer>
    </div>
  )
}
