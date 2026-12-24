import { Activity, Bike, Dumbbell, Flame, Footprints, HeartPulse, PersonStanding, Waves, Wind, Zap, type LucideIcon } from 'lucide-react'
import type { ActivityType } from '@/api/types'

/** Exactly the values of the backend enum ActivityType.java */
export const ACTIVITY_TYPES: { value: ActivityType; label: string; icon: LucideIcon; color: string }[] = [
  { value: 'RUNNING', label: 'Running', icon: Footprints, color: '#B6F34A' },
  { value: 'WALKING', label: 'Walking', icon: PersonStanding, color: '#7DD3FC' },
  { value: 'CYCLING', label: 'Cycling', icon: Bike, color: '#FBBF24' },
  { value: 'SWIMMING', label: 'Swimming', icon: Waves, color: '#38BDF8' },
  { value: 'WEIGHT_TRAINING', label: 'Strength Training', icon: Dumbbell, color: '#F472B6' },
  { value: 'YOGA', label: 'Yoga', icon: Wind, color: '#A78BFA' },
  { value: 'HIIT', label: 'HIIT', icon: Zap, color: '#FB923C' },
  { value: 'CARDIO', label: 'Cardio', icon: HeartPulse, color: '#F87171' },
  { value: 'STRETCHING', label: 'Stretching', icon: Flame, color: '#34D399' },
  { value: 'OTHER', label: 'Other', icon: Activity, color: '#94A3B8' },
]

export const typeMeta = (t?: string) => ACTIVITY_TYPES.find((x) => x.value === t) ?? ACTIVITY_TYPES[ACTIVITY_TYPES.length - 1]
