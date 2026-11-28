import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Response, NextFunction } from 'express'
import type { JwtRequest } from '../../auth0.ts'
import request from 'supertest'

import server from '../../server.ts'
import * as bookDb from '../../db/books.ts'
import * as userDb from '../../db/users.ts'
import * as googleBooks from '../../Services/googleBooks.ts'

vi.mock('../../auth0.ts', () => ({
  default: (req: JwtRequest, _res: Response, next: NextFunction) => {
    Object.assign(req, {
      auth: { sub: 'auth0|jane' },
    })
    next()
  },
}))

vi.mock('../../db/books.ts')
vi.mock('../../db/users.ts')
vi.mock('../../Services/googleBooks.ts')

const user = {
  id: 1,
  auth0_id: 'auth0|jane',
  name: 'Jane Doe',
  email: 'jane.doe@gmail.com',
}

const googleBook = {
  google_books_id: 'test-google-book-id',
  title: 'Winnie the Pooh',
  author: 'A. A. Milne',
  cover_url: 'https://example.com/cover.jpg',
  total_pages: 160,
}

const savedBook = {
  id: 9,
  user_id: 1,
  ...googleBook,
  status: 'wishlist',
  current_page: null,
  rating: null,
  review: null,
}

beforeEach(() => {
  vi.restoreAllMocks()
  vi.resetAllMocks()
})

describe('GET /api/v1/books/search', () => {
  it('returns matching books from Google Books', async () => {
    vi.mocked(googleBooks.searchBooks).mockResolvedValue([googleBook])

    const res = await request(server)
      .get('/api/v1/books/search')
      .query({ q: 'Winnie the Pooh' })

    expect(res.status).toBe(200)
    expect(res.body).toEqual([googleBook])
    expect(googleBooks.searchBooks).toHaveBeenCalledWith('Winnie the Pooh')
  })

  it('rejects a search query shorter than two characters', async () => {
    const res = await request(server)
      .get('/api/v1/books/search')
      .query({ q: 'a' })

    expect(res.status).toBe(400)
    expect(res.body).toEqual({
      message: 'Search query must be at least 2 characters',
    })
    expect(googleBooks.searchBooks).not.toHaveBeenCalled()
  })

  it('returns an empty list when no books are found', async () => {
    vi.mocked(googleBooks.searchBooks).mockResolvedValue([])

    const res = await request(server)
      .get('/api/v1/books/search')
      .query({ q: 'Unknown book' })

    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  it('returns 500 when Google Books fails', async () => {
    vi.mocked(googleBooks.searchBooks).mockRejectedValue(
      new Error('Google Books API is unavailable'),
    )

    const res = await request(server)
      .get('/api/v1/books/search')
      .query({ q: 'Winnie the Pooh' })

    expect(res.status).toBe(500)
    expect(res.body).toEqual({
      message: 'Could not search Google Books',
    })
  })
})

describe('GET /api/v1/books', () => {
  it("returns the signed-in person's books", async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)

    vi.mocked(bookDb.getBooksByUserId).mockResolvedValue([
      {
        id: 1,
        user_id: 1,
        title: 'Protocols',
        author: 'Andrew Huberman',
        google_books_id: null,
        cover_url: null,
        status: 'wishlist',
        current_page: null,
        total_pages: 688,
        rating: null,
        review: null,
      },
    ])

    const res = await request(server).get('/api/v1/books')

    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(res.body[0].title).toBe('Protocols')
    expect(bookDb.getBooksByUserId).toHaveBeenCalledWith(1)
  })

  it('returns an empty list when the signed-in person has no users row', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(undefined)

    const res = await request(server).get('/api/v1/books')

    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
    expect(bookDb.getBooksByUserId).not.toHaveBeenCalled()
  })

  it('returns 500 when the database fails', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})

    vi.mocked(userDb.getUserByAuth0Id).mockRejectedValue(
      new Error('database is down'),
    )

    const res = await request(server).get('/api/v1/books')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({
      message: 'Something went wrong',
    })
  })
})

describe('GET /api/v1/books/:id', () => {
  const book = {
    id: 1,
    user_id: 1,
    title: 'Protocols',
    author: 'Andrew Huberman',
    google_books_id: null,
    cover_url: null,
    status: 'wishlist',
    current_page: null,
    total_pages: 688,
    rating: null,
    review: null,
  }

  it("returns the signed-in person's book", async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.getBookForUser).mockResolvedValue(book)

    const res = await request(server).get('/api/v1/books/1')

    expect(res.status).toBe(200)
    expect(res.body.title).toBe('Protocols')
    expect(bookDb.getBookForUser).toHaveBeenCalledWith(1, 1)
  })

  it('rejects an id that is not a number', async () => {
    const res = await request(server).get('/api/v1/books/abc')

    expect(res.status).toBe(400)
    expect(res.body).toEqual({
      message: 'Book id must be a number',
    })
    expect(bookDb.getBookForUser).not.toHaveBeenCalled()
  })

  it('returns 404 when the signed-in person has no users row', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(undefined)

    const res = await request(server).get('/api/v1/books/1')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ message: 'User not found' })
    expect(bookDb.getBookForUser).not.toHaveBeenCalled()
  })

  it('returns 404 when that person does not have the book', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.getBookForUser).mockResolvedValue(undefined)

    const res = await request(server).get('/api/v1/books/1')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ message: 'Book not found' })
  })

  it('returns 500 when the database fails', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})

    vi.mocked(userDb.getUserByAuth0Id).mockRejectedValue(
      new Error('database is down'),
    )

    const res = await request(server).get('/api/v1/books/1')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({
      message: 'Could not load the book',
    })
  })
})

