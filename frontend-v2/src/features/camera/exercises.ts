

import type { ActivityType } from '@/api/types'
export type Landmark = { x: number; y: number; z: number; visibility?: number }
// MediaPipe Pose landmark indexes
export const L = { shoulderL: 11, shoulderR: 12, elbowL: 13, elbowR: 14, wristL: 15, wristR: 16, hipL: 23, hipR: 24, kneeL: 25, kneeR: 26, ankleL: 27, ankleR: 28 }
/** Angle at point b (in degrees) formed by a-b-c. */
export function angle(a: Landmark, b: Landmark, c: Landmark) {
  
const r = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x)
  
let deg = Math.abs((r * 180) / Math.PI)
  
if (deg > 180) deg = 360 - deg
  
return deg
}
/** Score of the WEAKEST point (0 if any point is outside the picture), so one guessed joint can't fake a rep. */
const inFrame = (x: Landmark) => x.x > 0.01 && x.x < 0.99 && x.y > 0.01 && x.y < 0.99
const vis = (...p: Landmark[]) => Math.min(...p.map((x) => (inFrame(x) ? x.visibility ?? 0 : 0)))
/** Use the body side the camera sees best. */
function bestSide(lm: Landmark[], left: number[], right: number[]) {
  
const l = left.map((i) => lm[i]); const r = right.map((i) => lm[i])
  
return vis(...l) >= vis(...r) ? l : r
}
export interface Exercise {
  
id: 'squat' | 'pushup' | 'curl'
  
name: string
  
joint: string
  
/** Angle when the rep is "down" (bottom) and "up" (top). */
  
down: number
  
up: number
  
/** true if the angle gets SMALLER at the bottom of the rep. */
  
downIsSmall: boolean
  
kcalPerRep: number // rough estimate shown to the user as editable
  
type: ActivityType
  
tips: string[]
  
measure: (lm: Landmark[]) => { angle: number; visibility: number }
  
cue: (bottomAngle: number) => string | null
}
export const EXERCISES: Exercise[] = [
  
{
    
id: 'squat', name: 'Squats', joint: 'Knee angle', down: 100, up: 160, downIsSmall: true, kcalPerRep: 0.32, type: 'WEIGHT_TRAINING',
    
tips: ['Stand side-on to the camera', 'Keep your whole body in frame', 'Hips back, chest up'],
    
measure: (lm) => { const [h, k, a] = bestSide(lm, [L.hipL, L.kneeL, L.ankleL], [L.hipR, L.kneeR, L.ankleR]); return { angle: angle(h, k, a), visibility: vis(h, k, a) } },
    
cue: (b) => (b > 110 ? 'Go a little deeper' : b < 60 ? 'Control the bottom position' : null),
  
},
  
{
    
id: 'pushup', name: 'Push-ups', joint: 'Elbow angle', down: 90, up: 155, downIsSmall: true, kcalPerRep: 0.36, type: 'WEIGHT_TRAINING',
    
tips: ['Place the camera at floor level, side-on', 'Keep your body in a straight line', 'Chest close to the floor'],
    
measure: (lm) => { const [s, e, w] = bestSide(lm, [L.shoulderL, L.elbowL, L.wristL], [L.shoulderR, L.elbowR, L.wristR]); return { angle: angle(s, e, w), visibility: vis(s, e, w) } },
    
cue: (b) => (b > 100 ? 'Lower your chest more' : null),
  
},
  
{
    
id: 'curl', name: 'Bicep curls', joint: 'Elbow angle', down: 150, up: 50, downIsSmall: false, kcalPerRep: 0.2, type: 'WEIGHT_TRAINING',
    
tips: ['Face the camera or stand side-on', 'Keep your elbow close to your body', 'Lower the weight slowly'],
    
measure: (lm) => { const [s, e, w] = bestSide(lm, [L.shoulderL, L.elbowL, L.wristL], [L.shoulderR, L.elbowR, L.wristR]); return { angle: angle(s, e, w), visibility: vis(s, e, w) } },
    
cue: (b) => (b < 140 ? 'Straighten your arm fully' : null),
  
},
]
/**
 * 
Rep counter state machine: up -> down -> up = 1 rep.
 * 
For curls the "working" position is the small angle, so we flip the logic.
 
*/
export function createCounter(ex: Exercise) {
  
let stage: 'up' | 'down' = 'up'
  
let extreme = ex.downIsSmall ? 180 : 0
  
let reps = 0
  
let recent: number[] = [] // last few angles, averaged to remove camera jitter
  
let lastRepAt = 0
  
const MIN_REP_MS = 600 // a real rep takes longer than this
  
return {
    
update(raw: number): { reps: number; stage: 'up' | 'down'; completed: boolean; bottom: number; angle: number } {
      
recent.push(raw); if (recent.length > 5) recent.shift()
      
const a = recent.reduce((s, x) => s + x, 0) / recent.length
      
let completed = false
      
if (ex.downIsSmall) {
        
if (stage === 'up' && a < ex.down) { stage = 'down'; extreme = a }
        
if (stage === 'down') extreme = Math.min(extreme, a)
        
if (stage === 'down' && a > ex.up) { stage = 'up'; if (Date.now() - lastRepAt > MIN_REP_MS) { reps++; completed = true; lastRepAt = Date.now() } }
      
} else {
        
// curl: arm straight (big angle) = start, bent (small angle) = top of the rep
        
if (stage === 'up' && a > ex.down) { stage = 'down'; extreme = a }
        
if (stage === 'down') extreme = Math.max(extreme, a)
        
if (stage === 'down' && a < ex.up) { stage = 'up'; if (Date.now() - lastRepAt > MIN_REP_MS) { reps++; completed = true; lastRepAt = Date.now() } }
      
}
      
return { reps, stage, completed, bottom: extreme, angle: a }
    
},
    
/** Forget old angles when the body leaves the frame. */
    
clearSmoothing() { recent = [] },
    
reset() { stage = 'up'; reps = 0; extreme = ex.downIsSmall ? 180 : 0; recent = []; lastRepAt = 0 },
  
}
}
