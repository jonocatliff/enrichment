import type { SystemStatus } from '@/lib/systems/library'

const STYLE: Record<SystemStatus, { bg: string; dot: string; text: string; label: string }> = {
  have:    { bg: 'bg-emerald-500/10 border-emerald-500/30', dot: 'bg-emerald-400',  text: 'text-emerald-300', label: 'Active' },
  partial: { bg: 'bg-amber-500/10 border-amber-500/30',    dot: 'bg-amber-400',     text: 'text-amber-300',   label: 'Partially active' },
  missing: { bg: 'bg-rose-500/10 border-rose-500/30',      dot: 'bg-rose-400',      text: 'text-rose-300',    label: 'Not active' },
  unknown: { bg: 'bg-slate-700/30 border-slate-700/50',    dot: 'bg-slate-500',     text: 'text-slate-400',   label: 'Ask on call' },
}

/** Compact status badge shown in the right-hand slot of a SectionShell header.
 *  Mirrors the AI Builder tile labels so the whole audit speaks one vocabulary. */
export default function SectionStatusBadge({ status }: { status: SystemStatus }) {
  const s = STYLE[status]
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${s.bg} ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  )
}
