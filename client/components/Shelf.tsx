import { useAuth0 } from '@auth0/auth0-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { useBooks } from '../hooks/useBooks.ts'
import { useDeleteBook } from '../hooks/useDeleteBook.ts'
import BookCover from './BookCover.tsx'
import DeleteBookDialog from './DeleteBookDialog.tsx'
import type { Book } from '../../models/book.ts'

const statusLabels: Record<string, string> = {
  wishlist: 'Wishlist',
  reading: 'Reading',
  finished: 'Finished',
}

function Star({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-9 w-9"
      fill={filled ? '#E0B15A' : 'none'}
      stroke={filled ? '#E0B15A' : '#6B4125'}
      strokeWidth="1.5"
    >
      <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" />
    </svg>
  )
}

function BookRow({
  book,
  onDelete,
  isDeleting,
}: {
  book: Book
  onDelete: (id: number) => void
  isDeleting: boolean
}) {
  const status = statusLabels[book.status] ?? book.status
  const rating = book.rating ?? 0
  const progress =
    book.total_pages && book.total_pages > 0
      ? Math.min(
          100,
          Math.round(((book.current_page ?? 0) / book.total_pages) * 100),
        )
      : 0

  return (
    <li className="border-b border-gold/60 py-10">
      <div className="shelf-row flex gap-8">
        <BookCover book={book} className="shelf-cover h-[280px] w-[190px]" />

        <div className="min-w-0 flex-1">
          <Link
            to={`/books/${book.id}`}
            className="shelf-title font-display text-5xl leading-tight text-ink"
          >
            {book.title}
          </Link>
          <p className="shelf-author mt-1 text-2xl text-ink/80">{book.author}</p>

          {book.status === 'reading' && book.total_pages ? (
            <div className="mt-5 w-full max-w-[654px]">
              <div className="h-9 w-full border border-ink">
                <div
                  className="h-full bg-terra"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-2 text-lg text-ink">
                {book.current_page ?? 0} / {book.total_pages}
              </p>
            </div>
          ) : null}

          {book.status === 'finished' && rating > 0 ? (
            <div
              className="mt-6 flex gap-5"
              role="img"
              aria-label={`Rated ${rating} out of 5`}
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <Star key={value} filled={value <= rating} />
              ))}
            </div>
          ) : null}
          <span
            className={`mt-4 inline-block rounded-full px-4 py-1 text-base ${
              book.status === 'finished'
                ? 'bg-gold text-ink'
                : book.status === 'reading'
                  ? 'bg-terra text-cream'
                  : 'border border-gold bg-pale text-ink'
            }`}
          >
            {status}
          </span>
        </div>

        <DeleteBookDialog
          bookTitle={book.title}
          onConfirm={() => onDelete(book.id)}
          isDeleting={isDeleting}
          title="Delete book"
          ariaLabel={`Delete ${book.title}`}
          className="h-10 w-10 shrink-0 text-3xl font-bold text-red-600 hover:text-red-800 disabled:opacity-50"
        >
          &times;
        </DeleteBookDialog>
      </div>
    </li>
  )
}

export function ShelfView({
  books,
  onDelete,
  isDeleting,
}: {
  books: Book[]
  onDelete: (id: number) => void
  isDeleting: boolean
}) {
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredBooks =
    statusFilter === 'all'
      ? books
      : books.filter((book) => book.status === statusFilter)

  return (
    <section className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="shelf-heading font-display text-5xl font-bold text-ink">My Shelf</h1>

        <div className="flex items-center gap-3">
          <label htmlFor="status-filter" className="text-lg text-ink">
            Filter by status:
          </label>

          <div className="relative">
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="appearance-none rounded-full border border-gold bg-cream py-2 pl-5 pr-10 text-lg text-ink"
            >
              <option value="all">All books</option>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <svg
              viewBox="0 0 10 6"
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 h-2 w-3 -translate-y-1/2"
              fill="#6B4125"
            >
              <path d="M0 0h10L5 6z" />
            </svg>
          </div>
        </div>
      </div>

      {books.length === 0 ? (
        <p className="mt-8 text-lg text-ink">Nothing here yet.</p>
      ) : filteredBooks.length === 0 ? (
        <p className="mt-8 text-lg text-ink">
          No books with this status.
        </p>
      ) : (
        <ul className="mt-12">
          {filteredBooks.map((book) => (
            <BookRow
              key={book.id}
              book={book}
              onDelete={onDelete}
              isDeleting={isDeleting}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

export default function Shelf() {
  const { isAuthenticated, isLoading } = useAuth0()
  const { data: books, isPending, isError, error } = useBooks()

  const deleteBookMutation = useDeleteBook()

  function handleDelete(id: number) {
    deleteBookMutation.mutate(id)
  }

  if (isLoading || (isAuthenticated && isPending)) {
    return (
      <section className="w-full">
        <h1 className="shelf-heading font-display text-5xl font-bold text-ink">My Shelf</h1>
        <p className="mt-8 text-lg text-ink">Loading your shelf...</p>
      </section>
    )
  }

  if (isError) {
    console.log('Shelf error:', error)
    return (
      <section className="w-full">
        <h1 className="shelf-heading font-display text-5xl font-bold text-ink">My Shelf</h1>
        <p className="mt-8 text-lg text-terra">
          Something went wrong loading your shelf.
        </p>
      </section>
    )
  }

  return (
    <>
      {deleteBookMutation.isError && (
        <p role="alert" className="mb-4 text-terra">
          Could not delete the book. Please try again.
        </p>
      )}

      <ShelfView
        books={books ?? []}
        onDelete={handleDelete}
        isDeleting={deleteBookMutation.isPending}
      />
    </>
  )
}
