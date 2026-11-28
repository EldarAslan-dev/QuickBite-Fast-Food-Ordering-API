import axios from 'axios'
import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (attempt, error) => {
        if (attempt >= 1 || !axios.isAxiosError(error) || axios.isCancel(error)) return false
        const status = error.response?.status
        return !status || status >= 500
      },
    },
    mutations: { retry: false },
  },
})
