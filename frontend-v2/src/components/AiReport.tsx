import { motion } from 'framer-motion'
import { Brain, RefreshCw, ShieldCheck, Sparkles, Target, TrendingUp } from 'lucide-react'
import type { Recommendation } from '@/api/types'
import { isFallbackReport } from '@/api/services'
import { Button } from './ui/button'
import { Skeleton } from './ui/misc'
import type { ReactNode } from 'react'

const STEPS = ['Workout received', 'Reading your metrics', 'Comparing intensity and effort', 'Writing your coaching plan']

/** Shown while the AI service is still working (real polling, not a fake timer). */
export function AiProcessing({ attempts, maxAttempts }: { attempts: number; maxAttempts: number }) {
  const step = Math.min(STEPS.length - 1, Math.floor(attempts / 2))
  return (
    <div className="card relative overflow-hidden p-6 md:p-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden"><div className="h-px w-1/3 animate-scan bg-gradient-to-r from-transparent via-lime to-transparent" /></div>
      <div className="flex flex-col gap-6 md:flex-row md:items-center">
        <div className="relative grid h-20 w-20 shrink-0 place-items-center">
          <motion.span className="absolute inset-0 rounded-full border border-lime/30" animate={{ scale: [1, 1.25], opacity: [0.8, 0] }} transition={{ duration: 1.6, repeat: Infinity }} />
          <motion.span className="absolute inset-2 rounded-full border border-lime/40" animate={{ scale: [1, 1.2], opacity: [0.9, 0] }} transition={{ duration: 1.6, repeat: Infinity, delay: 0.4 }} />
          <span className="grid h-14 w-14 place-items-center rounded-full bg-lime/10 text-lime"><Brain size={26} /></span>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold">Your AI coach is analysing your workout…</h3>
          <p className="mt-1 text-sm text-muted">This usually takes 5–30 seconds. You can leave this page; the report will be saved.</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-2 text-sm">
                <span className={`grid h-5 w-5 place-items-center rounded-full border text-[10px] ${i < step ? 'border-lime bg-lime text-lime-ink' : i === step ? 'border-lime/60 text-lime' : 'border-line text-muted'}`}>
                  {i < step ? '✓' : i + 1}
                </span>
                <span className={i <= step ? 'text-fg' : 'text-muted'}>{s}</span>
                {i === step && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime" />}
              </li>
            ))}
          </ul>
          <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-surface">
            <motion.div className="h-full rounded-full bg-lime" animate={{ width: `${Math.min(95, 8 + (attempts / maxAttempts) * 100 * 2.5)}%` }} transition={{ duration: 0.6 }} />
          </div>
        </div>
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-24" />)}
      </div>
    </div>
  )
}

export function AiTimeout({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="card flex flex-col items-center p-8 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-400/10 text-amber-400"><RefreshCw size={22} /></div>
      <h3 className="mt-4 font-semibold">The coach is taking longer than usual</h3>
      <p className="mt-1 max-w-md text-sm text-muted">The AI service hasn't saved a report yet. Check that the AI service and RabbitMQ are running, then try again.</p>
      <Button className="mt-5" variant="secondary" onClick={onRetry}><RefreshCw size={15} /> Check again</Button>
    </div>
  )
}

function Section({ icon, title, items, accent, delay }: { icon: ReactNode; title: string; items: string[]; accent: string; delay: number }) {
  if (!items?.length) return null
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className="card p-5">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: `${accent}1a`, color: accent }}>{icon}</span>
        <h4 className="font-semibold">{title}</h4>
        <span className="ml-auto text-xs text-muted">{items.length}</span>
      </div>
      <ol className="space-y-3">
        {items.map((t, i) => (
          <li key={i} className="flex gap-3 text-sm leading-relaxed">
            <span className="num mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-surface text-[11px] font-semibold text-muted">{i + 1}</span>
            <span>{t}</span>
          </li>
        ))}
      </ol>
    </motion.div>
  )
}

/** The 4 parts come straight from Recommendation.java: recommendation, improvements, suggestions, safety. */
export function AiReport({ rec }: { rec: Recommendation }) {
  const fallback = isFallbackReport(rec)
  return (
    <div className="space-y-4">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="card relative overflow-hidden p-6">
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-lime/10 blur-3xl" />
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-lime-ink"><Sparkles size={18} /></span>
          <div>
            <h3 className="font-semibold">Workout analysis</h3>
            <p className="text-xs text-muted">{fallback ? 'Basic tips (the AI models were busy)' : 'Generated by your AI coach'}</p>
          </div>
        </div>
        <p className="relative mt-4 text-[15px] leading-relaxed text-fg/90">{rec.recommendation}</p>
        {fallback && (
          <p className="relative mt-3 rounded-lg border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-xs text-amber-600 dark:text-amber-300">
            Gemini and Groq were both unavailable, so the coach saved general tips. Log another workout later for a full analysis.
          </p>
        )}
      </motion.div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Section icon={<TrendingUp size={16} />} title="Improvements" items={rec.improvements} accent="#B6F34A" delay={0.08} />
        <Section icon={<Target size={16} />} title="Next workout" items={rec.suggestions} accent="#7DD3FC" delay={0.16} />
        <Section icon={<ShieldCheck size={16} />} title="Safety tips" items={rec.safety} accent="#FBBF24" delay={0.24} />
      </div>
    </div>
  )
}

