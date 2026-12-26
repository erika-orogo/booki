import type { FormEvent } from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router'

import type { GoogleBook } from '../../models/book.ts'
import { useAddBook } from '../hooks/useAddBook.ts'
import { useSearchBooks } from '../hooks/useSearchBooks.ts'
import { useDebounce } from '../hooks/useDebounce.ts'

// Deeper than gold so the field edge clears 3:1 on the pale background.
const inputClass =
  'w-full rounded-md border border-[#8C6A2E] bg-pale px-5 py-4 text-2xl text-ink outline-none focus:border-ink'

export default function AddBook() {
  const [query, setQuery] = useState('')
  const [selectedBook, setSelectedBook] = useState<GoogleBook | null>(null)

  const debouncedQuery = useDebounce(query)
  const {
    data: books,
    isFetching,
    isError,
  } = useSearchBooks(selectedBook ? '' : debouncedQuery)

  const addBook = useAddBook()
  const navigate = useNavigate()

  const showResults =
    !selectedBook && query.trim().length >= 2 && query === debouncedQuery

  function handleSelect(book: GoogleBook) {
    setSelectedBook(book)
    setQuery(book.title)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!selectedBook) return

    addBook.mutate(
      {
        google_books_id: selectedBook.google_books_id,
      },
      { onSuccess: () => navigate('/shelf') },
    )
  }

  return (
    <section className="w-full">
      {addBook.isError && (
        <p className="mb-4 text-2xl text-[#9A4E3C]">
          Database error. Book was not added.
        </p>
      )}

      <h1 className="font-display text-5xl font-bold text-ink">
        What will you discover next?
      </h1>

      <form
        className="mt-7 flex max-w-[760px] flex-col gap-6"
        onSubmit={handleSubmit}
      >
        <div className="relative">
          <label htmlFor="book-search" className="mb-4 block text-2xl text-ink">
            Search for a book
          </label>

          <input
            id="book-search"
            autoComplete="off"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setSelectedBook(null)
            }}
            placeholder="Search by title or author..."
            className={inputClass}
          />

          {showResults && (
            <div className="absolute z-10 mt-2 max-h-96 w-full overflow-y-auto rounded-md border border-gold bg-pale shadow-lg">
              {isFetching ? (
                <p className="p-4">Searching...</p>
              ) : isError ? (
                <p className="p-4 text-[#9A4E3C]">Unable to search for books.</p>
              ) : books?.length === 0 ? (
                <p className="p-4">No books found.</p>
              ) : (
                books?.map((book) => (
                  <button
                    key={book.google_books_id}
                    type="button"
                    onClick={() => handleSelect(book)}
                    className="flex w-full items-center gap-4 border-b border-gold/60 p-4 text-left text-ink hover:bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    {book.cover_url ? (
                      <img
                        src={book.cover_url}
                        alt={`${book.title} cover`}
                        className="h-20 w-14 rounded object-contain"
                      />
                    ) : (
                      <div className="flex h-20 w-14 items-center justify-center rounded bg-cream text-xs text-ink">
                        No cover
                      </div>
                    )}

                    <div>
                      <p className="font-semibold">{book.title}</p>
                      <p className="text-sm text-ink/80">{book.author}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {selectedBook && (
          <div className="flex items-center gap-6 rounded-md border border-gold bg-pale p-5 text-ink">
            {selectedBook.cover_url && (
              <img
                src={selectedBook.cover_url}
                alt={`${selectedBook.title} cover`}
                className="h-40 w-28 object-contain"
              />
            )}

            <div>
              <h2 className="font-display text-2xl font-bold">{selectedBook.title}</h2>
              <p>{selectedBook.author}</p>
              {selectedBook.total_pages !== null && (
                <p>{selectedBook.total_pages} pages</p>
              )}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={!selectedBook || addBook.isPending}
          // Same darker terracotta as Sign up so cream text clears contrast.
          className="mt-10 w-fit rounded-full bg-[#9A4E3C] px-10 py-4 text-2xl font-medium text-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60"
        >
          {addBook.isPending ? 'Adding...' : 'Add to shelf'}
        </button>
      </form>
    </section>
  )
}
