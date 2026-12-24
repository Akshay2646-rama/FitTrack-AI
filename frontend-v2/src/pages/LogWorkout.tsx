import { Link } from 'react-router-dom'
import { Camera, Sparkles } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { PageHeader } from '@/components/ui/misc'
import { LogWorkoutForm } from '@/components/LogWorkoutForm'

export default function LogWorkout() {
  return (
    <div>
      <PageHeader title="Log Workout" subtitle="Record a session. Your AI coach reviews it right after you save." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2"><LogWorkoutForm /></Card>
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2 font-semibold"><Sparkles size={16} className="text-lime" /> What happens next</div>
            <ol className="mt-4 space-y-3 text-sm text-muted">
              {['The activity service saves your workout.', 'It sends an event to RabbitMQ.', 'The AI service asks Gemini (Groq as backup) to review it.', 'Your report appears on the workout page.'].map((s, i) => (
                <li key={s} className="flex gap-3"><span className="num grid h-5 w-5 shrink-0 place-items-center rounded-md bg-surface text-[11px] font-semibold text-fg">{i + 1}</span>{s}</li>
              ))}
            </ol>
          </Card>
          <Link to="/app/live" className="card group block p-5 transition hover:border-lime/30">
            <div className="flex items-center gap-2 font-semibold"><Camera size={16} className="text-lime" /> Prefer hands-free?</div>
            <p className="mt-2 text-sm text-muted">Use Live Camera to count squats or push-ups with your webcam and save them automatically.</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
