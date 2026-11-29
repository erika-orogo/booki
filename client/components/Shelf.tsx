import { useAuth0 } from '@auth0/auth0-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router'

import { useBooks } from '../hooks/useBooks.ts'
import { useDeleteBook } from '../hooks/useDeleteBook.ts'
import BookCover from './BookCover.tsx'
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
      fill={filled ? '#eab308' : 'none'}
      stroke={filled ? '#eab308' : '#6b6357'}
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
  const dialogRef = useRef<HTMLDialogElement>(null)

  function openDeleteConfirmation() {
    dialogRef.current?.showModal()
  }

  function closeDeleteConfirmation() {
    dialogRef.current?.close()
  }

  function confirmDelete() {
    closeDeleteConfirmation()
    onDelete(book.id)
  }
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
    <li className="border-b border-[#2b2724]/40 py-10">
      <div className="flex gap-8">
        <BookCover book={book} className="h-[280px] w-[190px]" />

        <div className="min-w-0 flex-1">
          <Link
            to={`/books/${book.id}`}
            className="font-display text-[64px] leading-[1.05] hover:text-[#6d28d9]"
          >
            {book.title}
          </Link>
          <p className="mt-0.5 text-[36px] text-[#6b6357]">{book.author}</p>

          {book.status === 'reading' && book.total_pages ? (
            <div className="mt-5 w-full max-w-[654px]">
              <div className="h-[36px] w-full border border-[#1c1a17]">
                <div
                  className="h-full bg-[#595959]"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-2 text-[22px] tracking-[0.06em] text-[#3a342e]">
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
        </div>

        <div className="flex shrink-0 items-start gap-2 pt-3 text-[22px] tracking-[0.1em] text-[#3a342e]">
          <span>{status}</span>
          <svg
            viewBox="0 0 10 6"
            aria-hidden="true"
            className="mt-2 h-[7px] w-[11px]"
            fill="#3a342e"
          >
            <path d="M0 0h10L5 6z" />
          </svg>
        </div>
        <button
          type="button"
          title="Delete book"
          aria-label={`Delete ${book.title}`}
          disabled={isDeleting}
          onClick={openDeleteConfirmation}
          className="h-10 w-10 shrink-0 text-3xl font-bold text-red-600 hover:text-red-800 disabled:opacity-50"
        >
          &times;
        </button>
        <dialog
          ref={dialogRef}
          aria-label="Delete book confirmation"
          className="w-full max-w-md rounded-lg border border-[#a8a29a] bg-[#f5f1e8] p-8 text-[#3a342e] shadow-xl backdrop:bg-black/50"
        >
          <h2 className="font-display text-3xl font-bold">Delete book?</h2>

          <p className="mt-4 text-lg">
            Are you sure you want to delete &quot;{book.title}&quot; from your
            shelf?
          </p>

          <p className="mt-2 text-sm text-[#6b6357]">
            This action cannot be undone.
          </p>

          <div className="mt-8 flex justify-end gap-4">
            <button
              type="button"
              onClick={closeDeleteConfirmation}
              className="rounded-full border border-[#a8a29a] px-5 py-2 hover:bg-black/5"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={confirmDelete}
              disabled={isDeleting}
              className="rounded-full bg-red-600 px-5 py-2 text-white hover:bg-red-800 disabled:opacity-50"
            >
              Delete
            </button>
          </div>
        </dialog>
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
        <h1 className="font-display text-[60px] font-bold">My Shelf</h1>

        <div className="flex items-center gap-3">
          <label htmlFor="status-filter" className="text-[20px] text-[#3a342e]">
            Filter by status:
          </label>

          <select
            id="status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-full border border-[#a8a29a] bg-transparent px-4 py-2 text-[20px] text-[#3a342e]"
          >
            <option value="all">All books</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {books.length === 0 ? (
        <p className="mt-8 text-base text-[#6b6357]">Nothing here yet.</p>
      ) : filteredBooks.length === 0 ? (
        <p className="mt-8 text-base text-[#6b6357]">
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
        <h1 className="font-display text-[60px] font-bold">My Shelf</h1>
        <p className="mt-8 text-[22px] text-[#6b6357]">Loading your shelf...</p>
      </section>
    )
  }

  if (isError) {
    console.log('Shelf error:', error)
    return (
      <section className="w-full">
        <h1 className="font-display text-[60px] font-bold">My Shelf</h1>
        <p className="mt-8 text-[22px] text-[#b91c1c]">
          Something went wrong loading your shelf.
        </p>
      </section>
    )
  }

  return (
    <>
      {deleteBookMutation.isError && (
        <p role="alert" className="mb-4 text-red-600">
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
