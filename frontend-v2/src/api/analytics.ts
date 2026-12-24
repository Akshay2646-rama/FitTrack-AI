import type { Activity } from './types'
import { parseDate } from '@/lib/utils'
import { typeMeta } from '@/lib/activityTypes'

// analyticsService: every number here is computed from the user's real activities.

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

export function totals(list: Activity[]) {
  return {
    workouts: list.length,
    minutes: list.reduce((s, a) => s + (a.duration ?? 0), 0),
    calories: list.reduce((s, a) => s + (a.caloriesBurned ?? 0), 0),
  }
}

export const when = (a: Activity) => parseDate(a.startTime) ?? parseDate(a.createdAt)

export function sortByDateDesc(list: Activity[]) {
  return [...list].sort((a, b) => (when(b)?.getTime() ?? 0) - (when(a)?.getTime() ?? 0))
}

export function today(list: Activity[]) {
  const k = dayKey(new Date())
  return totals(list.filter((a) => { const d = when(a); return d && dayKey(d) === k }))
}

/** Last 7 days, oldest first. */
export function lastNDays(list: Activity[], n = 7) {
  const days: { label: string; date: Date; minutes: number; calories: number; workouts: number }[] = []
  const now = startOfDay(new Date())
  for (let i = n - 1; i >= 0; i--) {
    const date = new Date(now); date.setDate(now.getDate() - i)
    days.push({ label: date.toLocaleDateString('en-IN', { weekday: 'short' }), date, minutes: 0, calories: 0, workouts: 0 })
  }
  const index = new Map(days.map((d, i) => [dayKey(d.date), i]))
  for (const a of list) {
    const d = when(a); if (!d) continue
    const i = index.get(dayKey(d)); if (i === undefined) continue
    days[i].minutes += a.duration ?? 0
    days[i].calories += a.caloriesBurned ?? 0
    days[i].workouts += 1
  }
  return days
}

/** Number of distinct days with a workout in the last 7 days. */
export const activeDays = (list: Activity[]) => lastNDays(list, 7).filter((d) => d.workouts > 0).length

/** Current streak of consecutive days with a workout (today or yesterday counts as ongoing). */
export function streak(list: Activity[]) {
  const set = new Set(list.map(when).filter(Boolean).map((d) => dayKey(d as Date)))
  let count = 0
  const cur = startOfDay(new Date())
  if (!set.has(dayKey(cur))) cur.setDate(cur.getDate() - 1)
  while (set.has(dayKey(cur))) { count++; cur.setDate(cur.getDate() - 1) }
  return count
}

export function byType(list: Activity[]) {
  const map = new Map<string, { type: string; label: string; color: string; workouts: number; minutes: number; calories: number }>()
  for (const a of list) {
    const m = typeMeta(a.type)
    const e = map.get(a.type) ?? { type: a.type, label: m.label, color: m.color, workouts: 0, minutes: 0, calories: 0 }
    e.workouts++; e.minutes += a.duration ?? 0; e.calories += a.caloriesBurned ?? 0
    map.set(a.type, e)
  }
  return [...map.values()].sort((a, b) => b.workouts - a.workouts)
}

/** Last N months, oldest first. */
export function monthly(list: Activity[], n = 6) {
  const now = new Date()
  const months = Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1)
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString('en-IN', { month: 'short' }), workouts: 0, minutes: 0, calories: 0 }
  })
  const idx = new Map(months.map((m, i) => [m.key, i]))
  for (const a of list) {
    const d = when(a); if (!d) continue
    const i = idx.get(`${d.getFullYear()}-${d.getMonth()}`); if (i === undefined) continue
    months[i].workouts++; months[i].minutes += a.duration ?? 0; months[i].calories += a.caloriesBurned ?? 0
  }
  return months
}

/** One point per workout, oldest first (for trend lines). */
export function sessionTrend(list: Activity[], n = 20) {
  return sortByDateDesc(list).slice(0, n).reverse().map((a) => ({
    label: when(a)?.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) ?? '',
    minutes: a.duration ?? 0,
    calories: a.caloriesBurned ?? 0,
  }))
}
