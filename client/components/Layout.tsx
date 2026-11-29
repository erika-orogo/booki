import { useAuth0 } from '@auth0/auth0-react'
import { Link, Outlet } from 'react-router'

const navLink =
  'text-[22px] tracking-[0.02em] text-[#2b2724] transition-colors hover:text-[#6d28d9]'

export default function Layout() {
  const { logout } = useAuth0()

  return (
    <div className="flex min-h-screen flex-col bg-cream font-sans text-[#1c1a17] antialiased">
      <header className="flex items-center justify-between gap-6 px-11 pb-[60px] pt-6">
        <Link
          to="/shelf"
          className="block font-display text-[40px] font-bold uppercase leading-none tracking-[0.14em]"
        >
          Booki
        </Link>
        <nav className="flex shrink-0 items-center gap-8">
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

      <main className="flex-1 px-11 pb-20">
        <Outlet />
      </main>

      <footer className="border-t border-[#2b2724] px-11 py-3">
        <p className="text-sm font-semibold uppercase tracking-[0.14em]">
          Booki
        </p>
      </footer>
    </div>
  )
}
