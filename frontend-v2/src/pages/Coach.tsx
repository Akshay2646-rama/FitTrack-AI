import { Link } from 'react-router-dom'
import { ArrowRight, Brain, ShieldCheck, Sparkles, Target, TrendingUp } from 'lucide-react'
import { useActivities, useUserRecommendations } from '@/api/hooks'
import { isFallbackReport } from '@/api/services'
import { sortByDateDesc } from '@/api/analytics'
import { typeMeta } from '@/lib/activityTypes'
import { fmtDuration, relativeDay } from '@/lib/utils'
import { useUi } from '@/store/ui'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge, EmptyState, ErrorBox, PageHeader, Skeleton } from '@/components/ui/misc'
import { AiReport } from '@/components/AiReport'
import { workoutName } from '@/components/WorkoutRow'

export default function Coach() {
  const recs = useUserRecommendations()
  const activities = useActivities()
  const setLogOpen = useUi((s) => s.setLogOpen)
  const recMap = new Map((recs.data ?? []).map((r) => [r.activityId, r]))
  const withReports = sortByDateDesc(activities.data ?? []).filter((a) => recMap.has(a.id))
  const pending = (activities.data ?? []).filter((a) => !recMap.has(a.id))
  const latest = withReports[0]
  const loading = recs.isLoading || activities.isLoading

  return (
    <div className="space-y-6">
      <PageHeader title="AI Coach" subtitle="Personal coaching reports for every workout you log." />

      {(recs.isError || activities.isError) && <ErrorBox message="Could not load your reports." onRetry={() => { recs.refetch(); activities.refetch() }} />}

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { i: Brain, l: 'Reports', v: recs.data?.length ?? 0 },
          { i: TrendingUp, l: 'Improvements', v: (recs.data ?? []).reduce((s, r) => s + (r.improvements?.length ?? 0), 0) },
          { i: Target, l: 'Workout ideas', v: (recs.data ?? []).reduce((s, r) => s + (r.suggestions?.length ?? 0), 0) },
          { i: ShieldCheck, l: 'Safety tips', v: (recs.data ?? []).reduce((s, r) => s + (r.safety?.length ?? 0), 0) },
        ].map((s) => (
          <Card key={s.l} className="flex items-center gap-4 p-4">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime/10 text-lime"><s.i size={18} /></span>
            <div><div className="num text-2xl font-bold">{loading ? '–' : s.v}</div><div className="text-xs text-muted">{s.l}</div></div>
          </Card>
        ))}
      </div>

      {loading ? <Skeleton className="h-72" /> : !latest ? (
        <Card><EmptyState icon={<Sparkles size={20} />} title="Your coach is ready"
          text={pending.length ? 'Your workouts are being analysed. Reports will appear here shortly.' : 'Log a workout and get your first personal coaching report.'}
          action={<Button onClick={() => setLogOpen(true)}>Log a workout</Button>} /></Card>
      ) : (
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold tracking-tight">Latest report · {workoutName(latest)}</h2>
            <Link to={`/app/workouts/${latest.id}`} className="text-sm font-medium text-muted hover:text-fg">Open workout</Link>
          </div>
          <AiReport rec={recMap.get(latest.id)!} />
        </div>
      )}

      {withReports.length > 1 && (
        <Card>
          <div className="border-b border-line px-5 py-4 font-semibold">Report history</div>
          <div className="divide-y divide-line">
            {withReports.slice(1).map((a) => {
              const r = recMap.get(a.id)!; const m = typeMeta(a.type)
              return (
                <Link key={a.id} to={`/app/workouts/${a.id}`} className="group flex items-start gap-4 px-5 py-4 transition hover:bg-surface">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-surface" style={{ color: m.color }}><m.icon size={16} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">{workoutName(a)}
                      <span className="text-xs font-normal text-muted">{relativeDay(a.startTime)} · {fmtDuration(a.duration)}</span>
                      {isFallbackReport(r) && <Badge>Basic tips</Badge>}
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">{r.recommendation}</p>
                  </div>
                  <ArrowRight size={16} className="mt-2 text-muted transition group-hover:translate-x-0.5 group-hover:text-fg" />
                </Link>
              )
            })}
          </div>
        </Card>
      )}
    </div>
  )
}
