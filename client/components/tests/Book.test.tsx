// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'

import Book from '../Book.tsx'
import { useBook } from '../../hooks/useBooks.ts'
import { useDeleteBook } from '../../hooks/useDeleteBook.ts'
import { useUpdateBook } from '../../hooks/useUpdateBook.ts'
import type { Book as BookModel } from '../../../models/book.ts'

const updateBook = vi.fn()
const deleteBook = vi.fn()

vi.mock('../../hooks/useBooks.ts', () => ({
  useBook: vi.fn(),
}))

vi.mock('../../hooks/useUpdateFinishedBook.ts', () => ({
  useUpdateFinishedBook: () => ({ mutate: vi.fn() }),
}))

vi.mock('../../hooks/useUpdateBook.ts', () => ({
  useUpdateBook: vi.fn(),
}))

vi.mock('../../hooks/useDeleteBook.ts', () => ({
  useDeleteBook: vi.fn(),
}))

const readingBook: BookModel = {
  id: 1,
  user_id: 1,
  title: 'Protocols',
  author: 'Andrew Huberman',
  status: 'reading',
  current_page: 120,
  total_pages: 345,
  rating: null,
  review: null,
}

const wishlistBook: BookModel = {
  ...readingBook,
  status: 'wishlist',
  current_page: null,
}

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
  }

  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open')
  }
})

afterEach(() => {
  cleanup()
  updateBook.mockReset()
  deleteBook.mockReset()
})

function mockBook(book: BookModel | undefined, isError = false) {
  vi.mocked(useBook).mockReturnValue({
    data: book,
    isPending: false,
    isError,
  } as unknown as ReturnType<typeof useBook>)
}

function mockMutations(overrides: { isError?: boolean } = {}) {
  vi.mocked(useUpdateBook).mockReturnValue({
    mutate: updateBook,
    isError: overrides.isError ?? false,
    isPending: false,
  } as unknown as ReturnType<typeof useUpdateBook>)

  vi.mocked(useDeleteBook).mockReturnValue({
    mutate: deleteBook,
    isError: false,
    isPending: false,
  } as unknown as ReturnType<typeof useDeleteBook>)
}

