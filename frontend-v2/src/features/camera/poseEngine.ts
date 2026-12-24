import type { PoseLandmarker } from '@mediapipe/tasks-vision'

let engine: Promise<PoseLandmarker> | null = null

/**
 * Loads the MediaPipe pose model once. Everything runs in the browser:
 * video frames are never uploaded anywhere.
 */
export function loadPoseEngine(): Promise<PoseLandmarker> {
  if (!engine) {
    engine = (async () => {
      const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision')
      const fileset = await FilesetResolver.forVisionTasks(`${window.location.origin}/mediapipe`)
      const opts = (delegate: 'GPU' | 'CPU') => ({
        baseOptions: { modelAssetPath: '/models/pose_landmarker_lite.task', delegate },
        runningMode: 'VIDEO' as const,
        numPoses: 1,
      })
      try { return await PoseLandmarker.createFromOptions(fileset, opts('GPU')) }
      catch { return await PoseLandmarker.createFromOptions(fileset, opts('CPU')) }
    })()
    engine.catch(() => { engine = null })
  }
  return engine
}

export const POSE_LINKS: [number, number][] = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24],
  [23, 25], [25, 27], [24, 26], [26, 28], [27, 31], [28, 32],
]
