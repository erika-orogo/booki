import { useEffect, useState } from 'react'
import { useParams } from 'react-router'

import { useBook } from '../hooks/useBooks.ts'
import { useUpdateFinishedBook } from '../hooks/useUpdateFinishedBook.ts'
import BookNotFound from './BookNotFound.tsx'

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
  const [review, setReview] = useState('')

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

  const status = statusLabels[book.status] ?? book.status
  const rating = book.rating ?? 0
  const isFinished = book.status === 'finished'

  return (
    <article className="flex w-full flex-col gap-10 md:flex-row">
      <div className="w-[240px] shrink-0">
        {book.cover_url ? (
          <img
            src={book.cover_url}
            alt={`${book.title} cover`}
            className="w-full rounded-md object-contain shadow-md"
          />
        ) : (
          <div className="flex h-[350px] items-center justify-center rounded-md bg-[#e7e2da] text-[#6b6357]">
            No cover available
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[22px] tracking-[0.1em] text-[#3a342e]">{status}</p>

        <h1 className="mt-4 font-display text-[64px] leading-[1.05]">
          {book.title}
        </h1>

        <p className="mt-1 text-[36px] text-[#6b6357]">{book.author}</p>

        {book.total_pages && !isFinished ? (
          <p className="mt-8 text-[22px] text-[#3a342e]">
            {book.current_page ?? 0} / {book.total_pages} pages
          </p>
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
        ) : book.review ? (
          <p className="mt-8 max-w-3xl text-[22px] leading-relaxed text-[#1c1a17]">
            {book.review}
          </p>
        ) : null}
      </div>
    </article>
  )
}
