export interface Book {
  id: number
  user_id: number
  title: string
  author: string
  status: string
  current_page: number | null
  total_pages: number | null
  rating: number | null
  review: string | null
  cover_url?: string | null
  google_books_id?: string | null
}

export interface GoogleBook {
  google_books_id: string
  title: string
  author: string
  cover_url: string | null
  total_pages: number | null
}

export interface BookUpdate {
  status?: string
  current_page?: number | null
  total_pages?: number | null
}
