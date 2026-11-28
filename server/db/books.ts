import db from './connection.ts'
import { Book, BookUpdate, GoogleBook } from '../../models/book.ts'

export async function getBooksByUserId(userId: number) {
  const books = await db('books').where({ user_id: userId }).select()
  return books as Book[]
}

export async function getBookForUser(bookId: number, userId: number) {
  const book = await db('books').where({ id: bookId, user_id: userId }).first()
  return book as Book | undefined
}

export async function createBook(userId: number, book: GoogleBook) {
  const [insertedId] = await db('books').insert({
    user_id: userId,
    google_books_id: book.google_books_id,
    title: book.title,
    author: book.author,
    cover_url: book.cover_url,
    total_pages: book.total_pages,
    status: 'wishlist',
  })

  const savedBook = await db('books')
    .where({ id: Number(insertedId) })
    .first()

  return savedBook as Book
}

export async function updateFinishedBook(
  bookId: number,
  userId: number,
  rating: number,
  review: string,
) {
  const updated = await db('books')
    .where({ id: bookId, user_id: userId, status: 'finished' })
    .update({ rating, review })

  if (updated === 0) {
    return undefined
  }

  const book = await db('books').where({ id: bookId, user_id: userId }).first()
  return book as Book | undefined
}

export async function deleteBook(bookId: number, userId: number) {
  return db('books')
    .where({
      id: bookId,
      user_id: userId,
    })
    .delete()
}

export async function updateBook(
  bookId: number,
  userId: number,
  changes: BookUpdate,
) {
  const updated = await db('books')
    .where({ id: bookId, user_id: userId })
    .update(changes)

  if (!updated) {
    return undefined
  }

  return getBookForUser(bookId, userId)
}
