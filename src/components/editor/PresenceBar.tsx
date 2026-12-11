import type { WebsocketProvider } from 'y-websocket'

import { Avatar } from '@/components/ui/Avatar'
import { useAwareness } from '@/hooks/useAwareness'
import type { AwarenessUser } from '@/types'

interface PresenceBarProps {
  provider: WebsocketProvider | null
  currentUserId: string
  className?: string
}

export function PresenceBar({ provider, currentUserId, className }: PresenceBarProps) {
  const states = useAwareness(provider)

  const users = Array.from(states.values())
    .map((state) => state.user)
    .filter((user): user is AwarenessUser => Boolean(user))

  // One avatar per person, even if they have several tabs open.
  const uniqueUsers = Array.from(new Map(users.map((user) => [user.id, user])).values())
  const localUser = uniqueUsers.find((user) => user.id === currentUserId)
  const others = uniqueUsers.filter((user) => user.id !== currentUserId)
  const ordered = localUser ? [localUser, ...others] : others

  if (ordered.length === 0) return null

  const visible = ordered.slice(0, 4)
  const overflow = ordered.length - visible.length

  return (
    <div className={className} aria-label={`${ordered.length} people in this document`}>
      <div className="flex -space-x-2">
        {visible.map((user) => (
          <Avatar
            key={user.id}
            name={user.name}
            src={user.avatarUrl}
            size="sm"
            ring
            title={user.id === currentUserId ? `${user.name} (you)` : user.name}
          />
        ))}
        {overflow > 0 && (
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 ring-2 ring-white">
            +{overflow}
          </span>
        )}
      </div>
    </div>
  )
}
