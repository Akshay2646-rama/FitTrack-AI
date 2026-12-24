import { motion } from 'framer-motion'
import {
  Activity, ArrowRight, BarChart3, Brain, Camera, CheckCircle2, Clock, Dumbbell, Flame, Lock, MessagesSquare, Server, ShieldCheck, Sparkles, Target, TrendingUp, Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { Logo } from '@/components/Logo'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'

const fade = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-80px' }, transition: { duration: 0.6 } }

function Section({ id, eyebrow, title, text, children }: { id?: string; eyebrow: string; title: string; text?: string; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
      <motion.div {...fade} className="mx-auto mb-14 max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] accent-text">{eyebrow}</p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
        {text && <p className="mt-4 text-muted">{text}</p>}
      </motion.div>
      {children}
    </section>
  )
}

/** Illustrative product preview (static marketing visual). */
function DashboardPreview() {
  const bars = [34, 52, 0, 61, 45, 72, 58]
  return (
    <div className="relative rounded-2xl border border-line bg-card/80 p-3 shadow-[0_40px_120px_-40px_rgba(182,243,74,.35)] backdrop-blur">
      <div className="flex items-center gap-1.5 px-2 pb-3">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-lime/70" />
        <span className="ml-3 text-[11px] text-muted">app.fittrack.ai/overview</span>
      </div>
      <div className="grid gap-3 rounded-xl border border-line bg-bg p-4 md:grid-cols-3">
        {[
          { l: 'Workouts', v: '24', i: <Dumbbell size={14} /> },
          { l: 'Active time', v: '18h 40m', i: <Clock size={14} /> },
          { l: 'Calories', v: '9,860', i: <Flame size={14} /> },
        ].map((s) => (
          <div key={s.l} className="rounded-xl border border-line bg-card p-4">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-muted">{s.l}<span className="text-lime">{s.i}</span></div>
            <div className="num mt-2 text-2xl font-bold">{s.v}</div>
          </div>
        ))}
        <div className="rounded-xl border border-line bg-card p-4 md:col-span-2">
          <div className="text-xs font-semibold">This week</div>
          <div className="mt-4 flex h-28 items-end gap-3">
            {bars.map((b, i) => (
              <motion.div key={i} className="flex-1 rounded-md" style={{ background: i === 5 ? '#B6F34A' : 'rgba(182,243,74,.35)' }}
                initial={{ height: 0 }} animate={{ height: `${b}%` }} transition={{ delay: 0.6 + i * 0.08, duration: 0.6 }} />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-muted">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d}>{d}</span>)}</div>
        </div>
        <div className="rounded-xl border border-lime/30 bg-lime/5 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold"><Sparkles size={13} className="text-lime" /> AI coach</div>
          <p className="mt-2 text-[11px] leading-relaxed text-muted">Strong tempo effort. Add a 10-minute cooldown and keep tomorrow's session easy for recovery.</p>
          <div className="mt-3 space-y-1.5">
            {['Add 4×1 km intervals', 'Hydrate 500 ml'].map((t) => <div key={t} className="flex items-center gap-1.5 text-[11px]"><CheckCircle2 size={12} className="text-lime" />{t}</div>)}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Landing() {
  const { isAuthenticated, login } = useAuth()
  const start = () => login('/app')

  return (
    <div className="min-h-screen overflow-x-hidden bg-bg">
      {/* NAV */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-line/60 bg-bg/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-muted md:flex">
            <a href="#features" className="hover:text-fg">Features</a>
            <a href="#how" className="hover:text-fg">How it works</a>
            <a href="#coach" className="hover:text-fg">AI Coaching</a>
            <a href="#about" className="hover:text-fg">About</a>
          </nav>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Link to="/app"><Button size="sm">Open dashboard <ArrowRight size={14} /></Button></Link>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={start}>Log in</Button>
                <Button size="sm" onClick={start}>Get started</Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative pt-32">
        <div className="pointer-events-none absolute inset-0 grid-bg [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
        <div className="pointer-events-none absolute left-1/2 top-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-lime/10 blur-[120px]" />
        <div className="relative mx-auto max-w-6xl px-5 text-center">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mx-auto inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3 py-1 text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" /> AI coaching powered by Gemini and Groq
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
            className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl lg:text-7xl">
            Train Smarter. Recover Better. <span className="bg-gradient-to-r from-lime to-lime-600 bg-clip-text text-transparent">Get Stronger.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }} className="mx-auto mt-6 max-w-2xl text-base text-muted md:text-lg">
            Your personal AI fitness coach that transforms every workout into actionable insights, smarter training decisions and measurable progress.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }} className="mt-9 flex flex-wrap justify-center gap-3">
            {isAuthenticated
              ? <Link to="/app"><Button size="lg">Open your dashboard <ArrowRight size={16} /></Button></Link>
              : <Button size="lg" onClick={start}>Start your fitness journey <ArrowRight size={16} /></Button>}
            <a href="#coach"><Button size="lg" variant="secondary"><Sparkles size={16} /> Explore AI coaching</Button></a>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8 }} className="mx-auto mt-16 max-w-5xl text-left">
            <DashboardPreview />
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <Section id="features" eyebrow="Features" title="Everything you need to train with purpose" text="Log any workout in seconds, let the AI review it, and watch your progress build week by week.">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { i: Dumbbell, t: 'Workout tracking', d: '10 workout types with duration, calories, distance and heart rate.' },
            { i: Brain, t: 'AI coaching reports', d: 'An analysis, improvements, next-workout ideas and safety tips for every session.' },
            { i: BarChart3, t: 'Performance analytics', d: 'Weekly activity, monthly trends and your training mix, from your real data.' },
            { i: Camera, t: 'Live camera reps', d: 'Count squats and push-ups with your webcam. Video never leaves your browser.' },
            { i: ShieldCheck, t: 'Secure by design', d: 'Keycloak login with OAuth2 + PKCE. Your data is tied to your account.' },
            { i: Zap, t: 'Always available', d: 'Gemini first, Groq as backup, so your coach answers even on busy days.' },
          ].map((f, k) => (
            <motion.div key={f.t} {...fade} transition={{ ...fade.transition, delay: k * 0.05 }} className="card group p-6 transition hover:border-lime/30">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-lime/10 text-lime transition group-hover:bg-lime group-hover:text-lime-ink"><f.i size={19} /></div>
              <h3 className="mt-5 font-semibold">{f.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.d}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* HOW */}
      <Section id="how" eyebrow="How it works" title="From workout to coaching plan in seconds">
        <div className="relative grid gap-6 md:grid-cols-4">
          <div className="absolute left-0 right-0 top-6 hidden h-px bg-gradient-to-r from-transparent via-line to-transparent md:block" />
          {[
            { i: Activity, t: 'Log your workout', d: 'Type, duration, calories and optional metrics.' },
            { i: Server, t: 'Event published', d: 'The activity service sends it to RabbitMQ instantly.' },
            { i: Brain, t: 'AI analyses it', d: 'The AI service asks Gemini (or Groq) for a JSON report.' },
            { i: Target, t: 'Get your plan', d: 'Read improvements, next workouts and safety tips.' },
          ].map((s, k) => (
            <motion.div key={s.t} {...fade} transition={{ ...fade.transition, delay: k * 0.08 }} className="relative text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-line bg-card text-lime"><s.i size={20} /></div>
              <div className="mt-2 text-[11px] font-semibold text-muted">STEP {k + 1}</div>
              <h3 className="mt-2 font-semibold">{s.t}</h3>
              <p className="mt-1.5 text-sm text-muted">{s.d}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* AI COACH SHOWCASE */}
      <Section id="coach" eyebrow="AI Coaching" title="Like a personal trainer who reviews every session">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <motion.div {...fade} className="space-y-5">
            {[
              { i: MessagesSquare, t: 'Workout analysis', d: 'How hard you worked and what your numbers say about the session.' },
              { i: TrendingUp, t: 'Improvements', d: 'Specific changes to make your next session better.' },
              { i: Target, t: 'Next workout', d: 'Concrete session ideas that build on what you just did.' },
              { i: ShieldCheck, t: 'Safety tips', d: 'Warm-ups, recovery and precautions to keep you training.' },
            ].map((s) => (
              <div key={s.t} className="flex gap-4">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-card text-lime"><s.i size={18} /></div>
                <div><h3 className="font-semibold">{s.t}</h3><p className="mt-1 text-sm text-muted">{s.d}</p></div>
              </div>
            ))}
          </motion.div>
          <motion.div {...fade} className="card relative overflow-hidden p-6">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-lime/15 blur-3xl" />
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-lime-ink"><Sparkles size={18} /></span>
              <div><div className="font-semibold">Cycling · 45 min</div><div className="text-xs text-muted">Example report</div></div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">A moderate-to-vigorous session with good cardiovascular intensity. Your effort was consistent; the next step is structured intervals.</p>
            <div className="mt-5 grid gap-3">
              {[
                ['Improvement', 'Add 30-second high-intensity bursts with 90-second recovery.'],
                ['Next workout', 'Mixed-terrain ride for 45 minutes with hills.'],
                ['Safety', 'Check your helmet fit and hydrate before riding.'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-line bg-surface p-3 text-sm"><span className="text-xs font-semibold accent-text">{k}</span><p className="mt-1">{v}</p></div>
              ))}
            </div>
          </motion.div>
        </div>
      </Section>

      {/* WHY */}
      <Section id="about" eyebrow="Why FitTrack AI" title="Built like a real production system">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            { i: Server, t: 'Microservices', d: 'Spring Boot, Eureka, Config Server and API Gateway.' },
            { i: Zap, t: 'Event-driven', d: 'RabbitMQ keeps saving fast while the AI works in the background.' },
            { i: Lock, t: 'OAuth2 + PKCE', d: 'Keycloak login with JWTs. No secrets in the browser.' },
            { i: Brain, t: 'Resilient AI', d: 'Gemini with Groq fallback, timeouts and safe defaults.' },
          ].map((s) => (
            <motion.div key={s.t} {...fade} className="card p-5">
              <s.i size={18} className="text-lime" />
              <h3 className="mt-3 text-sm font-semibold">{s.t}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{s.d}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <motion.div {...fade} className="relative overflow-hidden rounded-3xl border border-lime/25 bg-gradient-to-br from-lime/15 via-card to-card p-10 text-center md:p-16">
          <div className="pointer-events-none absolute inset-0 grid-bg opacity-40 [mask-image:radial-gradient(ellipse,black,transparent_70%)]" />
          <h2 className="relative text-3xl font-bold tracking-tight md:text-5xl">Your next workout deserves a coach.</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-muted">Log in, record a session and get your first AI coaching report in under a minute.</p>
          <div className="relative mt-8">
            {isAuthenticated
              ? <Link to="/app"><Button size="lg">Open dashboard <ArrowRight size={16} /></Button></Link>
              : <Button size="lg" onClick={start}>Start your fitness journey <ArrowRight size={16} /></Button>}
          </div>
        </motion.div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted md:flex-row">
          <Logo />
          <p>Spring Boot microservices · Keycloak · RabbitMQ · Gemini & Groq · React</p>
          <p>© {new Date().getFullYear()} FitTrack AI</p>
        </div>
      </footer>
    </div>
  )
}
