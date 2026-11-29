import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'

import { useBook } from '../hooks/useBooks.ts'
import { useDeleteBook } from '../hooks/useDeleteBook.ts'
import { useUpdateBook } from '../hooks/useUpdateBook.ts'
import { useUpdateFinishedBook } from '../hooks/useUpdateFinishedBook.ts'
import BookCover from './BookCover.tsx'
import BookNotFound from './BookNotFound.tsx'
import DeleteBookDialog from './DeleteBookDialog.tsx'

const statuses = [
  { value: 'wishlist', label: 'Wishlist' },
  { value: 'reading', label: 'Reading' },
  { value: 'finished', label: 'Finished' },
]

function Star({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-8 w-8"
      fill={filled ? '#eab308' : 'none'}
      stroke={filled ? '#eab308' : '#1c1a17'}
      strokeWidth="1.5"
    >
      <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" />
    </svg>
  )
}

export default function Book() {
  const { id } = useParams()
  const bookId = Number(id)
  const { data: book, isPending, isError } = useBook(bookId)
  const updateFinishedBook = useUpdateFinishedBook()
  const updateBook = useUpdateBook(bookId)
  const deleteBook = useDeleteBook()
  const navigate = useNavigate()
  const [review, setReview] = useState('')
  const [draftPage, setDraftPage] = useState<string | null>(null)
  const [pageError, setPageError] = useState<string | null>(null)

  useEffect(() => {
    setReview(book?.review ?? '')
  }, [book?.review])

  if (!Number.isInteger(bookId)) {
    return <BookNotFound />
  }

  if (isPending) {
    return <p className="text-[22px] text-[#6b6357]">Loading...</p>
  }

  if (isError || !book) {
    return <BookNotFound />
  }

  const rating = book.rating ?? 0
  const isFinished = book.status === 'finished'

  const totalPages =
    book.total_pages && book.total_pages > 0 ? book.total_pages : null
  const savedPage = book.current_page ?? 0

  function pageProblem(value: string) {
    const page = Number(value)

    if (!Number.isInteger(page) || page < 0) {
      return 'Enter a whole page number of 0 or more.'
    }

    if (totalPages !== null && page > totalPages) {
      return `This book only has ${totalPages} pages.`
    }

    return null
  }

  const draftValue = draftPage?.trim() ?? ''
  const shownPage =
    draftValue !== '' && pageProblem(draftValue) === null
      ? Number(draftValue)
      : savedPage
  const progress =
    totalPages !== null
      ? Math.min(
          100,
          Math.round((Math.min(shownPage, totalPages) / totalPages) * 100),
        )
      : 0

  function resetPage() {
    setDraftPage(null)
    setPageError(null)
  }

  function commitPage() {
    if (draftPage === null) {
      return
    }

    if (draftValue === '') {
      resetPage()
      return
    }

    const problem = pageProblem(draftValue)

    if (problem) {
      setPageError(problem)
      return
    }

    const page = Number(draftValue)
    setPageError(null)

    if (page === savedPage) {
      setDraftPage(null)
      return
    }

    updateBook.mutate(
      { current_page: page },
      { onSettled: () => setDraftPage(null) },
    )
  }

  function changeStatus(status: string) {
    resetPage()
    updateBook.mutate({ status })
  }

  return (
    <article className="flex w-full flex-col">
      <div className="flex gap-9">
        <div className="flex w-[186px] shrink-0 flex-col gap-9">
          <BookCover book={book} className="h-[266px] w-[186px]" />

          <div className="relative w-fit">
            <label htmlFor="book-status" className="sr-only">
              Status
            </label>
            <select
              id="book-status"
              value={book.status}
              onChange={(event) => changeStatus(event.target.value)}
              disabled={updateBook.isPending}
              className="w-full appearance-none bg-transparent pr-9 text-[24px] text-[#3a342e] outline-none"
            >
              {statuses.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
            <svg
              viewBox="0 0 10 6"
              aria-hidden="true"
              className="pointer-events-none absolute right-1 top-1/2 h-[8px] w-[12px] -translate-y-1/2"
              fill="#3a342e"
            >
              <path d="M0 0h10L5 6z" />
            </svg>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[64px] leading-[1.05]">
            {book.title}
          </h1>
          <p className="mt-2 text-[36px] text-[#6b6357]">{book.author}</p>

          {book.status === 'reading' ? (
            <div className="mt-8">
              <div className="flex items-center gap-4">
                <label
                  htmlFor="current-page"
                  className="text-[24px] text-[#3a342e]"
                >
                  Page you are on:
                </label>
                <input
                  id="current-page"
                  type="number"
                  min={0}
                  max={totalPages ?? undefined}
                  step={1}
                  inputMode="numeric"
                  value={draftPage ?? book.current_page ?? ''}
                  onChange={(event) => {
                    setDraftPage(event.target.value)
                    setPageError(null)
                  }}
                  onBlur={commitPage}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.currentTarget.blur()
                    }

                    if (event.key === 'Escape') {
                      resetPage()
                    }
                  }}
                  aria-invalid={pageError ? true : undefined}
                  aria-describedby={pageError ? 'page-error' : undefined}
                  placeholder="(Input current page number)"
                  className={`h-[38px] w-[320px] rounded-full border bg-transparent px-4 text-[20px] text-[#1c1a17] outline-none focus:border-[#6d28d9] ${
                    pageError ? 'border-[#b91c1c]' : 'border-[#a8a29a]'
                  }`}
                />
              </div>

              {pageError ? (
                <p
                  id="page-error"
                  role="alert"
                  className="mt-2 text-[20px] text-[#b91c1c]"
                >
                  {pageError}
                </p>
              ) : null}

              {totalPages !== null ? (
                <>
                  <div
                    className="mt-4 h-[36px] w-full max-w-[654px] border border-[#1c1a17]"
                    role="progressbar"
                    aria-label="Reading progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                  >
                    <div
                      className="h-full bg-[#595959]"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <p className="mt-3 text-[24px] text-[#3a342e]">
                    {shownPage} / {totalPages}
                  </p>
                </>
              ) : (
                <p className="mt-4 text-[20px] text-[#6b6357]">
                  Page count unknown for this edition, so progress can&apos;t be
                  shown.
                </p>
              )}
            </div>
          ) : null}

          {isFinished ? (
            <div className="mt-8 flex items-center gap-4">
              <span className="text-[22px] text-[#1c1a17]">Rating:</span>
              <div
                className="flex gap-2"
                role="img"
                aria-label={`Rated ${rating} out of 5`}
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`Rate ${value} out of 5`}
                    onClick={() =>
                      updateFinishedBook.mutate({
                        id: book.id,
                        rating: value,
                        review,
                      })
                    }
                  >
                    <Star filled={value <= rating} />
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {isFinished ? (
            <label className="mt-8 flex items-start gap-4">
              <span className="pt-3 text-[22px] text-[#1c1a17]">Review:</span>
              <textarea
                value={review}
                onChange={(event) => setReview(event.target.value)}
                onBlur={() => {
                  if (rating < 1 || review === (book.review ?? '')) return
                  updateFinishedBook.mutate({
                    id: book.id,
                    rating,
                    review,
                  })
                }}
                rows={3}
                className="w-full max-w-xl rounded-2xl border border-[#d6d3d1] bg-white px-4 py-3 text-[18px] text-[#1c1a17] outline-none"
              />
            </label>
          ) : null}

          {updateBook.isError ? (
            <p className="mt-6 text-[20px] text-[#b91c1c]">
              Could not update the book.
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-24 flex items-center justify-end gap-6">
        {deleteBook.isError ? (
          <p role="alert" className="text-[20px] text-[#b91c1c]">
            Could not delete the book. Please try again.
          </p>
        ) : null}

        <DeleteBookDialog
          bookTitle={book.title}
          onConfirm={() =>
            deleteBook.mutate(book.id, {
              onSuccess: () => navigate('/shelf'),
            })
          }
          isDeleting={deleteBook.isPending}
          className="text-[20px] text-[#c0392b] hover:underline disabled:opacity-60"
        >
          Delete book
        </DeleteBookDialog>
      </div>
    </article>
  )
}
