import { QueryClient } from '@tanstack/react-query'

import { ApiError } from '@/lib/api'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && [401, 403, 404].includes(error.status)) {
          return false
        }
        return failureCount < 2
      },
    },
    mutations: {
      retry: false,
    },
  },
})

export const queryKeys = {
  me: ['me'] as const,
  docs: (search: string) => ['docs', search] as const,
  doc: (id: string) => ['doc', id] as const,
  members: (id: string) => ['members', id] as const,
  versions: (id: string) => ['versions', id] as const,
  version: (id: string, versionId: string) => ['version', id, versionId] as const,
}
