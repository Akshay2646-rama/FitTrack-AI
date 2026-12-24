import { http } from './client'
import type { Activity, ActivityRequest, Recommendation, UserProfile } from './types'

// Endpoints = exactly what the Spring controllers expose behind the gateway.

export const activityService = {
  /** GET /api/activities  (user taken from X-User-ID set by the gateway) */
  list: () => http.get<Activity[]>('/activities').then((r) => r.data),
  /** GET /api/activities/{id} */
  get: (id: string) => http.get<Activity>(`/activities/${id}`).then((r) => r.data),
  /** POST /api/activities */
  create: (body: ActivityRequest) => http.post<Activity>('/activities', body).then((r) => r.data),
  /** PUT /api/activities/{id}  (owner only; the AI makes a fresh report) */
  update: (id: string, body: ActivityRequest) => http.put<Activity>(`/activities/${id}`, body).then((r) => r.data),
  /** DELETE /api/activities/{id}  (owner only) */
  remove: (id: string) => http.delete(`/activities/${id}`).then(() => undefined),
}

export const recommendationService = {
  /** GET /api/recommendations/activity/{activityId}  (errors until the AI has finished) */
  forActivity: (activityId: string) =>
    http.get<Recommendation>(`/recommendations/activity/${activityId}`).then((r) => r.data),
  /** GET /api/recommendations/user/{userId}  (userId = Keycloak "sub") */
  forUser: (userId: string) =>
    http.get<Recommendation[]>(`/recommendations/user/${userId}`).then((r) => r.data),
  /** DELETE /api/recommendations/activity/{activityId}  (used when a workout is edited or deleted) */
  removeForActivity: (activityId: string) =>
    http.delete(`/recommendations/activity/${activityId}`).then(() => undefined),
}

export const userService = {
  /** GET /api/users/{id}  (accepts the internal id or the Keycloak id) */
  get: (id: string) => http.get<UserProfile>(`/users/${id}`).then((r) => r.data),
}

/** The AI service saves this text when Gemini and Groq both fail (ActivityAIService.defaultRecommendation). */
export const FALLBACK_PREFIX = 'Could not get an AI analysis right now'
export const isFallbackReport = (r?: Recommendation | null) => !!r?.recommendation?.startsWith(FALLBACK_PREFIX)
