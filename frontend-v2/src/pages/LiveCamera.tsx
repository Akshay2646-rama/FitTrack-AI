import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { Camera, CameraOff, CircleStop, Loader2, Lock, Pause, Play, RotateCcw, Save, Timer } from 'lucide-react'
import { EXERCISES, createCounter, type Exercise, type Landmark } from '@/features/camera/exercises'
import { loadPoseEngine, POSE_LINKS } from '@/features/camera/poseEngine'
import { useCreateActivity } from '@/api/hooks'
import { cn, toLocalIso } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label, PageHeader } from '@/components/ui/misc'
import { Dialog } from '@/components/ui/dialog'
type Status = 'idle' | 'loading' | 'running' | 'paused' | 'error'
const fmtClock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
export default function LiveCamera() {
  
const videoRef = useRef<HTMLVideoElement>(null)
  
const canvasRef = useRef<HTMLCanvasElement>(null)
  
const streamRef = useRef<MediaStream | null>(null)
  
const rafRef = useRef<number>(0)
  
const counterRef = useRef(createCounter(EXERCISES[0]))
  
const exRef = useRef<Exercise>(EXERCISES[0])
  
const statusRef = useRef<Status>('idle')
  
const lastTsRef = useRef(0)
  
const [exercise, setExercise] = useState<Exercise>(EXERCISES[0])
  
const [status, setStatus] = useState<Status>('idle')
  
const [error, setError] = useState('')
  
const [reps, setReps] = useState(0)
  
const [stage, setStage] = useState<'up' | 'down'>('up')
  
const [currentAngle, setCurrentAngle] = useState<number | null>(null)
  
const [inFrame, setInFrame] = useState(false)
  
const [cue, setCue] = useState<string | null>(null)
  
const [seconds, setSeconds] = useState(0)
  
const [saveOpen, setSaveOpen] = useState(false)
  
const [calories, setCalories] = useState('')
  
const [flash, setFlash] = useState(0)
  
const navigate = useNavigate()
  
const create = useCreateActivity()
  
const setStat = (s: Status) => { statusRef.current = s; setStatus(s) }
  
// Workout timer (counts only while running)
  
useEffect(() => {
    
if (status !== 'running') return
    
const t = setInterval(() => setSeconds((s) => s + 1), 1000)
    
return () => clearInterval(t)
  
}, [status])
  
const draw = useCallback((lm: Landmark[] | undefined) => {
    
const canvas = canvasRef.current; const video = videoRef.current
    
if (!canvas || !video) return
    
const w = video.videoWidth; const h = video.videoHeight
    
if (canvas.width !== w) { canvas.width = w; canvas.height = h }
    
const ctx = canvas.getContext('2d')!
    
ctx.clearRect(0, 0, w, h)
    
if (!lm) return
    
ctx.lineWidth = Math.max(3, w / 220); ctx.lineCap = 'round'
    
ctx.strokeStyle = 'rgba(182,243,74,0.9)'
    
for (const [a, b] of POSE_LINKS) {
      
const p = lm[a]; const q = lm[b]
      
if ((p.visibility ?? 0) < 0.5 || (q.visibility ?? 0) < 0.5) continue
      
ctx.beginPath(); ctx.moveTo(p.x * w, p.y * h); ctx.lineTo(q.x * w, q.y * h); ctx.stroke()
    
}
    
ctx.fillStyle = '#0B1200'; ctx.strokeStyle = '#B6F34A'; ctx.lineWidth = 2
    
for (const i of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) {
      
const p = lm[i]; if ((p.visibility ?? 0) < 0.5) continue
      
ctx.beginPath(); ctx.arc(p.x * w, p.y * h, Math.max(4, w / 160), 0, Math.PI * 2); ctx.fill(); ctx.stroke()
    
}
  
}, [])
  
const loop = useCallback(async () => {
    
const engine = await loadPoseEngine()
    
const tick = () => {
      
const video = videoRef.current
      
if (!video || statusRef.current === 'idle' || statusRef.current === 'error') return
      
if (statusRef.current === 'running' && video.readyState >= 2) {
        
const now = performance.now()
        
if (now - lastTsRef.current > 30) {
          
lastTsRef.current = now
          
const res = engine.detectForVideo(video, now)
          
const lm = res.landmarks?.[0] as Landmark[] | undefined
          
draw(lm)
          
if (lm) {
            
const m = exRef.current.measure(lm)
            
const visible = m.visibility > 0.6 // every joint must be clearly seen
            
setInFrame(visible)
            
if (!visible) counterRef.current.clearSmoothing()
            
if (visible) {
              
const r = counterRef.current.update(m.angle)
              
setCurrentAngle(Math.round(r.angle))
              
setStage(r.stage)
              
if (r.completed) {
                
setReps(r.reps); setFlash((f) => f + 1)
                
setCue(exRef.current.cue(r.bottom))
              
}
            
}
          
} else { setInFrame(false); counterRef.current.clearSmoothing() }
        
}
      
}
      
rafRef.current = requestAnimationFrame(tick)
    
}
    
rafRef.current = requestAnimationFrame(tick)
  
}, [draw])
  
const stopCamera = useCallback(() => {
    
cancelAnimationFrame(rafRef.current)
    
streamRef.current?.getTracks().forEach((t) => t.stop())
    
streamRef.current = null
    
if (videoRef.current) videoRef.current.srcObject = null
  
}, [])
  
useEffect(() => () => { statusRef.current = 'idle'; stopCamera() }, [stopCamera])
  
async function start() {
    
setError(''); setStat('loading')
    
try {
      
const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false })
      
streamRef.current = stream
      
const v = videoRef.current!
      
v.srcObject = stream
      
await v.play()
      
await loadPoseEngine()
      
setStat('running')
      
loop()
    
} catch (e) {
      
stopCamera()
      
const err = e as DOMException
      
setError(err.name === 'NotAllowedError' ? 'Camera permission was denied. Allow camera access in your browser (the camera icon in the address bar) and try again.'
        
: err.name === 'NotFoundError' ? 'No camera was found on this device.'
          
: `Could not start the camera or the pose model: ${err.message}`)
      
setStat('error')
    
}
  
}
  
