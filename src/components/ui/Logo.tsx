import { useId } from 'react'

import { cn } from '@/lib/utils'

const sizes = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
} as const

interface LogoProps {
  size?: keyof typeof sizes
  className?: string
  withWordmark?: boolean
}

export function Logo({ size = 'md', className, withWordmark = false }: LogoProps) {
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, '')

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 64 64" className={cn('shrink-0', sizes[size])} aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6366f1" />
            <stop offset="1" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="14" fill={`url(#${gradientId})`} />
        <path d="M20 46c8-2 16-10 20-22-12 3-19 10-20 22Z" fill="#fff" opacity=".95" />
        <path d="M19 47l5-2-3-3-2 5Z" fill="#c7d2fe" />
      </svg>
      {withWordmark && (
        <span className="text-lg font-semibold tracking-tight text-slate-900">Quill</span>
      )}
    </span>
  )
}
