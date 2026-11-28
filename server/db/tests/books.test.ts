import { beforeAll, beforeEach, afterAll, describe, it, expect } from 'vitest'

import connection from '../connection.ts'
import {
  createBook,
  getBookForUser,
  getBooksByUserId,
  deleteBook,
  updateBook,
} from '../books.ts'

beforeAll(async () => {
  await connection.migrate.latest()
})

beforeEach(async () => {
  await connection.seed.run()
})

afterAll(async () => {
  await connection.destroy()
})

describe('getBooksByUserId', () => {
  it('returns the books for that person', async () => {
    const books = await getBooksByUserId(1)

    expect(books).toHaveLength(3)
    expect(books.map((book) => book.title)).toEqual([
      'Protocols',
      'The Calamity Club',
      'The Selfish Gene',
    ])
  })

  it('returns an empty list when that person has no books', async () => {
    const books = await getBooksByUserId(99)

    expect(books).toEqual([])
  })
})

describe('getBookForUser', () => {
  it("returns that person's book", async () => {
    const book = await getBookForUser(1, 1)

    expect(book?.title).toBe('Protocols')
    expect(book?.user_id).toBe(1)
  })

  it("does not return someone else's book", async () => {
    const book = await getBookForUser(1, 99)

    expect(book).toBeUndefined()
  })
})

describe('createBook', () => {
  it('adds the book to that person as a wishlist item', async () => {
    const googleBook = {
      google_books_id: 'test-google-book-id',
      title: 'Winnie the Pooh',
      author: 'A. A. Milne',
      cover_url: 'https://example.com/cover.jpg',
      total_pages: 160,
    }

    const book = await createBook(1, googleBook)

    expect(book).toMatchObject({
      user_id: 1,
      google_books_id: 'test-google-book-id',
      title: 'Winnie the Pooh',
      author: 'A. A. Milne',
      cover_url: 'https://example.com/cover.jpg',
      total_pages: 160,
      status: 'wishlist',
    })

    expect(typeof book.id).toBe('number')

    const books = await getBooksByUserId(1)
    expect(books).toHaveLength(4)
  })
})

describe('deleteBook', () => {
  it('deletes a book from the shelf', async () => {
    const deleted = await deleteBook(1, 1)

    expect(deleted).toBe(1)

    const books = await getBooksByUserId(1)

    expect(books).toHaveLength(2)
    expect(books.find((book) => book.id === 1)).toBeUndefined()
  })

  it('does not delete another user’s book', async () => {
    const deleted = await deleteBook(1, 99)

    expect(deleted).toBe(0)

    const book = await getBookForUser(1, 1)

    expect(book).toBeDefined()
  })

  it('returns zero when the book does not exist', async () => {
    const deleted = await deleteBook(999, 1)

    expect(deleted).toBe(0)
  })
})

describe('updateBook', () => {
  it('updates the status and current page', async () => {
    const book = await updateBook(1, 1, {
      status: 'reading',
      current_page: 120,
    })

    expect(book).toMatchObject({
      id: 1,
      status: 'reading',
      current_page: 120,
    })
  })

  it("does not update someone else's book", async () => {
    const book = await updateBook(1, 99, { status: 'reading' })

    expect(book).toBeUndefined()

    const unchanged = await getBookForUser(1, 1)
    expect(unchanged?.status).toBe('wishlist')
  })
})
