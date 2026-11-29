// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import LandingPage from '../LandingPage.tsx'

const mockLoginWithRedirect = vi.fn()

vi.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({
    isLoading: false,
    loginWithRedirect: mockLoginWithRedirect,
  }),
}))

beforeEach(() => {
  mockLoginWithRedirect.mockReset()
})

afterEach(() => {
  cleanup()
})

describe('LandingPage', () => {
  it('shows the heading, the body line, and the log in and sign up buttons', () => {
    render(<LandingPage />)

    // console.log(document.body.innerHTML)
    // console.log(screen.getByRole('heading').textContent)

    expect(
      screen.getByRole('heading', { name: 'Home for your books' }),
    ).toBeTruthy()
    expect(screen.getByText(/Books you own, stories you've loved,/)).toBeTruthy()
    expect(screen.getByText(/and adventures yet to come/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Log in' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Sign up' })).toBeTruthy()
  })

  it('redirects the user to Auth0 sign up when clicking sign up', async () => {
    render(<LandingPage />)

    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Sign up' }))

    expect(mockLoginWithRedirect).toHaveBeenCalledTimes(1)

    expect(mockLoginWithRedirect).toHaveBeenCalledWith({
      authorizationParams: {
        screen_hint: 'signup',
        prompt: 'login',
      },
    })
  })

  it('redirects the user to Auth0 login when clicking log in', async () => {
    render(<LandingPage />)

    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(mockLoginWithRedirect).toHaveBeenCalledTimes(1)

    expect(mockLoginWithRedirect).toHaveBeenCalledWith({
      authorizationParams: {
        prompt: 'login',
      },
    })
  })
})
