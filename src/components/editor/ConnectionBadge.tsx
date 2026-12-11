import { useEffect, useState } from 'react'
import type { WebsocketProvider } from 'y-websocket'

import { cn } from '@/lib/utils'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'

type BadgeState = 'synced' | 'connecting' | 'offline' | 'denied'

const config: Record<BadgeState, { label: string; dot: string; text: string }> = {
  synced: { label: 'Synced', dot: 'bg-emerald-500', text: 'text-emerald-700' },
  connecting: { label: 'Connecting…', dot: 'bg-amber-400', text: 'text-amber-700' },
  offline: { label: 'Offline', dot: 'bg-slate-400', text: 'text-slate-500' },
  denied: { label: 'No access', dot: 'bg-red-500', text: 'text-red-600' },
}

interface ConnectionBadgeProps {
  provider: WebsocketProvider | null
}

export function ConnectionBadge({ provider }: ConnectionBadgeProps) {
  const online = useOnlineStatus()
  const [state, setState] = useState<BadgeState>('connecting')
  const [reason, setReason] = useState<string | null>(null)

  useEffect(() => {
    if (!provider) {
      setState('connecting')
      return
    }

    setState(provider.synced ? 'synced' : 'connecting')

    const handleStatus = (event: {
      status: 'connecting' | 'connected' | 'disconnected'
    }) => {
      if (event.status === 'disconnected') {
        setState('offline')
      } else if (event.status === 'connected') {
        setState(provider.synced ? 'synced' : 'connecting')
      } else {
        setState('connecting')
      }
    }

    const handleSync = (synced: boolean) => {
      setState(synced ? 'synced' : 'connecting')
    }

    const handleClosed = (event: { code: number; reason: string }) => {
      setState('denied')
      setReason(event.reason || 'You no longer have access to this document.')
    }

    provider.on('status', handleStatus)
    provider.on('sync', handleSync)
    provider.on('closed', handleClosed)

    return () => {
      provider.off('status', handleStatus)
      provider.off('sync', handleSync)
      provider.off('closed', handleClosed)
    }
  }, [provider])

  const effective: BadgeState = !online ? 'offline' : state
  const current = config[effective]

  return (
    <span
      className={cn('inline-flex items-center gap-1.5 text-xs font-medium', current.text)}
      title={
        effective === 'denied'
          ? reason ?? undefined
          : effective === 'offline'
            ? 'Changes are stored locally and will sync when the connection returns.'
            : undefined
      }
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          current.dot,
          (effective === 'connecting' || effective === 'synced') && 'animate-pulse',
        )}
      />
      {current.label}
    </span>
  )
}
