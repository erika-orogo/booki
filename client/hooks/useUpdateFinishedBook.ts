import { useAuth0 } from '@auth0/auth0-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { updateFinishedBook } from '../apis/books.ts'

const audience = 'https://booki/api'

export function useUpdateFinishedBook() {
  const { getAccessTokenSilently } = useAuth0()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      rating,
      review,
    }: {
      id: number
      rating: number
      review: string
    }) => {
      const token = await getAccessTokenSilently({
        authorizationParams: { audience },
      })

      if (!token) {
        throw new Error('No access token')
      }

      return updateFinishedBook(token, id, rating, review)
    },
    onSuccess: async (_book, { id }) => {
      await queryClient.invalidateQueries({ queryKey: ['book', id] })
      await queryClient.invalidateQueries({ queryKey: ['books'] })
    },
  })
}
