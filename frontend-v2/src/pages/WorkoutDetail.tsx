import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, Flame, Gauge, HeartPulse, MapPin, NotebookPen, Pencil, Repeat, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { POLL_MAX_ATTEMPTS, useActivity, useDeleteActivity, useRecommendationPolling } from '@/api/hooks'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { LogWorkoutForm } from '@/components/LogWorkoutForm'
import { typeMeta } from '@/lib/activityTypes'
import { fmtDate, fmtDuration, fmtTime } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { ErrorBox, Skeleton, Badge } from '@/components/ui/misc'
import { AiProcessing, AiReport, AiTimeout } from '@/components/AiReport'
import { workoutName } from '@/components/WorkoutRow'

function Metric({ icon, label, value, unit }: { icon: ReactNode; label: string; value: ReactNode; unit?: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center gap-1.5 text-xs text-muted">{icon}{label}</div>
      <div className="mt-1.5"><span className="num text-xl font-bold">{value}</span>{unit && <span className="ml-1 text-xs text-muted">{unit}</span>}</div>
    </div>
  )
}

export default function WorkoutDetail() {
  const { id = '' } = useParams()
  const activity = useActivity(id)
  const report = useRecommendationPolling(id)
  const navigate = useNavigate()
  const del = useDeleteActivity()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const onDelete = async () => {
    try {
      await del.mutateAsync(id)
      toast.success('Workout deleted')
      navigate('/app/workouts', { replace: true })
    } catch (e) {
      toast.error('Could not delete workout', { description: (e as Error).message })
    }
  }
  const a = activity.data
  const m = typeMeta(a?.type)
  const metrics = a?.additionalMetrics ?? {}
  const num = (k: string) => (typeof metrics[k] === 'number' ? (metrics[k] as number) : undefined)
  const distance = num('distanceKm'); const hr = num('avgHeartRate'); const reps = num('reps')
  const pace = distance && a?.duration ? a.duration / distance : undefined

  return (
    <div className="space-y-6">
      <Link to="/app/workouts" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"><ArrowLeft size={15} /> My workouts</Link>

      {activity.isError && <ErrorBox message={(activity.error as Error).message} onRetry={() => activity.refetch()} />}

      {activity.isLoading || !a ? <Skeleton className="h-44" /> : (
        <Card className="relative overflow-hidden p-6">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl" style={{ background: `${m.color}22` }} />
          <div className="relative flex flex-wrap items-center gap-4">
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-surface" style={{ color: m.color }}><m.icon size={26} /></span>
            <div className="flex-1">
              <div className="flex items-center gap-2"><h1 className="text-2xl font-bold tracking-tight">{workoutName(a)}</h1>{metrics.source === 'camera' && <Badge>Camera</Badge>}</div>
              <p className="text-sm text-muted">{m.label} · {fmtDate(a.startTime, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} at {fmtTime(a.startTime)}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}><Pencil size={14} /> Edit</Button>
              <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}><Trash2 size={14} /> Delete</Button>
            </div>
          </div>
          <div className="relative mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Metric icon={<Clock size={13} />} label="Duration" value={fmtDuration(a.duration)} />
            <Metric icon={<Flame size={13} />} label="Calories" value={a.caloriesBurned} unit="kcal" />
            {distance !== undefined && <Metric icon={<MapPin size={13} />} label="Distance" value={distance} unit="km" />}
            {pace !== undefined && <Metric icon={<Gauge size={13} />} label="Avg pace" value={pace.toFixed(1)} unit="min/km" />}
            {hr !== undefined && <Metric icon={<HeartPulse size={13} />} label="Avg heart rate" value={hr} unit="bpm" />}
            {reps !== undefined && <Metric icon={<Repeat size={13} />} label="Reps" value={reps} />}
          </div>
          {typeof metrics.notes === 'string' && (
            <p className="relative mt-4 flex items-start gap-2 rounded-xl border border-line bg-surface p-3 text-sm text-muted"><NotebookPen size={15} className="mt-0.5 shrink-0" />{metrics.notes}</p>
          )}
        </Card>
      )}

      <div>
        <h2 className="mb-3 text-lg font-semibold tracking-tight">AI coaching report</h2>
        {report.data ? <AiReport rec={report.data} />
          : report.timedOut ? <AiTimeout onRetry={report.restart} />
            : <AiProcessing attempts={report.attempts} maxAttempts={POLL_MAX_ATTEMPTS} />}
      </div>

      {a && (
        <Dialog open={editOpen} onClose={() => setEditOpen(false)} title="Edit workout" subtitle="Change any field and save.">
          <LogWorkoutForm key={a.updatedAt ?? a.id} activity={a} onDone={() => setEditOpen(false)} />
        </Dialog>
      )}

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete this workout?" subtitle="This also removes its AI report. You can't undo this." width={440}>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeleteOpen(false)}>Cancel</Button>
          <Button variant="danger" loading={del.isPending} onClick={onDelete}><Trash2 size={15} /> Delete</Button>
        </div>
      </Dialog>
    </div>
  )
}
