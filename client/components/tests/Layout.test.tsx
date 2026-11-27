// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

import Layout from '../Layout.tsx'

const mockLogout = vi.fn()

vi.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({
    logout: mockLogout,
  }),
}))

beforeEach(() => {
  mockLogout.mockReset()
})

afterEach(() => {
  cleanup()
})

describe('Layout', () => {
  it('shows the log off button', () => {
    render(
      <MemoryRouter>
        <Layout />
      </MemoryRouter>,
    )

    expect(screen.getByRole('button', { name: 'Log off' })).toBeTruthy()
  })

  it('logs the user out and requests a return to the landing page', async () => {
    render(
      <MemoryRouter>
        <Layout />
      </MemoryRouter>,
    )

    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Log off' }))

    expect(mockLogout).toHaveBeenCalledTimes(1)

    expect(mockLogout).toHaveBeenCalledWith({
      logoutParams: {
        returnTo: window.location.origin,
      },
    })
  })
})
