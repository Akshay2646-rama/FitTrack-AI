import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import {
  
BarChart3, Bell, Camera, ChevronDown, Dumbbell, LayoutDashboard, LogOut, Menu, Moon, Plus, Settings, Sparkles, Sun, User, X,
} from 'lucide-react'
import { Logo } from '../Logo'
import { Button } from '../ui/button'
import { Dialog } from '../ui/dialog'
import { LogWorkoutForm } from '../LogWorkoutForm'
import { useAuth } from '@/lib/auth'
import { useUi } from '@/store/ui'
import { useActivities, useUserRecommendations } from '@/api/hooks'
import { cn, relativeDay } from '@/lib/utils'
import { typeMeta } from '@/lib/activityTypes'
import { sortByDateDesc } from '@/api/analytics'
const NAV = [
  
{ to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  
{ to: '/app/workouts', label: 'My Workouts', icon: Dumbbell },
  
{ to: '/app/log', label: 'Log Workout', icon: Plus },
  
{ to: '/app/live', label: 'Live Camera', icon: Camera, badge: 'New' },
  
{ to: '/app/coach', label: 'AI Coach', icon: Sparkles },
  
{ to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
]
const NAV2 = [
  
{ to: '/app/profile', label: 'Profile', icon: User },
  
{ to: '/app/settings', label: 'Settings', icon: Settings },
]
function NavItem({ item, onClick }: { item: (typeof NAV)[number]; onClick?: () => void }) {
  
return (
    
<NavLink
      
to={item.to} end={item.end} onClick={onClick}
      
className={({ isActive }) => cn(
        
'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition',
        
isActive ? 'bg-lime/10 text-fg' : 'text-muted hover:bg-surface hover:text-fg',
      
)}
    
>
      
{({ isActive }) => (
        
<>
          
{isActive && <motion.span layoutId="navbar" className="absolute left-0 top-1.5 h-[calc(100%-12px)] w-[3px] rounded-r bg-lime" />}
          
<item.icon size={17} className={isActive ? 'text-lime' : ''} />
          
<span>{item.label}</span>
          
{'badge' in item && item.badge && <span className="ml-auto rounded-full bg-lime/15 px-1.5 py-0.5 text-[10px] font-semibold accent-text">{item.badge}</span>}
        
</>
      
)}
    
</NavLink>
  
)
}
function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  
const { logout } = useAuth()
  
return (
    
<div className="flex h-full flex-col">
      
<div className="px-5 py-5"><Logo /></div>
      
<nav className="flex-1 space-y-1 px-3">
        
<p className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-widest text-muted/70">Training</p>
        
{NAV.map((n) => <NavItem key={n.to} item={n} onClick={onNavigate} />)}
        
<p className="px-3 pb-2 pt-5 text-[10px] font-semibold uppercase tracking-widest text-muted/70">Account</p>
        
{NAV2.map((n) => <NavItem key={n.to} item={n} onClick={onNavigate} />)}
      
</nav>
      
<div className="m-3 rounded-xl border border-line bg-surface p-4">
        
<div className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={15} className="text-lime" /> AI coaching</div>
        
<p className="mt-1 text-xs text-muted">Every workout you log gets a personal report from your AI coach.</p>
      
</div>
      
<button onClick={logout} className="mx-3 mb-4 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-surface hover:text-fg">
        
<LogOut size={17} /> Log out
      
</button>
    
</div>
  
)
}
function useClickOutside<T extends HTMLElement>(onOutside: () => void) {
  
const ref = useRef<T>(null)
  
useEffect(() => {
    
const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onOutside() }
    
document.addEventListener('mousedown', h)
    
return () => document.removeEventListener('mousedown', h)
  
}, [onOutside])
  
return ref
}
function Notifications() {
  
const [open, setOpen] = useState(false)
  
const ref = useClickOutside<HTMLDivElement>(() => setOpen(false))
  
const recs = useUserRecommendations()
  
const activities = useActivities()
  
const navigate = useNavigate()
  
// Real notifications: the latest AI reports that are ready
  
const items = sortByDateDesc(activities.data ?? [])
    
.filter((a) => recs.data?.some((r) => r.activityId === a.id))
    
.slice(0, 5)
  
return (
    
<div className="relative" ref={ref}>
      
<Button variant="ghost" size="icon" onClick={() => setOpen((o) => !o)} aria-label="Notifications">
        
<Bell size={18} />
        
{items.length > 0 && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-lime" />}
      
</Button>
      
<AnimatePresence>
        
{open && (
          
<motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            
className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-xl border border-line bg-card shadow-2xl">
            
<div className="border-b border-line px-4 py-3 text-sm font-semibold">AI reports ready</div>
            
{items.length === 0 && <p className="px-4 py-6 text-center text-sm text-muted">No reports yet. Log a workout to get one.</p>}
            
{items.map((a) => {
              
const m = typeMeta(a.type)
              
return (
                
<button key={a.id} onClick={() => { setOpen(false); navigate(`/app/workouts/${a.id}`) }}
                  
className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-surface">
                  
<span className="grid h-8 w-8 place-items-center rounded-lg bg-surface" style={{ color: m.color }}><m.icon size={16} /></span>
                  
<span className="flex-1">
                    
<span className="block text-sm font-medium">{m.label} report is ready</span>
                    
<span className="text-xs text-muted">{relativeDay(a.startTime)}</span>
                  
</span>
                
</button>
              
)
            
})}
          
</motion.div>
        
)}
      
</AnimatePresence>
    
</div>
  
)
}
function UserMenu() {
  
const { name, email, logout } = useAuth()
  
const { theme, setTheme } = useUi()
  
const [open, setOpen] = useState(false)
  
const ref = useClickOutside<HTMLDivElement>(() => setOpen(false))
  
const navigate = useNavigate()
  
const initials = name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()
  
return (
    
<div className="relative" ref={ref}>
      
<button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-lg p-1 pr-2 transition hover:bg-surface">
        
<span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-lime to-lime-600 text-xs font-bold text-lime-ink">{initials}</span>
        
<span className="hidden text-left sm:block">
          
<span className="block text-sm font-semibold leading-tight">{name}</span>
          
<span className="block text-[11px] text-muted">{email}</span>
        
</span>
        
<ChevronDown size={14} className="text-muted" />
      
</button>
      
<AnimatePresence>
        
{open && (
          
<motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            
className="absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-card p-1 shadow-2xl">
            
{[
              
{ label: 'Profile', icon: User, go: '/app/profile' },
              
{ label: 'Settings', icon: Settings, go: '/app/settings' },
            
].map((i) => (
              
<button key={i.label} onClick={() => { setOpen(false); navigate(i.go) }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-surface">
                
<i.icon size={15} className="text-muted" /> {i.label}
              
</button>
            
))}
            
<button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-surface">
              
{theme === 'dark' ? <Sun size={15} className="text-muted" /> : <Moon size={15} className="text-muted" />}
              
{theme === 'dark' ? 'Light mode' : 'Dark mode'}
            
</button>
            
<div className="my-1 h-px bg-line" />
            
<button onClick={logout} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-red-500/10 dark:text-red-400">
              
<LogOut size={15} /> Log out
            
</button>
          
</motion.div>
        
)}
      
</AnimatePresence>
    
</div>
  
)
}
export function AppShell() {
  
const { sidebarOpen, setSidebarOpen, logOpen, setLogOpen } = useUi()
  
const { firstName } = useAuth()
  
const location = useLocation()
  
// Going to another page always closes the log-workout popup
  
useEffect(() => { window.scrollTo(0, 0); setLogOpen(false) }, [location.pathname, setLogOpen])
  
return (
    
<div className="min-h-screen bg-bg">
      
<aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-surface/60 backdrop-blur lg:block">
        
<Sidebar />
      
</aside>
      
<AnimatePresence>
        
{sidebarOpen && (
          
<div className="fixed inset-0 z-50 lg:hidden">
            
<motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSidebarOpen(false)} />
            
<motion.aside className="absolute inset-y-0 left-0 w-72 border-r border-line bg-card" initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}>
              
<button className="absolute right-3 top-5 p-1 text-muted" onClick={() => setSidebarOpen(false)}><X size={18} /></button>
              
<Sidebar onNavigate={() => setSidebarOpen(false)} />
            
</motion.aside>
          
</div>
        
)}
      
</AnimatePresence>
      
<div className="lg:pl-64">
        
<header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-bg/80 px-4 backdrop-blur md:px-8">
          
<Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Menu"><Menu size={18} /></Button>
          
<div className="hidden text-sm text-muted md:block">Welcome back, <span className="font-semibold text-fg">{firstName}</span></div>
          
<div className="ml-auto flex items-center gap-1.5">
            
<Button size="sm" onClick={() => setLogOpen(true)} className="mr-1 hidden sm:inline-flex"><Plus size={15} /> Log workout</Button>
            
<Notifications />
            
<UserMenu />
          
</div>
        
</header>
        
<main className="mx-auto max-w-[1400px] px-4 py-6 md:px-8 md:py-8">
          
<motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            
<Outlet />
          
</motion.div>
        
</main>
      
</div>
      
<button onClick={() => setLogOpen(true)} className="fixed bottom-5 right-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-lime text-lime-ink shadow-lg glow sm:hidden" aria-label="Log workout">
        
<Plus size={24} />
      
</button>
      
<Dialog open={logOpen} onClose={() => setLogOpen(false)} title="Log a workout" subtitle="Saved workouts are analysed by your AI coach.">
        
<LogWorkoutForm onDone={() => setLogOpen(false)} />
      
</Dialog>
    
</div>
  
)
}
