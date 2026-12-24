import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { takeReturnTo, useAuth } from '@/lib/auth'
import { AppShell } from '@/components/layout/AppShell'
import { Logo } from '@/components/Logo'
import { Button } from '@/components/ui/button'
import Landing from '@/pages/Landing'

const Dashboard = lazy(() => import('@/pages/Dashboard'))
const Workouts = lazy(() => import('@/pages/Workouts'))
const WorkoutDetail = lazy(() => import('@/pages/WorkoutDetail'))
const LogWorkout = lazy(() => import('@/pages/LogWorkout'))
const LiveCamera = lazy(() => import('@/pages/LiveCamera'))
const Coach = lazy(() => import('@/pages/Coach'))
const Analytics = lazy(() => import('@/pages/Analytics'))
const Profile = lazy(() => import('@/pages/Profile'))
const Settings = lazy(() => import('@/pages/Settings'))

function FullScreen({ children }: { children: React.ReactNode }) {
  return <div className="grid min-h-screen place-items-center bg-bg p-6 text-center">{children}</div>
}

function Loading({ text = 'Loading…' }: { text?: string }) {
  return (
    <FullScreen>
      <div className="flex flex-col items-center gap-4"><Logo compact /><div className="flex items-center gap-2 text-sm text-muted"><Loader2 size={16} className="animate-spin" />{text}</div></div>
    </FullScreen>
  )
}

/** Only logged-in users can see /app pages. */
function Protected({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loginInProgress, login, error } = useAuth()
  const location = useLocation()
  if (loginInProgress) return <Loading text="Signing you in…" />
  if (!isAuthenticated) {
    return (
      <FullScreen>
        <div className="card w-full max-w-sm p-8">
          <Logo className="justify-center" />
          <h1 className="mt-6 text-xl font-bold">Sign in to continue</h1>
          <p className="mt-2 text-sm text-muted">You'll be sent to the secure Keycloak login page.</p>
          {error && <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>}
          <Button className="mt-6 w-full" onClick={() => login(location.pathname)}>Log in with Keycloak</Button>
        </div>
      </FullScreen>
    )
  }
  return <>{children}</>
}

/** After Keycloak sends the user back to "/", continue to where they wanted to go. */
function PostLoginRedirect() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  useEffect(() => {
    if (!isAuthenticated) return
    const to = takeReturnTo()
    if (to) navigate(to, { replace: true })
  }, [isAuthenticated, navigate])
  return null
}

export default function App() {
  const { loginInProgress } = useAuth()
  if (loginInProgress) return <Loading text="Signing you in…" />
  return (
    <>
      <PostLoginRedirect />
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/app" element={<Protected><AppShell /></Protected>}>
            <Route index element={<Dashboard />} />
            <Route path="workouts" element={<Workouts />} />
            <Route path="workouts/:id" element={<WorkoutDetail />} />
            <Route path="log" element={<LogWorkout />} />
            <Route path="live" element={<LiveCamera />} />
            <Route path="coach" element={<Coach />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="/activities/*" element={<Navigate to="/app/workouts" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  )
}
