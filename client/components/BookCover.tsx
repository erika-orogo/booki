import type { Book } from '../../models/book.ts'

export default function BookCover({
  book,
  className = '',
}: {
  book: Book
  className?: string
}) {
  const size = `shrink-0 border border-[#2b2724]/40 ${className}`

  if (book.cover_url) {
    return (
      <img src={book.cover_url} alt="" className={`${size} object-cover`} />
    )
  }

  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center bg-[#ddd8ce] ${size}`}
    >
      <svg
        viewBox="0 0 100 150"
        className="h-full w-full"
        stroke="#b7b1a8"
        strokeWidth="1"
      >
        <line x1="0" y1="0" x2="100" y2="150" />
        <line x1="100" y1="0" x2="0" y2="150" />
      </svg>
    </div>
  )
}
