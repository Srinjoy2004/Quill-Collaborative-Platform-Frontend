import { useEffect, useState } from 'react'
import * as Y from 'yjs'
import { IndexeddbPersistence } from 'y-indexeddb'
import { WebsocketProvider } from 'y-websocket'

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
      if (created) {
        created.provider.destroy()
        created.ydoc.destroy()
      }
    }
  }, [docId, user.id, user.name, user.avatarUrl])

  return { session, error }
}