function renderBook(path = '/books/1') {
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
    mockBook(wishlistBook)
    mockMutations()
    renderBook()

    expect(screen.getByRole('heading', { name: 'Protocols' })).toBeTruthy()
    expect(screen.getByText('Andrew Huberman')).toBeTruthy()
    expect(screen.getByLabelText('Status')).toBeTruthy()
    expect(screen.getByText('Delete book')).toBeTruthy()
  })

  it('says No Book Cover when the book has no cover', () => {
    mockBook({ ...wishlistBook, cover_url: null })
    mockMutations()
    renderBook()

    expect(screen.getByText('No Book Cover')).toBeTruthy()
  })

  it('hides the reading progress when the book is not being read', () => {
    mockBook(wishlistBook)
    mockMutations()
    renderBook()

    expect(screen.queryByLabelText('Page you are on:')).toBeNull()
    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  it('shows the page input and progress bar while reading', () => {
    mockBook(readingBook)
    mockMutations()
    renderBook()

    expect(screen.getByLabelText('Page you are on:')).toBeTruthy()

    expect(screen.getByLabelText('Page you are on:')).toHaveProperty(
      'value',
      '120',
    )

    expect(screen.getByText('120 / 345')).toBeTruthy()

    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe(
      '35',
    )
  })

  it('saves the new status when it changes', async () => {
    mockBook(wishlistBook)
    mockMutations()
    renderBook()

    await userEvent.selectOptions(screen.getByLabelText('Status'), 'reading')

    expect(updateBook).toHaveBeenCalledWith({ status: 'reading' })
  })

  it('saves the page number when the input loses focus', async () => {
    mockBook(readingBook)
    mockMutations()
    renderBook()

    const input = screen.getByLabelText('Page you are on:')

    await userEvent.clear(input)
    await userEvent.type(input, '150')
    await userEvent.tab()

    expect(updateBook).toHaveBeenCalledWith(
      { current_page: 150 },
      expect.any(Object),
    )
  })

  it('does not save a page past the end of the book', async () => {
    mockBook(readingBook)
    mockMutations()
    renderBook()

    const input = screen.getByLabelText('Page you are on:')

    await userEvent.clear(input)
    await userEvent.type(input, '400')
    await userEvent.tab()

    expect(updateBook).not.toHaveBeenCalled()

    expect(screen.getByRole('alert').textContent).toBe(
      'This book only has 345 pages.',
    )

    expect(screen.getByText('120 / 345')).toBeTruthy()
  })

  it('does not save a page that is not a whole number', async () => {
    mockBook(readingBook)
    mockMutations()
    renderBook()

    const input = screen.getByLabelText('Page you are on:')

    await userEvent.clear(input)
    await userEvent.type(input, '12.5')
    await userEvent.tab()

    expect(updateBook).not.toHaveBeenCalled()

    expect(screen.getByRole('alert').textContent).toBe(
      'Enter a whole page number of 0 or more.',
    )
  })

  it('puts the saved page back when the box is cleared', async () => {
    mockBook(readingBook)
    mockMutations()
    renderBook()

    const input = screen.getByLabelText('Page you are on:')

    await userEvent.clear(input)
    await userEvent.tab()

    expect(updateBook).not.toHaveBeenCalled()
    expect(input).toHaveProperty('value', '120')
  })

  it('puts the saved page back on Escape', async () => {
    mockBook(readingBook)
    mockMutations()
    renderBook()

    const input = screen.getByLabelText('Page you are on:')

    await userEvent.clear(input)
    await userEvent.type(input, '200{Escape}')
    await userEvent.tab()

    expect(updateBook).not.toHaveBeenCalled()
    expect(input).toHaveProperty('value', '120')
  })

  it('skips saving when the page did not change', async () => {
    mockBook(readingBook)
    mockMutations()
    renderBook()

    const input = screen.getByLabelText('Page you are on:')

    await userEvent.clear(input)
    await userEvent.type(input, '120{Enter}')

    expect(updateBook).not.toHaveBeenCalled()
  })

  it('previews progress while typing', async () => {
    mockBook(readingBook)
    mockMutations()
    renderBook()

    const input = screen.getByLabelText('Page you are on:')

    await userEvent.clear(input)
    await userEvent.type(input, '345')

    expect(screen.getByText('345 / 345')).toBeTruthy()

    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe(
      '100',
    )
  })

  it('hides the bar when the page count is unknown', () => {
    mockBook({ ...readingBook, total_pages: null })
    mockMutations()
    renderBook()

    expect(screen.getByLabelText('Page you are on:')).toBeTruthy()
    expect(screen.queryByRole('progressbar')).toBeNull()
    expect(screen.getByText(/Page count unknown/)).toBeTruthy()
  })

  it('treats a page count of 0 as unknown', () => {
    mockBook({ ...readingBook, total_pages: 0 })
    mockMutations()
    renderBook()

    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  it('starts the bar empty when no page has been saved yet', () => {
    mockBook({ ...readingBook, current_page: null })
    mockMutations()
    renderBook()

    expect(screen.getByText('0 / 345')).toBeTruthy()

    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe(
      '0',
    )
  })

  it('locks the status dropdown while a save is in flight', () => {
    mockBook(readingBook)
    mockMutations()

    vi.mocked(useUpdateBook).mockReturnValue({
      mutate: updateBook,
      isError: false,
      isPending: true,
    } as unknown as ReturnType<typeof useUpdateBook>)

    renderBook()

    expect(screen.getByLabelText('Status')).toHaveProperty('disabled', true)
  })

  it('shows an error when saving fails', () => {
    mockBook(readingBook)
    mockMutations({ isError: true })
    renderBook()

    expect(screen.getByText('Could not update the book.')).toBeTruthy()
  })

  it('opens the delete confirmation dialog without deleting the book', async () => {
    const user = userEvent.setup()

    mockBook(wishlistBook)
    mockMutations()
    renderBook()

    await user.click(screen.getByRole('button', { name: 'Delete book' }))

    const dialog = screen.getByRole('dialog', {
      name: 'Delete book confirmation',
    })

    expect(
      within(dialog).getByText(
        'Are you sure you want to delete "Protocols" from your shelf?',
      ),
    ).toBeTruthy()

    expect(deleteBook).not.toHaveBeenCalled()
  })

  it('does not delete the book when cancelled', async () => {
    const user = userEvent.setup()

    mockBook(wishlistBook)
    mockMutations()
    renderBook()

    await user.click(screen.getByRole('button', { name: 'Delete book' }))

    const dialog = screen.getByRole('dialog', {
      name: 'Delete book confirmation',
    })

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(deleteBook).not.toHaveBeenCalled()

    expect(screen.getByRole('heading', { name: 'Protocols' })).toBeTruthy()
  })

  it('deletes the selected book when confirmed', async () => {
    const user = userEvent.setup()

    mockBook(wishlistBook)
    mockMutations()
    renderBook()

    await user.click(screen.getByRole('button', { name: 'Delete book' }))

    const dialog = screen.getByRole('dialog', {
      name: 'Delete book confirmation',
    })

    await user.click(
      within(dialog).getByRole('button', {
        name: 'Delete',
      }),
    )

    expect(deleteBook).toHaveBeenCalledWith(1, expect.any(Object))
    expect(deleteBook).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows book not found when the book cannot be loaded', () => {
    mockBook(undefined, true)
    mockMutations()
    renderBook()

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

    mockMutations()
    renderBook('/books/3')

    expect(screen.getByRole('button', { name: 'Rate 3 out of 5' })).toBeTruthy()
    expect(screen.getByRole('textbox')).toBeTruthy()

    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe(
      'Updated review.',
    )

    expect(screen.queryByText(/pages/)).toBeNull()
  })
})
