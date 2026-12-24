import { CalendarRange, Clock, Dumbbell, Flame, Gauge, Trophy } from 'lucide-react'
import { useActivities } from '@/api/hooks'
import { activeDays, byType, lastNDays, monthly, sessionTrend, streak, totals } from '@/api/analytics'
import { fmtDuration, fmtNumber } from '@/lib/utils'
import { Card, CardHeader } from '@/components/ui/card'
import { EmptyState, ErrorBox, PageHeader, Skeleton } from '@/components/ui/misc'
import { StatCard } from '@/components/ui/stat'
import { BarsChart, DonutChart, TrendChart } from '@/components/charts'

export default function Analytics() {
  const activities = useActivities()
  const list = activities.data ?? []
  const t = totals(list)
  const types = byType(list)
  const avg = t.workouts ? Math.round(t.minutes / t.workouts) : 0

  if (activities.isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><div className="grid grid-cols-2 gap-4 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div><Skeleton className="h-72" /></div>

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" subtitle="Computed live from every workout you've logged." />
      {activities.isError && <ErrorBox message={(activities.error as Error).message} onRetry={() => activities.refetch()} />}

      {list.length === 0 ? (
        <Card><EmptyState icon={<Dumbbell size={20} />} title="No data yet" text="Charts appear as soon as you log your first workout. Nothing here is estimated or made up." /></Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard label="Workouts" value={fmtNumber(t.workouts)} icon={<Dumbbell size={17} />} hint={`${activeDays(list)} active days this week`} />
            <StatCard label="Total time" value={fmtDuration(t.minutes)} icon={<Clock size={17} />} hint={`${fmtDuration(avg)} per workout`} delay={0.05} />
            <StatCard label="Calories" value={fmtNumber(t.calories)} unit="kcal" icon={<Flame size={17} />} hint={`${fmtNumber(Math.round(t.calories / t.workouts))} kcal per workout`} delay={0.1} />
            <StatCard label="Current streak" value={streak(list)} unit="days" icon={<Trophy size={17} />} hint="Consecutive days with a workout" delay={0.15} />
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader title="Weekly activity" subtitle="Minutes per day, last 7 days" icon={<CalendarRange size={16} />} />
              <div className="px-3 pb-4 pt-2"><BarsChart data={lastNDays(list, 7)} x="label" y="minutes" unit="min" highlightLast /></div>
            </Card>
            <Card>
              <CardHeader title="Workout mix" subtitle="Sessions by type" />
              <div className="px-5 pb-5">
                <DonutChart data={types} valueKey="workouts" height={190} />
                <div className="mt-3 space-y-2">
                  {types.map((x) => (
                    <div key={x.type} className="flex items-center gap-2 text-sm">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: x.color }} />
                      <span className="flex-1">{x.label}</span>
                      <span className="num text-muted">{x.workouts}</span>
                      <span className="num w-10 text-right text-xs text-muted">{Math.round((x.workouts / t.workouts) * 100)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader title="Duration trend" subtitle="Minutes per session, last 20 sessions" icon={<Gauge size={16} />} />
              <div className="px-3 pb-4 pt-2"><TrendChart id="dur" data={sessionTrend(list)} x="label" y="minutes" unit="min" /></div>
            </Card>
            <Card>
              <CardHeader title="Calories trend" subtitle="kcal per session, last 20 sessions" icon={<Flame size={16} />} />
              <div className="px-3 pb-4 pt-2"><TrendChart id="cal" data={sessionTrend(list)} x="label" y="calories" unit="kcal" color="#FBBF24" /></div>
            </Card>
          </div>

          <Card>
            <CardHeader title="Monthly overview" subtitle="Workouts per month, last 6 months" />
            <div className="grid gap-6 px-3 pb-5 pt-2 lg:grid-cols-3">
              <div className="lg:col-span-2"><BarsChart data={monthly(list)} x="label" y="workouts" unit="workouts" highlightLast /></div>
              <div className="space-y-2 px-2">
                {monthly(list).slice().reverse().map((mo) => (
                  <div key={mo.key} className="flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2 text-sm">
                    <span className="font-medium">{mo.label}</span>
                    <span className="text-xs text-muted"><span className="num text-fg">{mo.workouts}</span> sessions · <span className="num text-fg">{fmtDuration(mo.minutes)}</span> · <span className="num text-fg">{fmtNumber(mo.calories)}</span> kcal</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="By workout type" subtitle="Totals per type" />
            <div className="overflow-x-auto p-2">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs text-muted"><th className="px-3 py-2 font-medium">Type</th><th className="px-3 py-2 text-right font-medium">Sessions</th><th className="px-3 py-2 text-right font-medium">Time</th><th className="px-3 py-2 text-right font-medium">Calories</th><th className="px-3 py-2 text-right font-medium">Avg kcal/min</th></tr></thead>
                <tbody>
                  {types.map((x) => (
                    <tr key={x.type} className="border-t border-line">
                      <td className="px-3 py-2.5"><span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: x.color }} />{x.label}</span></td>
                      <td className="num px-3 py-2.5 text-right">{x.workouts}</td>
                      <td className="num px-3 py-2.5 text-right">{fmtDuration(x.minutes)}</td>
                      <td className="num px-3 py-2.5 text-right">{fmtNumber(x.calories)}</td>
                      <td className="num px-3 py-2.5 text-right">{x.minutes ? (x.calories / x.minutes).toFixed(1) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
