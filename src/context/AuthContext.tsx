import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'

import { authApi } from '@/api/auth'
import { queryKeys } from '@/lib/queryClient'
import type { User } from '@/types'

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

interface AuthContextValue {
  user: User | null
  status: AuthStatus
  setUser: (user: User | null) => void
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()

  const { data, isPending } = useQuery({
    queryKey: queryKeys.me,
    queryFn: authApi.me,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

  const setUser = useCallback(
    (user: User | null) => {
      queryClient.setQueryData(queryKeys.me, user)
    },
    [queryClient],
  )

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== queryKeys.me[0],
      })
      queryClient.setQueryData(queryKeys.me, null)
    }
  }, [queryClient])

  useEffect(() => {
    const handleUnauthorized = () => {
      queryClient.setQueryData(queryKeys.me, null)
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== queryKeys.me[0],
      })
    }
    window.addEventListener('app:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('app:unauthorized', handleUnauthorized)
  }, [queryClient])

  const user = data ?? null
  const status: AuthStatus = isPending ? 'loading' : user ? 'authenticated' : 'unauthenticated'

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, setUser, logout }),
    [user, status, setUser, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return context
}
