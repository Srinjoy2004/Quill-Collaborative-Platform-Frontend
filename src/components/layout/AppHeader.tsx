import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { Logo } from '@/components/ui/Logo'
import { UserMenu } from '@/components/layout/UserMenu'

interface AppHeaderProps {
  actions?: ReactNode
}

export function AppHeader({ actions }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Quill home">
          <Logo size="sm" />
          <span className="text-lg font-semibold tracking-tight text-slate-900">Quill</span>
        </Link>

        <div className="flex items-center gap-2">
          {actions}
          <UserMenu />
        </div>
      </div>
    </header>
  )
}
