import { useAuth0 } from '@auth0/auth0-react'
import { Link, Outlet } from 'react-router'

const navLink = 'text-lg text-ink'

export default function Layout() {
  const { logout } = useAuth0()

  return (
    <div className="flex min-h-screen flex-col bg-cream font-sans text-ink antialiased">
      <header className="site-header flex items-center justify-between gap-6 border-b border-gold/60 px-8 py-6">
        <Link to="/shelf" className="font-display text-3xl font-bold leading-none">
          Booki
        </Link>
        <nav className="site-nav flex shrink-0 items-center gap-6">
          <Link to="/shelf" className={navLink}>
            Shelf
          </Link>
          <Link to="/books/new" className={navLink}>
            Add Book
          </Link>
          <button
            type="button"
            className={navLink}
            onClick={() =>
              logout({ logoutParams: { returnTo: window.location.origin } })
            }
          >
            Log off
          </button>
        </nav>
      </header>

      <main className="site-main flex-1 px-8 pb-20 pt-16">
        <Outlet />
      </main>

      <footer className="border-t border-gold px-8 py-4">
        <p className="font-display text-lg">Booki</p>
      </footer>
    </div>
  )
}
