import { Check, Monitor, Moon, Sun } from 'lucide-react'
import { useUi } from '@/store/ui'
import { useAuth } from '@/lib/auth'
import { config } from '@/lib/config'
import { cn } from '@/lib/utils'
import { Card, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/misc'

export default function Settings() {
  const { theme, setTheme } = useUi()
  const { logout } = useAuth()
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Preferences saved on this device." />

      <Card>
        <CardHeader title="Appearance" subtitle="Choose how FitTrack AI looks." icon={<Monitor size={16} />} />
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          {([
            { v: 'dark', label: 'Dark', icon: Moon, preview: 'bg-[#090B0A]' },
            { v: 'light', label: 'Light', icon: Sun, preview: 'bg-[#F6F7F3]' },
          ] as const).map((o) => (
            <button key={o.v} onClick={() => setTheme(o.v)}
              className={cn('rounded-xl border p-3 text-left transition', theme === o.v ? 'border-lime/60 ring-1 ring-lime/30' : 'border-line hover:border-muted/40')}>
              <div className={cn('h-20 rounded-lg border border-line p-2', o.preview)}>
                <div className="h-2 w-10 rounded bg-[#B6F34A]" />
                <div className="mt-2 h-2 w-20 rounded bg-gray-500/40" />
                <div className="mt-1.5 h-2 w-14 rounded bg-gray-500/30" />
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm font-medium">
                <o.icon size={15} /> {o.label}
                {theme === o.v && <Check size={15} className="ml-auto text-lime" />}
              </div>
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="Connection" subtitle="Where this app sends requests." />
        <div className="space-y-2 p-5 text-sm">
          <div className="flex justify-between gap-4"><span className="text-muted">API Gateway</span><span className="font-mono text-xs">{config.apiUrl}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted">Keycloak realm</span><span className="truncate font-mono text-xs">{config.keycloakUrl}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted">Client</span><span className="font-mono text-xs">{config.clientId}</span></div>
        </div>
      </Card>

      <Card className="p-5">
        <div className="font-semibold">Notifications & fitness preferences</div>
        <p className="mt-1 text-sm text-muted">Not available yet. The backend doesn't store these settings, so they aren't shown as working controls.</p>
      </Card>

      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div><div className="font-semibold">Session</div><p className="text-sm text-muted">Log out of FitTrack AI and Keycloak.</p></div>
        <Button variant="danger" onClick={logout}>Log out</Button>
      </Card>
    </div>
  )
}
