// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router'

import ProtectedRoute from '../ProtectedRoute.tsx'

const mockAuth = {
  isAuthenticated: false,
  isLoading: false,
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

function renderProtectedRoute() {
  render(
    <MemoryRouter initialEntries={['/shelf']}>
      <Routes>
        <Route path="/" element={<h1>Landing Page</h1>} />

        <Route element={<ProtectedRoute />}>
          <Route path="/shelf" element={<h1>My Shelf</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  it('allows authenticated users to access the shelf', () => {
    mockAuth.isAuthenticated = true

    renderProtectedRoute()

    expect(screen.getByRole('heading', { name: 'My Shelf' })).toBeTruthy()
  })

  it('redirects unauthenticated users to the landing page', async () => {
    renderProtectedRoute()

    expect(
      await screen.findByRole('heading', { name: 'Landing Page' }),
    ).toBeTruthy()

    expect(screen.queryByRole('heading', { name: 'My Shelf' })).toBeNull()
  })

  it('shows a loading message while checking authentication', () => {
    mockAuth.isLoading = true

    renderProtectedRoute()

    expect(screen.getByText('Loading Booki...')).toBeTruthy()
  })
})
