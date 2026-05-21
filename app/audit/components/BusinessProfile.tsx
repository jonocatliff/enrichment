import { Audit } from '@/lib/supabase'
import ToolLogo from './ToolLogo'
import SectionShell from './SectionShell'

export default function BusinessProfile({ audit }: { audit: Audit }) {
  const p = audit.enrichment?.profile
  const e = audit.enrichment || {}
  const tech = e.techStack
  const reviews = e.reviews
  const linkedin = e.linkedin

  // Cold-data stat tiles — kept consistent across leads so the layout
  // never collapses when a field is missing.
  const stats: Array<{
    label: string
    value: string
    sub?: string
    iconTool?: string
    iconNode?: React.ReactNode
  }> = [
    {
      label: 'Team size',
      iconTool: 'LinkedIn',
      value: linkedin?.employeeCount
        ? `${linkedin.employeeCount.toLocaleString()}`
        : 'N/A',
      sub: linkedin?.employeeCount
        ? linkedin.industry || 'employees'
        : 'No LinkedIn company page found',
    },
    {
      label: 'Self-reported revenue',
      iconNode: (
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 text-[12px] font-bold">
          $
        </span>
      ),
      value: audit.revenue || 'N/A',
      sub: audit.revenue ? 'monthly (from form)' : 'not provided on form',
    },
    {
      label: 'Google reviews',
      iconTool: 'Google',
      value: reviews?.totalReviews
        ? `${reviews.totalReviews.toLocaleString()}`
        : 'N/A',
      sub: reviews?.rating
        ? `${reviews.rating} ★ ${reviews.recentSentiment || ''}`
        : undefined,
    },
  ]

  const allTech: string[] = [
    ...(tech?.hosting || []),
    ...(tech?.ecommerce || []),
    ...(tech?.cms || []),
    ...(tech?.analytics || []),
    ...(tech?.marketing || []),
    ...(tech?.crm || []),
    ...(tech?.payment || []),
    ...(tech?.other || []),
  ]

  return (
    <SectionShell
      number="01"
      accent="indigo"
      title="Business overview"
      description="Synthesized profile + cold data from public sources — instant context before the call."
    >
      {p?.summary ? (
        <p className="text-base text-slate-200 leading-relaxed mb-6 italic">{p.summary}</p>
      ) : (
        <p className="text-sm text-slate-500 italic mb-6">
          Summary will appear here once enrichment completes.
        </p>
      )}

      {/* Cold data stats (always-on, layout stays consistent) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {stats.map((s) => {
          const isNA = s.value === 'N/A'
          return (
            <div key={s.label} className="rounded-xl bg-slate-800/40 border border-slate-700/40 p-4">
              <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-slate-500 mb-1">
                {s.iconTool && <ToolLogo name={s.iconTool} size={20} />}
                {s.iconNode}
                {s.label}
              </div>
              <div className={`text-2xl font-bold ${isNA ? 'text-slate-500' : 'text-white'}`}>
                {s.value}
              </div>
              {s.sub && <div className="text-xs text-slate-400 mt-1">{s.sub}</div>}
            </div>
          )
        })}
      </div>

      {/* AI-synthesized profile (industry / niche / ICP) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Tile
          label="Industry"
          iconNode={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-400">
              <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
              <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
              <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
              <path d="M10 6h4" />
              <path d="M10 10h4" />
              <path d="M10 14h4" />
              <path d="M10 18h4" />
            </svg>
          }
          value={p?.industry}
        />
        <Tile
          label="Niche"
          iconNode={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-400">
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="6" />
              <circle cx="12" cy="12" r="2" />
            </svg>
          }
          value={p?.niche}
        />
        <Tile
          label="ICP"
          iconNode={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-400">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87" />
              <path d="M16 3.13a4 4 0 010 7.75" />
            </svg>
          }
          value={p?.icp}
        />
      </div>

      {/* Detected tech stack */}
      {allTech.length > 0 ? (
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-500 mb-3">Tech stack detected</div>
          <div className="flex flex-wrap gap-2">
            {allTech.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium"
              >
                <ToolLogo name={t} size={14} />
                {t}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-xs text-slate-500 italic">No tech stack detected from website HTML.</div>
      )}
    </SectionShell>
  )
}

function Tile({
  label,
  value,
  iconTool,
  iconNode,
}: {
  label: string
  value?: string
  iconTool?: string
  iconNode?: React.ReactNode
}) {
  return (
    <div className="rounded-xl bg-slate-800/40 border border-slate-700/40 p-4">
      <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-slate-500 mb-1.5">
        {iconTool && <ToolLogo name={iconTool} size={20} />}
        {iconNode}
        {label}
      </div>
      <div className={`text-sm leading-relaxed ${value ? 'text-white' : 'text-slate-500 italic'}`}>
        {value || 'N/A'}
      </div>
    </div>
  )
}
