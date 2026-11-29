// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'

import AddBook from '../AddBook.tsx'
import { useAddBook } from '../../hooks/useAddBook.ts'
import { useSearchBooks } from '../../hooks/useSearchBooks.ts'

const mutate = vi.fn()

vi.mock('../../hooks/useAddBook.ts', () => ({
  useAddBook: vi.fn(),
}))

vi.mock('../../hooks/useSearchBooks.ts', () => ({
  useSearchBooks: vi.fn(),
}))

vi.mock('../../hooks/useDebounce.ts', () => ({
  useDebounce: (value: string) => value,
}))

const googleBook = {
  google_books_id: 'test-google-book-id',
  title: 'Winnie the Pooh',
  author: 'A. A. Milne',
  cover_url: 'https://example.com/cover.jpg',
  total_pages: 160,
}

beforeEach(() => {
  mockAddBook()
  mockSearchBooks()
})

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

function mockAddBook(overrides: Record<string, unknown> = {}) {
  vi.mocked(useAddBook).mockReturnValue({
    mutate,
    isPending: false,
    isError: false,
    ...overrides,
  } as unknown as ReturnType<typeof useAddBook>)
}

function mockSearchBooks(overrides: Record<string, unknown> = {}) {
  vi.mocked(useSearchBooks).mockReturnValue({
    data: [googleBook],
    isFetching: false,
    isError: false,
    ...overrides,
  } as unknown as ReturnType<typeof useSearchBooks>)
}

function renderAddBook() {
  render(
    <MemoryRouter initialEntries={['/books/new']}>
      <Routes>
        <Route path="/books/new" element={<AddBook />} />
        <Route path="/shelf" element={<h1>My Shelf</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

async function selectWinnie() {
  await userEvent.type(screen.getByLabelText('Search for a book'), 'Winnie')
  await userEvent.click(
    screen.getByRole('button', { name: /Winnie the Pooh/i }),
  )
}

describe('AddBook', () => {
  it('shows the book search input', () => {
    renderAddBook()

    expect(
      screen.getByRole('heading', { name: 'What will you discover next?' }),
    ).toBeTruthy()

    expect(screen.getByLabelText('Search for a book')).toBeTruthy()

    expect(screen.getByRole('button', { name: 'Add to shelf' })).toBeTruthy()
  })

  it('disables the add button until a book is selected', () => {
    renderAddBook()

    const button = screen.getByRole('button', {
      name: 'Add to shelf',
    }) as HTMLButtonElement

    expect(button.disabled).toBe(true)
  })

  it('displays matching Google Books search results', async () => {
    renderAddBook()

    await userEvent.type(screen.getByLabelText('Search for a book'), 'Winnie')

    expect(screen.getByText('Winnie the Pooh')).toBeTruthy()
    expect(screen.getByText('A. A. Milne')).toBeTruthy()

    expect(
      screen.getByRole('img', { name: 'Winnie the Pooh cover' }),
    ).toBeTruthy()

    expect(useSearchBooks).toHaveBeenLastCalledWith('Winnie')
  })

  it('allows the user to select a book', async () => {
    renderAddBook()

    await userEvent.type(screen.getByLabelText('Search for a book'), 'Winnie')

    await userEvent.click(
      screen.getByRole('button', { name: /Winnie the Pooh/i }),
    )

    expect(
      screen.getByRole('heading', { name: 'Winnie the Pooh' }),
    ).toBeTruthy()

    expect(screen.getByText('160 pages')).toBeTruthy()

    const button = screen.getByRole('button', {
      name: 'Add to shelf',
    }) as HTMLButtonElement

    expect(button.disabled).toBe(false)
  })

  it('submits the selected Google Books ID', async () => {
    renderAddBook()

    await userEvent.type(screen.getByLabelText('Search for a book'), 'Winnie')

    await userEvent.click(
      screen.getByRole('button', { name: /Winnie the Pooh/i }),
    )

    await userEvent.click(screen.getByRole('button', { name: 'Add to shelf' }))

    expect(mutate).toHaveBeenCalledWith(
      { google_books_id: 'test-google-book-id' },
      expect.any(Object),
    )
  })

  it('clears the selected book when the search input changes', async () => {
    renderAddBook()

    const input = screen.getByLabelText('Search for a book')

    await userEvent.type(input, 'Winnie')

    await userEvent.click(
      screen.getByRole('button', { name: /Winnie the Pooh/i }),
    )

    await userEvent.clear(input)

    const button = screen.getByRole('button', {
      name: 'Add to shelf',
    }) as HTMLButtonElement

    expect(button.disabled).toBe(true)
  })

  it('shows a loading message while searching', async () => {
    mockSearchBooks({ isFetching: true })
    renderAddBook()

    await userEvent.type(screen.getByLabelText('Search for a book'), 'Winnie')

    expect(screen.getByText('Searching...')).toBeTruthy()
  })

  it('shows a message when no books are found', async () => {
    mockSearchBooks({ data: [] })
    renderAddBook()

    await userEvent.type(
      screen.getByLabelText('Search for a book'),
      'Unknown book',
    )

    expect(screen.getByText('No books found.')).toBeTruthy()
  })

  it('shows an error when searching fails', async () => {
    mockSearchBooks({ isError: true })
    renderAddBook()

    await userEvent.type(screen.getByLabelText('Search for a book'), 'Winnie')

    expect(screen.getByText('Unable to search for books.')).toBeTruthy()
  })

  it('shows the database error when the book is not added', () => {
    mockAddBook({ isError: true })
    renderAddBook()

    expect(screen.getByText('Database error. Book was not added.')).toBeTruthy()
  })

  it('opens the shelf after the book is saved', async () => {
    mutate.mockImplementation((_book, options) => {
      options.onSuccess()
    })
    renderAddBook()

    await selectWinnie()
    await userEvent.click(screen.getByRole('button', { name: 'Add to shelf' }))

    expect(screen.getByRole('heading', { name: 'My Shelf' })).toBeTruthy()
  })

  it('stays on the form when the save fails', async () => {
    mockAddBook({ isError: true })
    renderAddBook()

    await selectWinnie()
    await userEvent.click(screen.getByRole('button', { name: 'Add to shelf' }))

    expect(
      screen.getByRole('heading', { name: 'What will you discover next?' }),
    ).toBeTruthy()
    expect(screen.getByText('Database error. Book was not added.')).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'My Shelf' })).toBeNull()
  })
})
