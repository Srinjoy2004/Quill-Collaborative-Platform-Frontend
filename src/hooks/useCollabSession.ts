import { useEffect, useState } from 'react'
import * as Y from 'yjs'
import { IndexeddbPersistence } from 'y-indexeddb'
import { WebsocketProvider } from 'y-websocket'

import { authApi } from '@/api/auth'
import { WS_URL } from '@/lib/constants'
import { getUserColor } from '@/lib/utils'
import type { User } from '@/types'

export interface CollabSession {
  ydoc: Y.Doc
  provider: WebsocketProvider
  persistence: IndexeddbPersistence
}

/**
 * Creates the Yjs document, the IndexedDB offline cache and the websocket
 * provider for one document. Everything is torn down on unmount.
 */
export function useCollabSession(docId: string, user: User) {
  const [session, setSession] = useState<CollabSession | null>(null)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let disposed = false
    let created: CollabSession | null = null
    let detachListeners: (() => void) | null = null

    try {
      const ydoc = new Y.Doc()
      const persistence = new IndexeddbPersistence(`quill-doc-${docId}`, ydoc)
      const provider = new WebsocketProvider(WS_URL, docId, ydoc, {
        connect: true,
      })

      provider.awareness.setLocalStateField('user', {
        id: user.id,
        name: user.name,
        color: getUserColor(user.id),
        avatarUrl: user.avatarUrl ?? null,
      })

      // Access tokens live 15 minutes. When the websocket upgrade is rejected
      // with 4401 (expired access cookie), make any REST call so the auth
      // middleware silently renews the cookie, then reconnect once.
      let reauthAttempts = 0
      let reauthPending = false

      const handleClosed = (event: { code: number; reason: string }) => {
        if (event.code !== 4401 || reauthPending || reauthAttempts >= 2) return

        reauthPending = true
        void authApi
          .me()
          .then((currentUser) => {
            if (!disposed && currentUser) {
              reauthAttempts += 1
              provider.connect()
            }
          })
          .catch(() => undefined)
          .finally(() => {
            reauthPending = false
          })
      }

      const handleStatus = (event: { status: 'connecting' | 'connected' | 'disconnected' }) => {
        if (event.status === 'connected') reauthAttempts = 0
      }

      provider.on('closed', handleClosed)
      provider.on('status', handleStatus)
      detachListeners = () => {
        provider.off('closed', handleClosed)
        provider.off('status', handleStatus)
      }

      created = { ydoc, provider, persistence }
      if (!disposed) {
        setSession(created)
        setError(null)
      }
    } catch (cause) {
      if (!disposed) {
        setError(cause instanceof Error ? cause : new Error('Failed to start collaboration'))
        setSession(null)
      }
    }

    return () => {
      disposed = true
      setSession(null)
      detachListeners?.()
      if (created) {
        created.provider.destroy()
        created.persistence.destroy()
        created.ydoc.destroy()
      }
    }
  }, [docId, user.id, user.name, user.avatarUrl])

  return { session, error }
}
