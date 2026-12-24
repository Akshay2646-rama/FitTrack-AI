import { useMemo, useState } from 'react'
import { ArrowDownWideNarrow, ChevronLeft, ChevronRight, Dumbbell, Plus, Search } from 'lucide-react'
import { useActivities, useUserRecommendations } from '@/api/hooks'
import { sortByDateDesc, totals, when } from '@/api/analytics'
import { isFallbackReport } from '@/api/services'
import { ACTIVITY_TYPES } from '@/lib/activityTypes'
import { cn, fmtDuration, fmtNumber } from '@/lib/utils'
import { useUi } from '@/store/ui'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { EmptyState, ErrorBox, PageHeader, Skeleton } from '@/components/ui/misc'
import { WorkoutRow, workoutName } from '@/components/WorkoutRow'

type Sort = 'newest' | 'oldest' | 'longest' | 'calories'
const PAGE = 10

export default function Workouts() {
  const activities = useActivities()
  const recs = useUserRecommendations()
  const setLogOpen = useUi((s) => s.setLogOpen)
  const [q, setQ] = useState('')
  const [type, setType] = useState<string>('ALL')
  const [sort, setSort] = useState<Sort>('newest')
  const [page, setPage] = useState(1)

  const recMap = new Map((recs.data ?? []).map((r) => [r.activityId, r]))

  const filtered = useMemo(() => {
    let l = activities.data ?? []
    if (type !== 'ALL') l = l.filter((a) => a.type === type)
    if (q.trim()) {
      const s = q.toLowerCase()
      l = l.filter((a) => workoutName(a).toLowerCase().includes(s) || a.type.toLowerCase().includes(s)
        || String(a.additionalMetrics?.notes ?? '').toLowerCase().includes(s))
    }
    switch (sort) {
      case 'oldest': return sortByDateDesc(l).reverse()
      case 'longest': return [...l].sort((a, b) => b.duration - a.duration)
      case 'calories': return [...l].sort((a, b) => b.caloriesBurned - a.caloriesBurned)
      default: return sortByDateDesc(l)
    }
  }, [activities.data, q, type, sort])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE))
  const current = Math.min(page, pages)
  const shown = filtered.slice((current - 1) * PAGE, current * PAGE)
  const t = totals(filtered)
  const counts = new Map<string, number>()
  for (const a of activities.data ?? []) counts.set(a.type, (counts.get(a.type) ?? 0) + 1)

  return (
    <div>
      <PageHeader title="My Workouts" subtitle="Every session you've logged, with its AI report status."
        action={<Button onClick={() => setLogOpen(true)}><Plus size={16} /> Log workout</Button>} />

      <div className="mb-4 flex flex-wrap gap-2">
        {[{ value: 'ALL', label: 'All' }, ...ACTIVITY_TYPES.filter((t) => counts.has(t.value))].map((t) => (
          <button key={t.value} onClick={() => { setType(t.value); setPage(1) }}
            className={cn('rounded-full border px-3 py-1.5 text-xs font-medium transition',
              type === t.value ? 'border-lime/50 bg-lime/10 text-fg' : 'border-line text-muted hover:text-fg')}>
            {t.label}{t.value !== 'ALL' && <span className="ml-1.5 text-muted">{counts.get(t.value)}</span>}
          </button>
        ))}
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-line p-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input className="input pl-9" placeholder="Search by name, type or notes…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} />
          </div>
          <div className="relative">
            <ArrowDownWideNarrow size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <select className="input w-full appearance-none pl-9 pr-8 md:w-48" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="longest">Longest duration</option>
              <option value="calories">Most calories</option>
            </select>
          </div>
        </div>

        {filtered.length > 0 && (
          <div className="flex flex-wrap gap-x-6 gap-y-1 border-b border-line px-5 py-3 text-xs text-muted">
            <span><span className="num font-semibold text-fg">{filtered.length}</span> workouts</span>
            <span><span className="num font-semibold text-fg">{fmtDuration(t.minutes)}</span> total</span>
            <span><span className="num font-semibold text-fg">{fmtNumber(t.calories)}</span> kcal</span>
          </div>
        )}

        <div className="p-2">
          {activities.isError && <div className="p-3"><ErrorBox message={(activities.error as Error).message} onRetry={() => activities.refetch()} /></div>}
          {activities.isLoading ? <div className="space-y-2 p-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
            : shown.length === 0 ? (
              (activities.data?.length ?? 0) === 0
                ? <EmptyState icon={<Dumbbell size={20} />} title="No workouts yet" text="Your workout history will appear here." action={<Button onClick={() => setLogOpen(true)}><Plus size={15} /> Log your first workout</Button>} />
                : <EmptyState icon={<Search size={20} />} title="No matches" text="Try a different search or filter." />
            ) : shown.map((a) => <WorkoutRow key={a.id} a={a} ready={recMap.has(a.id)} fallback={isFallbackReport(recMap.get(a.id))} />)}
        </div>

        {pages > 1 && (
          <div className="flex items-center justify-between border-t border-line px-5 py-3 text-sm">
            <span className="text-muted">Page {current} of {pages}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={current === 1} onClick={() => setPage(current - 1)}><ChevronLeft size={14} /> Prev</Button>
              <Button size="sm" variant="secondary" disabled={current === pages} onClick={() => setPage(current + 1)}>Next <ChevronRight size={14} /></Button>
            </div>
          </div>
        )}
      </Card>
      {filtered.length > 0 && <p className="mt-3 text-center text-xs text-muted">Showing workouts from {when(sortByDateDesc(filtered).at(-1)!)?.toLocaleDateString('en-IN')} to {when(sortByDateDesc(filtered)[0])?.toLocaleDateString('en-IN')}</p>}
    </div>
  )
}
