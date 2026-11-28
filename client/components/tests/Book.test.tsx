// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'

import Book from '../Book.tsx'
import { useBook } from '../../hooks/useBooks.ts'

vi.mock('../../hooks/useBooks.ts', () => ({
  useBook: vi.fn(),
}))

vi.mock('../../hooks/useUpdateFinishedBook.ts', () => ({
  useUpdateFinishedBook: () => ({ mutate: vi.fn() }),
}))

afterEach(() => {
  cleanup()
})

function renderBook(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/books/:id" element={<Book />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('Book', () => {
  it("shows the signed-in person's book", () => {
    vi.mocked(useBook).mockReturnValue({
      data: {
        id: 1,
        user_id: 1,
        title: 'Protocols',
        author: 'Andrew Huberman',
        status: 'wishlist',
        current_page: null,
        total_pages: 688,
        rating: null,
        review: null,
      },
      isPending: false,
      isError: false,
    } as ReturnType<typeof useBook>)

    renderBook('/books/1')

    expect(screen.getByRole('heading', { name: 'Protocols' })).toBeTruthy()
    expect(screen.getByText('Andrew Huberman')).toBeTruthy()
    expect(screen.getByText('Wishlist')).toBeTruthy()
    expect(screen.getByText('0 / 688 pages')).toBeTruthy()
  })

  it('shows book not found when the book cannot be loaded', () => {
    vi.mocked(useBook).mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
    } as ReturnType<typeof useBook>)

    renderBook('/books/1')

    expect(
      screen.getByRole('heading', { name: 'Book not found!' }),
    ).toBeTruthy()
  })

  it('shows stars and a review box for a finished book', () => {
    vi.mocked(useBook).mockReturnValue({
      data: {
        id: 3,
        user_id: 1,
        title: 'The Selfish Gene',
        author: 'Richard Dawkins',
        status: 'finished',
        current_page: null,
        total_pages: 544,
        rating: 3,
        review: 'Updated review.',
      },
      isPending: false,
      isError: false,
    } as ReturnType<typeof useBook>)

    renderBook('/books/3')

    expect(screen.getByRole('button', { name: 'Rate 3 out of 5' })).toBeTruthy()
    expect(screen.getByRole('textbox')).toBeTruthy()
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe(
      'Updated review.',
    )
    expect(screen.queryByText(/pages/)).toBeNull()
  })
})
