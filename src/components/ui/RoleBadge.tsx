import { cn } from '@/lib/utils'
import type { Role } from '@/types'

const roleStyles: Record<Role, string> = {
  owner: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  editor: 'bg-brand-50 text-brand-700 ring-brand-600/20',
  commenter: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  viewer: 'bg-slate-100 text-slate-600 ring-slate-500/20',
}

export function RoleBadge({ role, className }: { role: Role; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset',
        roleStyles[role],
        className,
      )}
    >
      {role}
    </span>
  )
}
