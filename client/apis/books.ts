import request from 'superagent'

import { Book, BookUpdate, GoogleBook } from '../../models/book.ts'

const rootURL = new URL(`/api/v1`, document.baseURI)

export async function getBooks(token: string): Promise<Book[]> {
  const response = await request
    .get(`${rootURL}/books`)
    .set('Authorization', `Bearer ${token}`)

  return response.body as Book[]
}

export async function getBook(token: string, id: number): Promise<Book> {
  const response = await request
    .get(`${rootURL}/books/${id}`)
    .set('Authorization', `Bearer ${token}`)

  return response.body as Book
}

export async function updateFinishedBook(
  token: string,
  id: number,
  rating: number,
  review: string,
): Promise<Book> {
  const response = await request
    .patch(`${rootURL}/books/${id}`)
    .set('Authorization', `Bearer ${token}`)
    .send({ rating, review })

  return response.body as Book
}

export async function createBook(
  token: string,
  book: { google_books_id: string },
): Promise<Book> {
  const response = await request
    .post(`${rootURL}/books`)
    .set('Authorization', `Bearer ${token}`)
    .send(book)

  return response.body as Book
}

export async function deleteBook(token: string, id: number): Promise<void> {
  await request
    .delete(`${rootURL}/books/${id}`)
    .set('Authorization', `Bearer ${token}`)
}

export async function searchBooks(
  token: string,
  query: string,
): Promise<GoogleBook[]> {
  const response = await request
    .get(`${rootURL}/books/search`)
    .set('Authorization', `Bearer ${token}`)
    .query({ q: query })

  return response.body as GoogleBook[]
}

export async function updateBook(
  token: string,
  id: number,
  changes: BookUpdate,
): Promise<Book> {
  const response = await request
    .patch(`${rootURL}/books/${id}`)
    .set('Authorization', `Bearer ${token}`)
    .send(changes)

  return response.body as Book
}
