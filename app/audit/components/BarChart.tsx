// Tiny SVG bar chart — no dependencies, matches the dashboard theme.

type Datum = {
  label: string
  value: number
  sublabel?: string
}

type Props = {
  data: Datum[]
  /** e.g. "K", " visits", " likes" */
  unit?: string
  /** "indigo" (default), "emerald", "rose" */
  color?: 'indigo' | 'emerald' | 'rose' | 'amber'
  /** Truncate labels at this many chars */
  labelMaxChars?: number
}

const COLORS = {
  indigo: { bar: '#818cf8', bg: 'rgba(99, 102, 241, 0.15)' },
  emerald: { bar: '#34d399', bg: 'rgba(52, 211, 153, 0.15)' },
  rose: { bar: '#fb7185', bg: 'rgba(244, 63, 94, 0.15)' },
  amber: { bar: '#fbbf24', bg: 'rgba(251, 191, 36, 0.15)' },
} as const

export default function BarChart({
  data,
  unit = '',
  color = 'indigo',
  labelMaxChars = 40,
}: Props) {
  if (!data || data.length === 0) {
    return <p className="text-xs text-slate-500 italic">No data yet.</p>
  }

  const max = Math.max(...data.map((d) => d.value), 1)
  const c = COLORS[color]

  return (
    <div className="space-y-2">
      {data.map((d, i) => {
        const pct = (d.value / max) * 100
        const truncated =
          d.label.length > labelMaxChars
            ? d.label.slice(0, labelMaxChars - 1) + '…'
            : d.label
        return (
          <div key={i} className="flex items-center gap-3 text-xs">
            <div
              className="flex-shrink-0 truncate text-slate-300"
              style={{ width: '40%' }}
              title={d.label}
            >
              {truncated}
            </div>
            <div
              className="flex-1 h-6 rounded relative overflow-hidden"
              style={{ background: c.bg }}
            >
              <div
                className="absolute inset-y-0 left-0 rounded transition-all duration-500"
                style={{ width: `${pct}%`, background: c.bar }}
              />
              <div className="absolute inset-0 flex items-center justify-end px-2">
                <span className="text-[11px] text-white font-medium tabular-nums">
                  {formatNumber(d.value)}
                  {unit}
                </span>
              </div>
            </div>
            {d.sublabel && (
              <div className="flex-shrink-0 text-[10px] text-slate-500 w-14 text-right tabular-nums">
                {d.sublabel}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}
