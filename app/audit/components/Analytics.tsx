import { Audit } from '@/lib/supabase'
import ToolLogo from './ToolLogo'
import SectionShell from './SectionShell'
import SectionStatusBadge from './SectionStatusBadge'
import { diagnoseAllSystems } from '@/lib/systems/diagnose'

const ANALYTICS_GROUPS: Array<{ label: string; iconTool: string; tools: string[] }> = [
  { label: 'Product analytics', iconTool: 'PostHog', tools: ['PostHog', 'Amplitude', 'Heap', 'Mixpanel', 'Segment'] },
  { label: 'Web analytics', iconTool: 'Google Analytics', tools: ['Google Analytics', 'Plausible', 'Fathom', 'Hotjar'] },
  { label: 'SEO', iconTool: 'Google Search Console', tools: ['Google Search Console', 'Bing Webmaster'] },
  { label: 'Ad pixels', iconTool: 'Meta Pixel', tools: ['Meta Pixel', 'TikTok Pixel', 'LinkedIn Insight', 'Pinterest Tag'] },
]

export default function Analytics({ audit }: { audit: Audit }) {
  const sig = audit.enrichment?.techSignatures
  const detected = new Set(sig?.byCategory?.analytics || [])
  const status = diagnoseAllSystems(audit.enrichment || {}).analytics.status

  return (
    <SectionShell
      number="07"
      accent="purple"
      title="Analytics & tracking"
      description="What they measure today. Gaps in pixels = retargeting opportunity. Gaps in analytics = data-driven decisions are harder."
      headerRight={<SectionStatusBadge status={status} />}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ANALYTICS_GROUPS.map((g) => {
          const present = g.tools.filter((t) => detected.has(t))
          return (
            <div key={g.label} className="rounded-xl bg-slate-800/30 border border-slate-700/30 p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                  <ToolLogo name={g.iconTool} size={18} />
                  {g.label}
                </div>
                <span
                  className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                    present.length > 0
                      ? 'bg-emerald-500/10 text-emerald-300'
                      : 'bg-slate-700/40 text-slate-400'
                  }`}
                >
                  {present.length > 0 ? `${present.length} active` : 'None'}
                </span>
              </div>
              {present.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {present.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium"
                    >
                      <ToolLogo name={t} size={14} />
                      {t}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Not detected in homepage scripts.
                </p>
              )}
            </div>
          )
        })}
      </div>
    </SectionShell>
  )
}