function chooseExercise(ex: Exercise) {
    
exRef.current = ex; setExercise(ex)
    
counterRef.current = createCounter(ex)
    
setReps(0); setStage('up'); setCue(null); setSeconds(0)
  
}
  
function reset() { counterRef.current.reset(); setReps(0); setStage('up'); setCue(null); setSeconds(0) }
  
function finish() {
    
setStat('paused')
    
setCalories(String(Math.max(1, Math.round(reps * exercise.kcalPerRep))))
    
setSaveOpen(true)
  
}
  
async function save() {
    
try {
      
const saved = await create.mutateAsync({
        
type: exercise.type,
        
duration: Math.max(1, Math.round(seconds / 60)),
        
caloriesBurned: Math.max(0, Number(calories) || 0),
        
startTime: toLocalIso(new Date(Date.now() - seconds * 1000)),
        
additionalMetrics: { name: `${exercise.name} (camera)`, exercise: exercise.id, reps, durationSeconds: seconds, source: 'camera' },
      
})
      
statusRef.current = 'idle'; stopCamera(); setStatus('idle')
      
toast.success(`${reps} ${exercise.name.toLowerCase()} saved`, { description: 'Your AI coach is analysing the set.' })
      
navigate(`/app/workouts/${saved.id}`)
    
} catch (e) {
      
toast.error('Could not save', { description: (e as Error).message })
    
}
  
}
  
const active = status === 'running' || status === 'paused'
  
const progress = currentAngle === null ? 0 : exercise.downIsSmall
    
? Math.min(1, Math.max(0, (exercise.up - currentAngle) / (exercise.up - exercise.down)))
    
: Math.min(1, Math.max(0, (exercise.down - currentAngle) / (exercise.down - exercise.up)))
  
