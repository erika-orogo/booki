// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router'

import AuthRedirect from '../AuthRedirect.tsx'
import { saveUser } from '../../apis/users.ts'

const mockGetAccessToken = vi.fn()

const mockAuth = {
  isLoading: false,
  isAuthenticated: true,
  user: {
    name: 'Test User',
    email: 'test@example.com',
  },
  getAccessTokenSilently: mockGetAccessToken,
}

vi.mock('@auth0/auth0-react', () => ({
  useAuth0: () => mockAuth,
}))

vi.mock('../../apis/users.ts', () => ({
  saveUser: vi.fn(),
}))

beforeEach(() => {
  vi.resetAllMocks()

  mockAuth.isLoading = false
  mockAuth.isAuthenticated = true

  mockGetAccessToken.mockResolvedValue('test-token')
  vi.mocked(saveUser).mockResolvedValue({})
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function renderAuthRedirect() {
  render(
    <MemoryRouter initialEntries={['/auth/callback']}>
      <Routes>
        <Route path="/auth/callback" element={<AuthRedirect />} />
        <Route path="/shelf" element={<h1>My Shelf</h1>} />
        <Route path="/" element={<h1>Landing Page</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('AuthRedirect', () => {
  it('saves the authenticated user and redirects to the shelf', async () => {
    renderAuthRedirect()

    expect(
      await screen.findByRole('heading', { name: 'My Shelf' }),
    ).toBeTruthy()

    expect(mockGetAccessToken).toHaveBeenCalledTimes(1)

    expect(saveUser).toHaveBeenCalledWith(
      {
        name: 'Test User',
        email: 'test@example.com',
      },
      'test-token',
    )
  })

  it('redirects unauthenticated users to the landing page', async () => {
    mockAuth.isAuthenticated = false

    renderAuthRedirect()

    expect(
      await screen.findByRole('heading', { name: 'Landing Page' }),
    ).toBeTruthy()

    expect(saveUser).not.toHaveBeenCalled()
  })

  it('shows an error when saving the user fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    vi.mocked(saveUser).mockRejectedValue(new Error('Unable to save user'))

    renderAuthRedirect()

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Unable to finish authentication. Please try again.',
    )
  })
})
