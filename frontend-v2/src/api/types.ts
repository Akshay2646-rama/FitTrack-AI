// Types copied from the backend DTOs (do not add fields the backend doesn't send)

export type ActivityType =
  | 'RUNNING' | 'WALKING' | 'CYCLING' | 'SWIMMING' | 'WEIGHT_TRAINING'
  | 'YOGA' | 'HIIT' | 'CARDIO' | 'STRETCHING' | 'OTHER'

/** activityservice/dto/ActivityResponse.java */
export interface Activity {
  id: string
  userId: string
  type: ActivityType
  duration: number
  caloriesBurned: number
  startTime: string | null
  additionalMetrics: Record<string, unknown> | null
  createdAt: string | null
  updatedAt: string | null
}

/** activityservice/dto/ActivityRequest.java (userId is added by the gateway from the JWT) */
export interface ActivityRequest {
  type: ActivityType
  duration: number
  caloriesBurned: number
  startTime: string
  additionalMetrics: Record<string, unknown>
}

/** aiservice/model/Recommendation.java */
export interface Recommendation {
  id: string
  activityId: string
  userId: string
  activityType: string
  recommendation: string
  improvements: string[]
  suggestions: string[]
  safety: string[]
  createdAt: string | null
}

/** userservice/dto/UserResponse.java */
export interface UserProfile {
  id: string
  keycloakId: string | null
  email: string
  firstName: string | null
  lastName: string | null
  createdAt: string | null
  updatedAt: string | null
}
