// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router'

import LandingRedirect from '../LandingRedirect.tsx'

const mockAuth = {
  isAuthenticated: false,
  isLoading: false,
  loginWithRedirect: vi.fn(),
}

vi.mock('@auth0/auth0-react', () => ({
  useAuth0: () => mockAuth,
}))

beforeEach(() => {
  mockAuth.isAuthenticated = false
  mockAuth.isLoading = false
})

afterEach(() => {
  cleanup()
})

function renderLandingRedirect() {
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<LandingRedirect />} />
        <Route path="/shelf" element={<h1>My Shelf</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('LandingRedirect', () => {
  it('shows the landing page when the user is not logged in', () => {
    renderLandingRedirect()

    expect(
      screen.getByRole('heading', {
        name: 'A home for all your books.',
      }),
    ).toBeTruthy()
  })

  it('redirects logged-in users to the shelf', async () => {
    mockAuth.isAuthenticated = true

    renderLandingRedirect()

    expect(
      await screen.findByRole('heading', { name: 'My Shelf' }),
    ).toBeTruthy()
  })

  it('shows a loading message while checking authentication', () => {
    mockAuth.isLoading = true

    renderLandingRedirect()

    expect(screen.getByText('Loading Booki...')).toBeTruthy()
  })
})
