import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export function StatCard({ label, value, unit, icon, hint, className, delay = 0 }: {
  label: string; value: ReactNode; unit?: string; icon: ReactNode; hint?: ReactNode; className?: string; delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.35 }}
      className={cn('card group relative overflow-hidden p-5 transition hover:border-lime/30', className)}
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-lime/5 blur-2xl transition group-hover:bg-lime/10" />
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-muted">{label}</span>
        <span className="text-muted transition group-hover:text-lime">{icon}</span>
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="num text-3xl font-bold">{value}</span>
        {unit && <span className="text-sm text-muted">{unit}</span>}
      </div>
      {hint && <div className="mt-1.5 text-xs text-muted">{hint}</div>}
    </motion.div>
  )
}