describe('POST /api/v1/books', () => {
  it('adds a Google book to the shelf', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(googleBooks.getGoogleBook).mockResolvedValue(googleBook)
    vi.mocked(bookDb.createBook).mockResolvedValue(savedBook)

    const res = await request(server)
      .post('/api/v1/books')
      .send({ google_books_id: 'test-google-book-id' })

    expect(res.status).toBe(201)
    expect(res.body).toEqual(savedBook)

    expect(googleBooks.getGoogleBook).toHaveBeenCalledWith(
      'test-google-book-id',
    )

    expect(bookDb.createBook).toHaveBeenCalledWith(1, googleBook)
  })

  it('rejects a book with no Google Books ID', async () => {
    const res = await request(server).post('/api/v1/books').send({})

    expect(res.status).toBe(400)
    expect(res.body).toEqual({
      message: 'Google Books ID is required',
    })
    expect(bookDb.createBook).not.toHaveBeenCalled()
  })

  it('rejects an empty Google Books ID', async () => {
    const res = await request(server)
      .post('/api/v1/books')
      .send({ google_books_id: '   ' })

    expect(res.status).toBe(400)
    expect(bookDb.createBook).not.toHaveBeenCalled()
  })

  it('rejects manually entered books', async () => {
    const res = await request(server).post('/api/v1/books').send({
      title: 'Winnie the Pooh',
      author: 'A. A. Milne',
    })

    expect(res.status).toBe(400)
    expect(bookDb.createBook).not.toHaveBeenCalled()
  })

  it('returns 404 when the book does not exist in Google Books', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)

    const error = Object.assign(new Error('Book not found'), {
      status: 404,
    })

    vi.mocked(googleBooks.getGoogleBook).mockRejectedValue(error)

    const res = await request(server)
      .post('/api/v1/books')
      .send({ google_books_id: 'invalid-book-id' })

    expect(res.status).toBe(404)
    expect(res.body).toEqual({
      message: 'Book not found in Google Books',
    })
    expect(bookDb.createBook).not.toHaveBeenCalled()
  })

  it('returns 401 when the user does not exist', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(undefined)

    const res = await request(server)
      .post('/api/v1/books')
      .send({ google_books_id: 'test-google-book-id' })

    expect(res.status).toBe(401)
    expect(googleBooks.getGoogleBook).not.toHaveBeenCalled()
    expect(bookDb.createBook).not.toHaveBeenCalled()
  })

  it('returns 500 when the database fails', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(googleBooks.getGoogleBook).mockResolvedValue(googleBook)

    vi.mocked(bookDb.createBook).mockRejectedValue(
      new Error('database is down'),
    )

    const res = await request(server)
      .post('/api/v1/books')
      .send({ google_books_id: 'test-google-book-id' })

    expect(res.status).toBe(500)
    expect(res.body).toEqual({
      message: 'Could not add the book to your shelf',
    })
  })
})

describe('PATCH /api/v1/books/:id', () => {
  const finishedBook = {
    ...savedBook,
    id: 3,
    status: 'finished',
    rating: 3,
    review: 'Updated review.',
  }

  it("saves the rating and review on the signed-in person's finished book", async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.updateFinishedBook).mockResolvedValue(finishedBook)

    const res = await request(server)
      .patch('/api/v1/books/3')
      .send({ rating: 3, review: 'Updated review.' })

    expect(res.status).toBe(200)
    expect(res.body.review).toBe('Updated review.')
    expect(bookDb.updateFinishedBook).toHaveBeenCalledWith(
      3,
      1,
      3,
      'Updated review.',
    )
  })

  it('rejects a rating that is not from 1 to 5', async () => {
    const res = await request(server)
      .patch('/api/v1/books/3')
      .send({ rating: 6, review: 'Updated review.' })

    expect(res.status).toBe(400)
    expect(res.body).toEqual({
      message: 'Rating must be a whole number from 1 to 5',
    })
    expect(bookDb.updateFinishedBook).not.toHaveBeenCalled()
  })

  it('returns 404 when that person has no finished book with that id', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.updateFinishedBook).mockResolvedValue(undefined)

    const res = await request(server)
      .patch('/api/v1/books/3')
      .send({ rating: 3, review: 'Updated review.' })

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ message: 'Finished book not found' })
  })

  it('returns 500 when the database fails', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.updateFinishedBook).mockRejectedValue(
      new Error('database is down'),
    )

    const res = await request(server)
      .patch('/api/v1/books/3')
      .send({ rating: 3, review: 'Updated review.' })

    expect(res.status).toBe(500)
    expect(res.body).toEqual({
      message: 'Could not save the rating and review',
    })
  })
})

