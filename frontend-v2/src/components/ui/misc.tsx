import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn('relative overflow-hidden rounded-lg bg-surface', className)}>
    <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-fg/5 to-transparent" />
  </div>
)

export function Badge({ className, tone = 'neutral', ...p }: HTMLAttributes<HTMLSpanElement> & { tone?: 'neutral' | 'lime' | 'amber' | 'red' }) {
  const tones = {
    neutral: 'bg-surface text-muted border-line',
    lime: 'bg-lime/10 accent-text border-lime/25',
    amber: 'bg-amber-400/10 text-amber-500 dark:text-amber-300 border-amber-400/25',
    red: 'bg-red-500/10 text-red-500 dark:text-red-400 border-red-500/25',
  }
  return <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium', tones[tone], className)} {...p} />
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl border border-line bg-surface text-muted">{icon}</div>
      <h4 className="font-semibold">{title}</h4>
      <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function Label({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted">
      <span>{children}</span>
      {hint && <span className="font-normal opacity-70">{hint}</span>}
    </label>
  )
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-500 dark:text-red-400">
      <span>{message}</span>
      {onRetry && <button onClick={onRetry} className="font-semibold underline-offset-2 hover:underline">Retry</button>}
    </div>
  )
}
