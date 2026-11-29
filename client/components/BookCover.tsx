import type { Book } from '../../models/book.ts'

export default function BookCover({
  book,
  className = '',
}: {
  book: Book
  className?: string
}) {
  const size = `shrink-0 border border-gold ${className}`

  if (book.cover_url) {
    return (
      <img src={book.cover_url} alt="" className={`${size} object-cover`} />
    )
  }

  return (
    <div
      className={`flex items-center justify-center bg-pale px-3 text-center text-sm text-ink ${size}`}
    >
      No Book Cover
    </div>
  )
}
