import { useEffect, useState } from 'react'
import type { WebsocketProvider } from 'y-websocket'

import type { AwarenessState } from '@/types'

/**
 * Subscribes to the provider awareness (presence/cursors) and returns the
 * current states keyed by Yjs client id.
 */
export function useAwareness(
  provider: WebsocketProvider | null,
): Map<number, AwarenessState> {
  const [states, setStates] = useState<Map<number, AwarenessState>>(new Map())

  useEffect(() => {
    if (!provider) {
      setStates(new Map())
      return
    }

    const awareness = provider.awareness
    const sync = () => {
      setStates(new Map(awareness.getStates() as Map<number, AwarenessState>))
    }

    awareness.on('change', sync)
    sync()

    return () => {
      awareness.off('change', sync)
    }
  }, [provider])

  return states
}
