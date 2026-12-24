import { cn } from '@/lib/utils'

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0">
        <rect width="32" height="32" rx="9" fill="#B6F34A" />
        <path d="M7 18h5l2.5-7 4 12 2.5-7H25" fill="none" stroke="#0B1200" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {!compact && <span className="text-[17px] font-bold tracking-tight">FitTrack<span className="accent-text"> AI</span></span>}
    </div>
  )
}
