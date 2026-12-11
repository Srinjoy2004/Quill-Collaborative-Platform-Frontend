import { cn, getInitials, getUserColor } from '@/lib/utils'

const sizeClasses = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-sm',
  lg: 'h-12 w-12 text-base',
} as const

interface AvatarProps {
  name: string
  src?: string | null
  size?: keyof typeof sizeClasses
  className?: string
  ring?: boolean
  title?: string
}

export function Avatar({ name, src, size = 'md', className, ring = false, title }: AvatarProps) {
  const classes = cn(
    'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold text-white',
    sizeClasses[size],
    ring && 'ring-2 ring-white',
    className,
  )

  if (src) {
    return <img src={src} alt={title ?? name} title={title ?? name} className={cn(classes, 'object-cover')} />
  }

  return (
    <span
      className={classes}
      style={{ backgroundColor: getUserColor(name) }}
      title={title ?? name}
      aria-label={title ?? name}
    >
      {getInitials(name)}
    </span>
  )
}
