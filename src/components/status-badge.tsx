import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const toneStyles: Record<StatusTone, { badge: string; dot: string }> = {
  success: {
    badge:
      'border-success/30 bg-success/10 text-success dark:border-success/35 dark:bg-success/15',
    dot: 'bg-success',
  },
  warning: {
    badge:
      'border-warning/35 bg-warning/15 text-amber-800 dark:border-warning/35 dark:bg-warning/15 dark:text-warning',
    dot: 'bg-warning',
  },
  danger: {
    badge:
      'border-destructive/30 bg-destructive/10 text-destructive dark:border-destructive/35 dark:bg-destructive/15',
    dot: 'bg-destructive',
  },
  info: {
    badge:
      'border-info/30 bg-info/10 text-info dark:border-info/35 dark:bg-info/15',
    dot: 'bg-info',
  },
  neutral: {
    badge: 'border-border bg-muted/70 text-muted-foreground',
    dot: 'bg-muted-foreground/70',
  },
}

export function StatusBadge({
  tone = 'neutral',
  dot = true,
  className,
  children,
}: {
  tone?: StatusTone
  dot?: boolean
  className?: string
  children: React.ReactNode
}) {
  const styles = toneStyles[tone]
  return (
    <Badge
      variant='outline'
      className={cn('gap-1.5 font-medium', styles.badge, className)}
    >
      {dot && (
        <span
          className={cn('size-1.5 shrink-0 rounded-full', styles.dot)}
          aria-hidden='true'
        />
      )}
      {children}
    </Badge>
  )
}
