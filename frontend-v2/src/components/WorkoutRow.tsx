import { Link } from 'react-router-dom'
import { ChevronRight, Clock, Flame } from 'lucide-react'
import type { Activity } from '@/api/types'
import { typeMeta } from '@/lib/activityTypes'
import { fmtDuration, fmtTime, relativeDay } from '@/lib/utils'
import { Badge } from './ui/misc'

export const workoutName = (a: Activity) =>
  (typeof a.additionalMetrics?.name === 'string' && a.additionalMetrics.name) || typeMeta(a.type).label

export function ReportBadge({ ready, fallback }: { ready: boolean; fallback?: boolean }) {
  if (!ready) return <Badge tone="amber"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />Analysing</Badge>
  if (fallback) return <Badge tone="neutral">Basic tips</Badge>
  return <Badge tone="lime">AI report</Badge>
}

export function WorkoutRow({ a, ready, fallback }: { a: Activity; ready: boolean; fallback?: boolean }) {
  const m = typeMeta(a.type)
  return (
    <Link to={`/app/workouts/${a.id}`} className="group flex items-center gap-4 rounded-xl px-3 py-3 transition hover:bg-surface">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-surface" style={{ color: m.color }}>
        <m.icon size={18} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-semibold">{workoutName(a)}</span>
          {a.additionalMetrics?.source === 'camera' && <Badge tone="neutral">Camera</Badge>}
        </div>
        <div className="mt-0.5 text-xs text-muted">{relativeDay(a.startTime)} · {fmtTime(a.startTime)}</div>
      </div>
      <div className="hidden items-center gap-4 text-xs text-muted sm:flex">
        <span className="flex items-center gap-1"><Clock size={13} /><span className="num text-fg">{fmtDuration(a.duration)}</span></span>
        <span className="flex items-center gap-1"><Flame size={13} /><span className="num text-fg">{a.caloriesBurned}</span> kcal</span>
      </div>
      <ReportBadge ready={ready} fallback={fallback} />
      <ChevronRight size={16} className="text-muted transition group-hover:translate-x-0.5 group-hover:text-fg" />
    </Link>
  )
}
