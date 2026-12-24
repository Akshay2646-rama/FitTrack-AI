import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

/** Backend sends LocalDateTime without a zone, e.g. "2026-12-20T15:03:00". */
export function parseDate(value?: string | null): Date | null {
  if (!value) return null
  const d = new Date(value)
  return isNaN(d.getTime()) ? null : d
}

/** Local time as "yyyy-MM-ddTHH:mm:ss" (what Spring's LocalDateTime expects). */
export function toLocalIso(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

export const fmtDate = (v?: string | null, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  parseDate(v)?.toLocaleDateString('en-IN', opts) ?? '—'

export const fmtTime = (v?: string | null) =>
  parseDate(v)?.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) ?? ''

export function fmtDuration(mins: number): string {
  if (!mins) return '0m'
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h ? `${h}h ${m ? `${m}m` : ''}`.trim() : `${m}m`
}

export const fmtNumber = (n: number) => n.toLocaleString('en-IN')

export function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export function relativeDay(v?: string | null): string {
  const d = parseDate(v)
  if (!d) return '—'
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diff = Math.round((start(new Date()) - start(d)) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff < 7) return `${diff} days ago`
  return fmtDate(v)
}
