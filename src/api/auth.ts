import { request } from '@/lib/api'
import type { User } from '@/types'

export interface Credentials {
  email: string
  password: string
}

export interface RegisterInput extends Credentials {
  name: string
}

export const authApi = {
  async me(): Promise<User | null> {
    try {
      const data = await request<{ user: User }>('/api/auth/me')
      return data.user
    } catch (error) {
      if (error instanceof Error && 'status' in error && error.status === 401) {
        return null
      }
      throw error
    }
  },

  async login(input: Credentials): Promise<User> {
    const data = await request<{ user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    return data.user
  },

  async register(input: RegisterInput): Promise<User> {
    const data = await request<{ user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    return data.user
  },

  async logout(): Promise<void> {
    await request<void>('/api/auth/logout', { method: 'POST' })
  },
}