describe('DELETE /api/v1/books/:id', () => {
  it('deletes a book from the shelf', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.deleteBook).mockResolvedValue(1)

    const res = await request(server).delete('/api/v1/books/1')

    expect(res.status).toBe(204)
    expect(bookDb.deleteBook).toHaveBeenCalledWith(1, 1)
  })

  it('returns 404 when the book is not found', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.deleteBook).mockResolvedValue(0)

    const res = await request(server).delete('/api/v1/books/999')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ message: 'Book not found' })
  })

  it('rejects an invalid book id', async () => {
    const res = await request(server).delete('/api/v1/books/abc')

    expect(res.status).toBe(400)
    expect(bookDb.deleteBook).not.toHaveBeenCalled()
  })

  it('returns 404 when the user does not exist', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(undefined)

    const res = await request(server).delete('/api/v1/books/1')

    expect(res.status).toBe(404)
    expect(bookDb.deleteBook).not.toHaveBeenCalled()
  })

  it('returns 500 when the database fails', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})

    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.deleteBook).mockRejectedValue(
      new Error('database is down'),
    )

    const res = await request(server).delete('/api/v1/books/1')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({
      message: 'Could not delete the book',
    })
  })
})

describe('PATCH /api/v1/books/:id', () => {
  const user = {
    id: 1,
    auth0_id: 'auth0|jane',
    name: 'Jane Doe',
    email: 'jane.doe@gmail.com',
  }

  const book = {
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

  it('updates the status and current page', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.getBookForUser).mockResolvedValue(book)
    vi.mocked(bookDb.updateBook).mockResolvedValue(book)

    const res = await request(server)
      .patch('/api/v1/books/1')
      .send({ status: 'reading', current_page: 120 })

    expect(res.status).toBe(200)
    expect(res.body).toEqual(book)
    expect(bookDb.updateBook).toHaveBeenCalledWith(1, 1, {
      status: 'reading',
      current_page: 120,
    })
  })

  it('rejects an unknown status', async () => {
    const res = await request(server)
      .patch('/api/v1/books/1')
      .send({ status: 'paused' })

    expect(res.status).toBe(400)
    expect(bookDb.updateBook).not.toHaveBeenCalled()
  })

  it('rejects a negative page number', async () => {
    const res = await request(server)
      .patch('/api/v1/books/1')
      .send({ current_page: -5 })

    expect(res.status).toBe(400)
    expect(bookDb.updateBook).not.toHaveBeenCalled()
  })

  it('rejects an empty update', async () => {
    const res = await request(server).patch('/api/v1/books/1').send({})

    expect(res.status).toBe(400)
    expect(res.body).toEqual({ message: 'Nothing to update' })
  })

  it('returns 404 when the book is not theirs', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.getBookForUser).mockResolvedValue(undefined)

    const res = await request(server)
      .patch('/api/v1/books/9')
      .send({ status: 'finished' })

    expect(res.status).toBe(404)
    expect(bookDb.updateBook).not.toHaveBeenCalled()
  })

  it('rejects a page past the end of the book', async () => {
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.getBookForUser).mockResolvedValue(book)

    const res = await request(server)
      .patch('/api/v1/books/1')
      .send({ current_page: 346 })

    expect(res.status).toBe(400)
    expect(bookDb.updateBook).not.toHaveBeenCalled()
  })

  it('allows any page when the page count is unknown', async () => {
    const unknownLength = { ...book, total_pages: null }
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.getBookForUser).mockResolvedValue(unknownLength)
    vi.mocked(bookDb.updateBook).mockResolvedValue({
      ...unknownLength,
      current_page: 900,
    })

    const res = await request(server)
      .patch('/api/v1/books/1')
      .send({ current_page: 900 })

    expect(res.status).toBe(200)
  })

  it('rejects a page that is not a whole number', async () => {
    const res = await request(server)
      .patch('/api/v1/books/1')
      .send({ current_page: 12.5 })

    expect(res.status).toBe(400)
    expect(bookDb.updateBook).not.toHaveBeenCalled()
  })

  it('rejects a page sent as text', async () => {
    const res = await request(server)
      .patch('/api/v1/books/1')
      .send({ current_page: '150' })

    expect(res.status).toBe(400)
  })

  it('returns 500 when the database fails', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.mocked(userDb.getUserByAuth0Id).mockResolvedValue(user)
    vi.mocked(bookDb.getBookForUser).mockResolvedValue(book)
    vi.mocked(bookDb.updateBook).mockRejectedValue(new Error('db down'))

    const res = await request(server)
      .patch('/api/v1/books/1')
      .send({ current_page: 200 })

    expect(res.status).toBe(500)
  })
})
