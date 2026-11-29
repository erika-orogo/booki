import { createRoutesFromElements, Route } from 'react-router'

import AddBook from './components/AddBook.tsx'
import AuthRedirect from './components/AuthRedirect.tsx'
import Book from './components/Book.tsx'
import BookNotFound from './components/BookNotFound.tsx'
import LandingRedirect from './components/LandingRedirect.tsx'
import Layout from './components/Layout.tsx'
import ProtectedRoute from './components/ProtectedRoute.tsx'
import Shelf from './components/Shelf.tsx'

export default createRoutesFromElements(
  <>
    <Route index element={<LandingRedirect />} />
    <Route path="/auth/callback" element={<AuthRedirect />} />
    <Route element={<ProtectedRoute />}>
      <Route element={<Layout />}>
        <Route path="shelf" element={<Shelf />} />
        <Route path="books/new" element={<AddBook />} />
        <Route path="books/:id" element={<Book />} />
        <Route path="*" element={<BookNotFound />} />
      </Route>
    </Route>
  </>,
)