return (
    
<div>
      
<PageHeader title="Live Camera" subtitle="Your webcam counts reps in real time. Video stays on your device." />
      
<div className="grid gap-6 xl:grid-cols-3">
        
<div className="space-y-4 xl:col-span-2">
          
<div className="flex flex-wrap gap-2">
            
{EXERCISES.map((ex) => (
              
<button key={ex.id} onClick={() => chooseExercise(ex)} disabled={status === 'running'}
                
className={cn('rounded-full border px-4 py-2 text-sm font-medium transition disabled:opacity-60',
                  
exercise.id === ex.id ? 'border-lime/60 bg-lime/10 text-fg' : 'border-line text-muted hover:text-fg')}>
                
{ex.name}
              
</button>
            
))}
          
</div>
          
<Card className="relative aspect-video overflow-hidden bg-black">
            
<video ref={videoRef} playsInline muted className="absolute inset-0 h-full w-full -scale-x-100 object-cover" />
            
<canvas ref={canvasRef} className="absolute inset-0 h-full w-full -scale-x-100 object-cover" />
            
{!active && (
              
<div className="absolute inset-0 grid place-items-center bg-gradient-to-b from-black/40 to-black/80 p-6 text-center">
                
<div className="max-w-md">
                  
<div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-lime/10 text-lime">
                    
{status === 'loading' ? <Loader2 size={28} className="animate-spin" /> : status === 'error' ? <CameraOff size={28} /> : <Camera size={28} />}
                  
</div>
                  
<h3 className="mt-4 text-lg font-semibold text-white">{status === 'loading' ? 'Starting camera and AI pose model…' : status === 'error' ? 'Camera unavailable' : `Ready for ${exercise.name.toLowerCase()}?`}</h3>
                  
<p className="mt-2 text-sm text-white/60">{status === 'error' ? error : 'Your browser will ask for camera permission. Pose detection runs locally with MediaPipe.'}</p>
                  
{status !== 'loading' && <Button className="mt-5" onClick={start}><Camera size={16} /> {status === 'error' ? 'Try again' : 'Start camera'}</Button>}
                  
<p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-white/50"><Lock size={12} /> No video is uploaded or stored.</p>
                
</div>
              
</div>
            
)}
            
{active && (
              
<>
                
<div className="absolute left-4 top-4 flex gap-2">
                  
<span className="flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                    
<span className={cn('h-2 w-2 rounded-full', status === 'running' ? 'animate-pulse bg-red-500' : 'bg-amber-400')} />{status === 'running' ? 'LIVE' : 'PAUSED'}
                  
</span>
                  
<span className="flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur"><Timer size={12} /> {fmtClock(seconds)}</span>
                
</div>
                
{!inFrame && status === 'running' && (
                  
<div className="absolute inset-x-0 top-16 mx-auto w-fit rounded-full bg-amber-400/90 px-4 py-1.5 text-xs font-semibold text-black">Step back so your {exercise.id === 'squat' ? 'hips, knees and ankles' : 'shoulder, elbow and wrist'} are visible</div>
                
)}
                
<div className="absolute bottom-4 right-4 text-right">
                  
<AnimatePresence mode="popLayout">
                    
<motion.div key={flash} initial={{ scale: 1.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="num text-7xl font-extrabold text-lime drop-shadow-[0_4px_20px_rgba(0,0,0,.6)]">{reps}</motion.div>
                  
</AnimatePresence>
                  
<div className="text-xs font-semibold uppercase tracking-widest text-white/80">reps</div>
                
</div>
                
{cue && <div className="absolute bottom-4 left-4 rounded-xl bg-black/60 px-3 py-2 text-sm text-white backdrop-blur">{cue}</div>}
              
</>
            
)}
          
</Card>
          
{active && (
            
<div className="flex flex-wrap gap-2">
              
{status === 'running'
                
? <Button variant="secondary" onClick={() => setStat('paused')}><Pause size={15} /> Pause</Button>
                
: <Button variant="secondary" onClick={() => setStat('running')}><Play size={15} /> Resume</Button>}
              
<Button variant="secondary" onClick={reset}><RotateCcw size={15} /> Reset</Button>
              
<Button className="ml-auto" onClick={finish} disabled={reps === 0}><CircleStop size={15} /> Finish & save</Button>
            
</div>
          
)}
        
</div>
        
<div className="space-y-4">
          
<Card className="p-5">
            
<div className="text-xs font-medium uppercase tracking-wider text-muted">{exercise.name}</div>
            
<div className="mt-4 grid grid-cols-3 gap-3 text-center">
              
<div><div className="num text-3xl font-bold">{reps}</div><div className="text-xs text-muted">Reps</div></div>
              
<div><div className="num text-3xl font-bold">{fmtClock(seconds)}</div><div className="text-xs text-muted">Time</div></div>
              
<div><div className="num text-3xl font-bold">{currentAngle ?? '–'}°</div><div className="text-xs text-muted">{exercise.joint}</div></div>
            
</div>
            
<div className="mt-5">
              
<div className="mb-1.5 flex justify-between text-xs text-muted"><span>Range of motion</span><span className="font-semibold uppercase text-fg">{stage === 'down' ? (exercise.downIsSmall ? 'Down' : 'Lifting') : 'Ready'}</span></div>
              
<div className="h-2 overflow-hidden rounded-full bg-surface"><motion.div className="h-full rounded-full bg-lime" animate={{ width: `${progress * 100}%` }} transition={{ duration: 0.1 }} /></div>
            
</div>
          
</Card>
          
<Card className="p-5">
            
<div className="font-semibold">Setup tips</div>
            
<ul className="mt-3 space-y-2 text-sm text-muted">
              
{exercise.tips.map((t) => <li key={t} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />{t}</li>)}
              
<li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />Good lighting improves accuracy</li>
            
</ul>
          
</Card>
          
<Card className="p-5 text-sm text-muted">
            
<div className="font-semibold text-fg">How it works</div>
            
<p className="mt-2">MediaPipe finds 33 body points in each frame. FitTrack measures the {exercise.joint.toLowerCase()} and counts one rep each time you go {exercise.downIsSmall ? `below ${exercise.down}° and back above ${exercise.up}°` : `from straight to below ${exercise.up}°`}. When you finish, the set is saved as a workout and sent to your AI coach.</p>
          
</Card>
        
</div>
      
</div>
      
<Dialog open={saveOpen} onClose={() => { setSaveOpen(false); setStat('paused') }} title="Save this set" subtitle="It will be added to your workouts and analysed by your AI coach." width={460}>
        
<div className="grid grid-cols-3 gap-3 text-center">
          
<div className="rounded-xl border border-line bg-surface p-3"><div className="num text-2xl font-bold">{reps}</div><div className="text-xs text-muted">{exercise.name}</div></div>
          
<div className="rounded-xl border border-line bg-surface p-3"><div className="num text-2xl font-bold">{fmtClock(seconds)}</div><div className="text-xs text-muted">Time</div></div>
          
<div className="rounded-xl border border-line bg-surface p-3"><div className="num text-2xl font-bold">{Math.max(1, Math.round(seconds / 60))}</div><div className="text-xs text-muted">Minutes saved</div></div>
        
</div>
        
<div className="mt-5">
          
<Label hint="rough estimate, edit if you know better">Calories burned</Label>
          
<div className="relative"><input className="input pr-12" type="number" min={0} value={calories} onChange={(e) => setCalories(e.target.value)} /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">kcal</span></div>
        
</div>
        
<div className="mt-6 flex justify-end gap-2">
          
<Button variant="secondary" onClick={() => { setSaveOpen(false); setStat('running') }}>Keep going</Button>
          
<Button onClick={save} loading={create.isPending}><Save size={15} /> Save workout</Button>
        
</div>
      
</Dialog>
    
</div>
  
)
}
