import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import { ACTIVITY_TYPES } from '@/lib/activityTypes'
import { cn, toLocalIso } from '@/lib/utils'
import { useCreateActivity, useUpdateActivity } from '@/api/hooks'
import type { Activity, ActivityType } from '@/api/types'
import { Button } from './ui/button'
import { Label } from './ui/misc'
import { Sparkles } from 'lucide-react'

const optionalNumber = (max: number) =>
  z.union([z.literal(''), z.coerce.number().min(0).max(max)]).optional()

const schema = z.object({
  type: z.string().min(1),
  name: z.string().max(60).optional(),
  duration: z.coerce.number({ invalid_type_error: 'Enter minutes' }).int().min(1, 'At least 1 minute').max(600, 'Max 600 minutes'),
  caloriesBurned: z.coerce.number({ invalid_type_error: 'Enter calories' }).int().min(0).max(5000, 'Max 5000 kcal'),
  startTime: z.string().min(1, 'Pick a date and time'),
  distanceKm: optionalNumber(500),
  avgHeartRate: optionalNumber(240),
  notes: z.string().max(200).optional(),
})
type FormValues = z.input<typeof schema>

const nowForInput = () => toLocalIso(new Date()).slice(0, 16)

const metricNum = (m: Record<string, unknown>, k: string) => (typeof m[k] === 'number' ? (m[k] as number) : '')
const metricStr = (m: Record<string, unknown>, k: string) => (typeof m[k] === 'string' ? (m[k] as string) : '')

/** Pass `activity` to edit an existing workout; leave it out to log a new one. */
export function LogWorkoutForm({ onDone, activity }: { onDone?: () => void; activity?: Activity }) {
  const navigate = useNavigate()
  const create = useCreateActivity()
  const update = useUpdateActivity(activity?.id ?? '')
  const editing = !!activity
  const old = activity?.additionalMetrics ?? {}
  const { register, handleSubmit, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: activity
      ? {
          type: activity.type, name: metricStr(old, 'name'), duration: activity.duration,
          caloriesBurned: activity.caloriesBurned,
          startTime: (activity.startTime ?? toLocalIso(new Date())).slice(0, 16),
          distanceKm: metricNum(old, 'distanceKm'), avgHeartRate: metricNum(old, 'avgHeartRate'), notes: metricStr(old, 'notes'),
        }
      : { type: 'RUNNING', name: '', startTime: nowForInput(), distanceKm: '', avgHeartRate: '', notes: '' },
  })

  const onSubmit = handleSubmit(async (raw) => {
    const v = schema.parse(raw)
    // Extra fields go into additionalMetrics (a free-form map on the backend)
    // When editing, keep extra fields we don't show (e.g. camera reps) and replace the rest
    const metrics: Record<string, unknown> = { ...old }
    for (const k of ['name', 'distanceKm', 'avgHeartRate', 'notes']) delete metrics[k]
    if (v.name?.trim()) metrics.name = v.name.trim()
    if (v.distanceKm !== '' && v.distanceKm !== undefined) metrics.distanceKm = v.distanceKm
    if (v.avgHeartRate !== '' && v.avgHeartRate !== undefined) metrics.avgHeartRate = v.avgHeartRate
    if (v.notes?.trim()) metrics.notes = v.notes.trim()
    const body = {
      type: v.type as ActivityType,
      duration: v.duration,
      caloriesBurned: v.caloriesBurned,
      startTime: toLocalIso(new Date(v.startTime)),
      additionalMetrics: metrics,
    }
    try {
      if (editing) {
        await update.mutateAsync(body)
        toast.success('Workout updated', { description: 'Your AI coach is making a new report.' })
        onDone?.()
        return
      }
      const saved = await create.mutateAsync(body)
      toast.success('Workout saved', { description: 'Your AI coach is analysing it now.' })
      onDone?.()
      navigate(`/app/workouts/${saved.id}`)
    } catch (e) {
      toast.error(editing ? 'Could not update workout' : 'Could not save workout', { description: (e as Error).message })
    }
  })

  const err = (m?: string) => m && <p className="mt-1 text-xs text-red-500 dark:text-red-400">{m}</p>

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <Label>Workout type</Label>
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {ACTIVITY_TYPES.map((t) => {
                const active = field.value === t.value
                return (
                  <button
                    type="button" key={t.value} onClick={() => field.onChange(t.value)}
                    className={cn(
                      'relative flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-[11px] font-medium transition',
                      active ? 'border-lime/60 bg-lime/10 text-fg' : 'border-line bg-surface text-muted hover:border-muted/40 hover:text-fg',
                    )}
                  >
                    {active && <motion.span layoutId="typeRing" className="absolute inset-0 rounded-xl ring-1 ring-lime/50" />}
                    <t.icon size={18} style={{ color: active ? t.color : undefined }} />
                    <span className="text-center leading-tight">{t.label}</span>
                  </button>
                )
              })}
            </div>
          )}
        />
      </div>

      <div>
        <Label hint="optional">Workout name</Label>
        <input className="input" placeholder="e.g. Morning tempo run" {...register('name')} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Duration</Label>
          <div className="relative">
            <input className="input pr-12" type="number" inputMode="numeric" placeholder="45" {...register('duration')} />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">min</span>
          </div>
          {err(errors.duration?.message)}
        </div>
        <div>
          <Label>Calories burned</Label>
          <div className="relative">
            <input className="input pr-12" type="number" inputMode="numeric" placeholder="380" {...register('caloriesBurned')} />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">kcal</span>
          </div>
          {err(errors.caloriesBurned?.message)}
        </div>
      </div>

      <div>
        <Label>Date & time</Label>
        <input className="input [color-scheme:dark]" type="datetime-local" max={nowForInput()} {...register('startTime')} />
        {err(errors.startTime?.message)}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label hint="optional">Distance</Label>
          <div className="relative">
            <input className="input pr-10" type="number" step="0.01" placeholder="5.2" {...register('distanceKm')} />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">km</span>
          </div>
          {err(errors.distanceKm?.message)}
        </div>
        <div>
          <Label hint="optional">Avg heart rate</Label>
          <div className="relative">
            <input className="input pr-12" type="number" placeholder="148" {...register('avgHeartRate')} />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">bpm</span>
          </div>
          {err(errors.avgHeartRate?.message)}
        </div>
      </div>

      <div>
        <Label hint="optional">Notes for your coach</Label>
        <input className="input" placeholder="Felt strong, legs a bit tired" {...register('notes')} />
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line pt-5">
        <p className="flex items-center gap-1.5 text-xs text-muted"><Sparkles size={14} className="text-lime" /> {editing ? 'Saving makes a new AI report.' : 'Your AI coach will analyse this workout.'}</p>
        <Button type="submit" loading={create.isPending || update.isPending}>{editing ? 'Save changes' : 'Save workout'}</Button>
      </div>
    </form>
  )
}
