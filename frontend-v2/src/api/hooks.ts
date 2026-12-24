import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { activityService, recommendationService, userService } from './services'
import type { ActivityRequest, Recommendation } from './types'
import { useAuth } from '@/lib/auth'

export const keys = {
  activities: ['activities'] as const,
  activity: (id: string) => ['activity', id] as const,
  recommendation: (id: string) => ['recommendation', id] as const,
  userRecs: (uid: string) => ['recommendations', uid] as const,
  profile: (uid: string) => ['profile', uid] as const,
}

export const useActivities = () => useQuery({ queryKey: keys.activities, queryFn: activityService.list })

export const useActivity = (id: string) =>
  useQuery({ queryKey: keys.activity(id), queryFn: () => activityService.get(id), enabled: !!id })

export function useCreateActivity() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: ActivityRequest) => activityService.create(body),
    onSuccess: () => { qc.invalidateQueries({ queryKey: keys.activities }) },
  })
}

/** Edit: remove the old AI report first, then save. The backend sends the workout to the AI again. */
export function useUpdateActivity(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: ActivityRequest) => {
      await recommendationService.removeForActivity(id).catch(() => undefined)
      return activityService.update(id, body)
    },
    onSuccess: (saved) => {
      qc.setQueryData(keys.activity(id), saved)
      qc.resetQueries({ queryKey: keys.recommendation(id) })
      qc.invalidateQueries({ queryKey: keys.activities })
      qc.invalidateQueries({ queryKey: ['recommendations'] })
    },
  })
}

/** Delete the workout, then its AI report. */
export function useDeleteActivity() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await activityService.remove(id)
      await recommendationService.removeForActivity(id).catch(() => undefined)
    },
    onSuccess: (_d, id) => {
      qc.removeQueries({ queryKey: keys.activity(id) })
      qc.removeQueries({ queryKey: keys.recommendation(id) })
      qc.invalidateQueries({ queryKey: keys.activities })
      qc.invalidateQueries({ queryKey: ['recommendations'] })
    },
  })
}

export function useUserRecommendations() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: keys.userRecs(userId ?? ''),
    queryFn: () => recommendationService.forUser(userId!),
    enabled: !!userId,
  })
}

export function useProfile() {
  const { userId } = useAuth()
  return useQuery({ queryKey: keys.profile(userId ?? ''), queryFn: () => userService.get(userId!), enabled: !!userId, retry: 1 })
}

export const POLL_INTERVAL_MS = 3000
export const POLL_MAX_ATTEMPTS = 40 // ~2 minutes

/**
 * Polls GET /recommendations/activity/{id} until the AI service has saved a report.
 * The endpoint returns an error while the report is not ready, so errors mean "keep waiting"
 * until the attempt limit is reached. Polling stops on success, on the limit, or on unmount.
 */
export function useRecommendationPolling(activityId: string) {
  const qc = useQueryClient()
  const query = useQuery<Recommendation>({
    queryKey: keys.recommendation(activityId),
    queryFn: () => recommendationService.forActivity(activityId),
    enabled: !!activityId,
    retry: false,
    refetchOnWindowFocus: false,
    refetchInterval: (q) => {
      if (q.state.data) return false
      if (q.state.errorUpdateCount >= POLL_MAX_ATTEMPTS) return false
      return POLL_INTERVAL_MS
    },
  })
  const attempts = query.errorUpdateCount
  const timedOut = !query.data && attempts >= POLL_MAX_ATTEMPTS
  const restart = () => qc.resetQueries({ queryKey: keys.recommendation(activityId) })
  return { ...query, attempts, timedOut, restart }
}
