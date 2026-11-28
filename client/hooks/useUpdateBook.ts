import { useAuth0 } from '@auth0/auth0-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { updateBook } from '../apis/books.ts'
import type { BookUpdate } from '../../models/book.ts'

const audience = 'https://booki/api'

export function useUpdateBook(id: number) {
  const { getAccessTokenSilently } = useAuth0()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (changes: BookUpdate) => {
      const token = await getAccessTokenSilently({
        authorizationParams: { audience },
      })

      if (!token) {
        throw new Error('No access token')
      }

      return updateBook(token, id, changes)
    },
    onSuccess: async (book) => {
      queryClient.setQueryData(['book', id], book)

      await queryClient.invalidateQueries({
        queryKey: ['books'],
      })
    },
  })
}
