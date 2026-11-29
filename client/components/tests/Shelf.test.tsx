// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

import Shelf from '../Shelf.tsx'
import { useBooks } from '../../hooks/useBooks.ts'
import { useDeleteBook } from '../../hooks/useDeleteBook.ts'
import type { Book } from '../../../models/book.ts'

vi.mock('@auth0/auth0-react', () => ({
  useAuth0: () => ({
    isAuthenticated: true,
    isLoading: false,
  }),
}))

vi.mock('../../hooks/useBooks.ts', () => ({
  useBooks: vi.fn(),
}))

vi.mock('../../hooks/useDeleteBook.ts', () => ({
  useDeleteBook: vi.fn(),
}))

const mockDeleteBook = vi.fn()

const mockBook: Book = {
  id: 1,
  user_id: 1,
  title: 'Protocols',
  author: 'Andrew Huberman',
  status: 'wishlist',
  current_page: null,
  total_pages: 688,
  rating: null,
  review: null,
}

const mockBooks: Book[] = [
  mockBook,
  {
    ...mockBook,
    id: 2,
    title: 'Atomic Habits',
    author: 'James Clear',
    status: 'reading',
    current_page: 50,
    total_pages: 320,
  },
  {
    ...mockBook,
    id: 3,
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    status: 'finished',
    current_page: 256,
    total_pages: 256,
    rating: 5,
  },
]

beforeEach(() => {
  mockDeleteBook.mockReset()

  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
  }

  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open')
  }

  vi.mocked(useDeleteBook).mockReturnValue({
    mutate: mockDeleteBook,
    isPending: false,
    isError: false,
  } as unknown as ReturnType<typeof useDeleteBook>)

  vi.mocked(useBooks).mockReturnValue({
    data: [mockBook],
    isPending: false,
    isError: false,
  } as unknown as ReturnType<typeof useBooks>)
})

afterEach(() => {
  cleanup()
})

describe('Shelf', () => {
  it("shows the signed-in person's books", () => {
    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    const link = screen.getByRole('link', {
      name: 'Protocols',
    })

    expect(link.getAttribute('href')).toBe('/books/1')
    expect(screen.getByText('Andrew Huberman')).toBeTruthy()
  })

  it('shows an empty shelf when the person has no books', () => {
    vi.mocked(useBooks).mockReturnValue({
      data: [],
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useBooks>)

    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    expect(screen.getByText('Nothing here yet.')).toBeTruthy()
  })

  it('opens the delete confirmation dialog without deleting the book', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    const deleteButton = screen.getByRole('button', {
      name: 'Delete Protocols',
    })

    expect(deleteButton.getAttribute('title')).toBe('Delete book')

    await user.click(deleteButton)

    const dialog = screen.getByRole('dialog', {
      name: 'Delete book confirmation',
    })

    expect(
      within(dialog).getByText(
        'Are you sure you want to delete "Protocols" from your shelf?',
      ),
    ).toBeTruthy()

    expect(mockDeleteBook).not.toHaveBeenCalled()
  })

  it('does not delete the book when cancelled', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: 'Delete Protocols' }))

    const dialog = screen.getByRole('dialog', {
      name: 'Delete book confirmation',
    })

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(mockDeleteBook).not.toHaveBeenCalled()

    expect(screen.getByRole('link', { name: 'Protocols' })).toBeTruthy()
  })

  it('deletes the selected book when confirmed', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: 'Delete Protocols' }))

    const dialog = screen.getByRole('dialog', {
      name: 'Delete book confirmation',
    })

    await user.click(
      within(dialog).getByRole('button', {
        name: 'Delete',
        exact: true,
      }),
    )

    expect(mockDeleteBook).toHaveBeenCalledWith(1)
    expect(mockDeleteBook).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('Shelf status filtering', () => {
  beforeEach(() => {
    vi.mocked(useBooks).mockReturnValue({
      data: mockBooks,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useBooks>)
  })

  it('shows all books by default', () => {
    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Protocols' })).toBeTruthy()

    expect(screen.getByRole('link', { name: 'Atomic Habits' })).toBeTruthy()

    expect(
      screen.getByRole('link', {
        name: 'The Psychology of Money',
      }),
    ).toBeTruthy()
  })

  it('filters books by wishlist status', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Filter by status:',
      }),
      'wishlist',
    )

    expect(screen.getByRole('link', { name: 'Protocols' })).toBeTruthy()

    expect(screen.queryByRole('link', { name: 'Atomic Habits' })).toBeNull()

    expect(
      screen.queryByRole('link', {
        name: 'The Psychology of Money',
      }),
    ).toBeNull()
  })

  it('filters books by reading status', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Filter by status:',
      }),
      'reading',
    )

    expect(screen.getByRole('link', { name: 'Atomic Habits' })).toBeTruthy()

    expect(screen.queryByRole('link', { name: 'Protocols' })).toBeNull()

    expect(
      screen.queryByRole('link', {
        name: 'The Psychology of Money',
      }),
    ).toBeNull()
  })

  it('filters books by finished status', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Filter by status:',
      }),
      'finished',
    )

    expect(
      screen.getByRole('link', {
        name: 'The Psychology of Money',
      }),
    ).toBeTruthy()

    expect(screen.queryByRole('link', { name: 'Protocols' })).toBeNull()

    expect(screen.queryByRole('link', { name: 'Atomic Habits' })).toBeNull()
  })

  it('shows all books again when the filter is reset', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    const filter = screen.getByRole('combobox', {
      name: 'Filter by status:',
    })

    await user.selectOptions(filter, 'reading')

    expect(screen.getAllByRole('link')).toHaveLength(1)

    await user.selectOptions(filter, 'all')

    expect(screen.getAllByRole('link')).toHaveLength(3)
  })

  it('shows a message when no books match the filter', async () => {
    const user = userEvent.setup()

    vi.mocked(useBooks).mockReturnValue({
      data: [mockBook],
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useBooks>)

    render(
      <MemoryRouter>
        <Shelf />
      </MemoryRouter>,
    )

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Filter by status:',
      }),
      'finished',
    )

    expect(screen.getByText('No books with this status.')).toBeTruthy()

    expect(screen.queryAllByRole('link')).toHaveLength(0)
  })
})
