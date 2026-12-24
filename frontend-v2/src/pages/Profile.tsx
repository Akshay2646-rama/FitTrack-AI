import { CalendarDays, Fingerprint, Mail, ShieldCheck, User } from 'lucide-react'
import type { ReactNode } from 'react'
import { useActivities, useProfile } from '@/api/hooks'
import { totals } from '@/api/analytics'
import { useAuth } from '@/lib/auth'
import { fmtDate, fmtDuration, fmtNumber } from '@/lib/utils'
import { Card, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PageHeader, Skeleton } from '@/components/ui/misc'

function Row({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="flex items-center gap-4 border-t border-line px-5 py-3.5 first:border-t-0">
      <span className="text-muted">{icon}</span>
      <span className="w-36 text-sm text-muted">{label}</span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium">{value}</span>
    </div>
  )
}

export default function Profile() {
  const auth = useAuth()
  const profile = useProfile()
  const t = totals(useActivities().data ?? [])
  const p = profile.data
  const name = p ? [p.firstName, p.lastName].filter(Boolean).join(' ') || auth.name : auth.name
  const initials = name.split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" subtitle="Your account details from the User Service and Keycloak." />
      <Card className="relative overflow-hidden p-6">
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-lime/10 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-5">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-lime to-lime-600 text-xl font-bold text-lime-ink">{initials}</span>
          <div className="flex-1">
            <h2 className="text-xl font-bold">{name}</h2>
            <p className="text-sm text-muted">{p?.email ?? auth.email}</p>
          </div>
          <div className="flex gap-6 text-center">
            <div><div className="num text-xl font-bold">{fmtNumber(t.workouts)}</div><div className="text-xs text-muted">Workouts</div></div>
            <div><div className="num text-xl font-bold">{fmtDuration(t.minutes)}</div><div className="text-xs text-muted">Active time</div></div>
            <div><div className="num text-xl font-bold">{fmtNumber(t.calories)}</div><div className="text-xs text-muted">kcal</div></div>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="Account information" />
        <div className="mt-3">
          {profile.isLoading ? <div className="space-y-2 p-5"><Skeleton className="h-6" /><Skeleton className="h-6" /><Skeleton className="h-6" /></div> : (
            <>
              <Row icon={<User size={16} />} label="Name" value={name} />
              <Row icon={<Mail size={16} />} label="Email" value={p?.email ?? auth.email} />
              <Row icon={<CalendarDays size={16} />} label="Member since" value={p?.createdAt ? fmtDate(p.createdAt, { day: 'numeric', month: 'long', year: 'numeric' }) : '—'} />
              <Row icon={<Fingerprint size={16} />} label="Account ID" value={<span className="font-mono text-xs">{p?.id ?? '—'}</span>} />
              <Row icon={<ShieldCheck size={16} />} label="Sign-in" value="Keycloak (OAuth2 + PKCE)" />
            </>
          )}
          {profile.isError && <p className="px-5 pb-4 text-xs text-muted">Profile details are unavailable right now; showing details from your login token.</p>}
        </div>
      </Card>

      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div><div className="font-semibold">Sign out</div><p className="text-sm text-muted">End your session on this device.</p></div>
        <Button variant="danger" onClick={auth.logout}>Log out</Button>
      </Card>
    </div>
  )
}
