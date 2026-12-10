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
      <header className="flex items-center justify-between gap-6 border-b border-gold/60 bg-cream px-8 py-6">
        <p className="font-display text-3xl font-bold leading-none">Booki</p>
        <nav className="flex shrink-0 items-center gap-6 text-lg">
          <button
            type="button"
            onClick={handleLogin}
            disabled={isLoading}
            className="rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-50"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={handleSignUp}
            disabled={isLoading}
            // Darker than terra so cream text clears 4.5:1.
            className="rounded-full bg-[#9A4E3C] px-5 py-2 text-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-50"
          >
            Sign up
          </button>
        </nav>
      </header>

      <main className="relative">
        <img
          src="/landing-extended.webp"
          alt="A garden of books under an arch"
          className="block w-full"
        />
        <div className="absolute inset-x-0 top-0 px-[4vw] pt-[3.5vw] text-center">
          <h1 className="whitespace-nowrap font-display text-[5.4vw] leading-tight [text-shadow:0_0_2px_#F8E7C0,0_1px_1px_#6B4125]">
            Home for your books
          </h1>
          <p className="mt-[1.4vw] text-[2.5vw] leading-snug [text-shadow:0_0_2px_#F8E7C0,0_1px_1px_#6B4125]">
            Books you own, stories you've loved,
            <br />
            and adventures yet to come.
          </p>
        </div>
      </main>

      <footer className="border-t border-gold bg-cream px-8 py-4">
        <p className="font-display text-lg">Booki</p>
      </footer>
    </div>
  )
}
