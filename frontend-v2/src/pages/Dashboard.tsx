import { Link } from 'react-router-dom'
import { ArrowRight, CalendarCheck, Clock, Dumbbell, Flame, Plus, Sparkles, Trophy } from 'lucide-react'
import { useActivities, useUserRecommendations } from '@/api/hooks'
import { activeDays, lastNDays, sortByDateDesc, streak, today, totals, when } from '@/api/analytics'
import { isFallbackReport } from '@/api/services'
import { useAuth } from '@/lib/auth'
import { useUi } from '@/store/ui'
import { fmtDuration, fmtNumber, greeting, parseDate, relativeDay } from '@/lib/utils'
import { typeMeta } from '@/lib/activityTypes'
import { StatCard } from '@/components/ui/stat'
import { Card, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { EmptyState, ErrorBox, Skeleton } from '@/components/ui/misc'
import { BarsChart } from '@/components/charts'
import { WorkoutRow, workoutName } from '@/components/WorkoutRow'

export default function Dashboard() {
  const { firstName } = useAuth()
  const setLogOpen = useUi((s) => s.setLogOpen)
  const activities = useActivities()
  const recs = useUserRecommendations()

  const list = activities.data ?? []
  const t = totals(list)
  const td = today(list)
  const week = lastNDays(list, 7)
  const recent = sortByDateDesc(list).slice(0, 5)
  const recMap = new Map((recs.data ?? []).map((r) => [r.activityId, r]))
  const days = activeDays(list)
  const st = streak(list)

  // Latest report = report of the most recent activity that has one
  const latestActivity = sortByDateDesc(list).find((a) => recMap.has(a.id))
  const latest = latestActivity ? recMap.get(latestActivity.id) : undefined

  const loading = activities.isLoading

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">{greeting()}, {firstName}</h1>
          <p className="mt-1 text-sm text-muted">
            {loading ? 'Loading your training…' : td.workouts > 0
              ? <>Today: <span className="text-fg">{td.workouts} workout{td.workouts > 1 ? 's' : ''}</span> · <span className="text-fg">{fmtDuration(td.minutes)}</span> · <span className="text-fg">{fmtNumber(td.calories)} kcal</span></>
              : 'No workout logged today yet. Ready when you are.'}
          </p>
        </div>
        <Button onClick={() => setLogOpen(true)}><Plus size={16} /> Quick log workout</Button>
      </div>

      {activities.isError && <ErrorBox message={(activities.error as Error).message} onRetry={() => activities.refetch()} />}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {loading ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[124px]" />) : (
          <>
            <StatCard label="Total workouts" value={fmtNumber(t.workouts)} icon={<Dumbbell size={17} />} hint={`${td.workouts} today`} />
            <StatCard label="Total time" value={fmtDuration(t.minutes)} icon={<Clock size={17} />} hint={`${fmtDuration(td.minutes)} today`} delay={0.05} />
            <StatCard label="Calories burned" value={fmtNumber(t.calories)} unit="kcal" icon={<Flame size={17} />} hint={`${fmtNumber(td.calories)} kcal today`} delay={0.1} />
            <StatCard label="Weekly consistency" value={`${days}/7`} unit="days" icon={<CalendarCheck size={17} />}
              hint={<div className="mt-1 flex gap-1">{week.map((d) => <span key={d.label + d.date.getDate()} title={d.label} className={`h-1.5 flex-1 rounded-full ${d.workouts ? 'bg-lime' : 'bg-line'}`} />)}</div>} delay={0.15} />
          </>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Weekly activity" subtitle="Minutes trained per day, last 7 days"
            action={st > 0 ? <span className="flex items-center gap-1.5 rounded-full bg-lime/10 px-2.5 py-1 text-xs font-semibold accent-text"><Trophy size={13} /> {st}-day streak</span> : undefined} />
          <div className="px-3 pb-4 pt-2">
            {loading ? <Skeleton className="m-2 h-[220px]" /> : t.workouts === 0
              ? <EmptyState icon={<Dumbbell size={20} />} title="Your chart starts with your first workout" text="Log a session and your weekly activity appears here." />
              : <BarsChart data={week} x="label" y="minutes" unit="min" highlightLast />}
          </div>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-lime/10 blur-3xl" />
          <CardHeader title="Latest AI coaching" icon={<Sparkles size={16} />} subtitle={latestActivity ? `${typeMeta(latestActivity.type).label} · ${relativeDay(latestActivity.startTime)}` : undefined} />
          <div className="p-5">
            {recs.isLoading || loading ? <div className="space-y-2"><Skeleton className="h-4" /><Skeleton className="h-4 w-4/5" /><Skeleton className="h-4 w-3/5" /></div>
              : latest && latestActivity ? (
                <>
                  <p className="line-clamp-4 text-sm leading-relaxed text-fg/90">{latest.recommendation}</p>
                  {!isFallbackReport(latest) && latest.improvements?.[0] && (
                    <div className="mt-4 rounded-xl border border-line bg-surface p-3 text-sm">
                      <span className="text-xs font-semibold accent-text">Top improvement</span>
                      <p className="mt-1">{latest.improvements[0]}</p>
                    </div>
                  )}
                  <Link to={`/app/workouts/${latestActivity.id}`} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold accent-text hover:gap-2 transition-all">
                    Read full report <ArrowRight size={14} />
                  </Link>
                </>
              ) : (
                <p className="text-sm text-muted">No reports yet. Log a workout and your AI coach will review it within seconds.</p>
              )}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Recent workouts" subtitle="Your last 5 sessions"
          action={list.length > 0 && <Link to="/app/workouts" className="text-sm font-medium text-muted hover:text-fg">View all</Link>} />
        <div className="p-2">
          {loading ? <div className="space-y-2 p-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
            : recent.length === 0
              ? <EmptyState icon={<Dumbbell size={20} />} title="No workouts yet" text="Log your first workout to start tracking and get AI coaching." action={<Button onClick={() => setLogOpen(true)}><Plus size={15} /> Log workout</Button>} />
              : recent.map((a) => <WorkoutRow key={a.id} a={a} ready={recMap.has(a.id)} fallback={isFallbackReport(recMap.get(a.id))} />)}
        </div>
      </Card>

      {list.length > 0 && (
        <p className="text-center text-xs text-muted">
          Tracking since {parseDate(sortByDateDesc(list).at(-1)?.startTime)?.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) ?? '—'} ·
          last session: {workoutName(sortByDateDesc(list)[0])}, {relativeDay(when(sortByDateDesc(list)[0])?.toISOString())}
        </p>
      )}
    </div>
  )
}
