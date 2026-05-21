import { Audit } from '@/lib/supabase'

export default function WebsitePerformance({ audit }: { audit: Audit }) {
  const perf = audit.enrichment?.websitePerformance
  const newsletter = audit.enrichment?.newsletter

  // Speed-to-lead readiness derived from form integrations
  const formIntegrations = newsletter?.formIntegrations || []
  const hasAutomation = formIntegrations.some((t) =>
    ['GoHighLevel', 'HubSpot Forms', 'Salesforce', 'Pipedrive', 'Zapier', 'Make', 'n8n'].includes(t),
  )
  const speedToLead = newsletter?.hasContactForm
    ? hasAutomation
      ? 'Automated'
      : newsletter.customBackend
        ? 'Manual / custom backend'
        : 'Unknown'
    : 'No contact form found'

  return (
    <section className="rounded-2xl bg-slate-900/40 border border-slate-800 p-6 md:p-8">
      <h2 className="text-xl md:text-2xl font-bold mb-2">Website performance</h2>
      <p className="text-slate-400 text-sm mb-6">
        Lighthouse scores, Core Web Vitals, and how fast they respond to inbound leads.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <ScoreTile label="Performance" value={perf?.performance} />
        <ScoreTile label="SEO" value={perf?.seo} />
        <ScoreTile label="Accessibility" value={perf?.accessibility} />
        <ScoreTile label="Best practices" value={perf?.bestPractices} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Vital
          label="LCP"
          sub="Largest Contentful Paint"
          value={perf?.lcp ? `${(perf.lcp / 1000).toFixed(1)}s` : 'N/A'}
          good={perf?.lcp ? perf.lcp < 2500 : undefined}
        />
        <Vital
          label="CLS"
          sub="Cumulative Layout Shift"
          value={perf?.cls !== undefined ? perf.cls.toFixed(2) : 'N/A'}
          good={perf?.cls !== undefined ? perf.cls < 0.1 : undefined}
        />
        <Vital
          label="INP"
          sub="Interaction to Next Paint"
          value={perf?.inp ? `${perf.inp}ms` : 'N/A'}
          good={perf?.inp ? perf.inp < 200 : undefined}
        />
        <Vital
          label="Speed-to-lead"
          sub="Form → CRM"
          value={speedToLead}
          good={speedToLead === 'Automated' ? true : speedToLead === 'Manual / custom backend' ? false : undefined}
          textValue
        />
      </div>

      {perf?.topIssues && perf.topIssues.length > 0 && (() => {
        const priorityIssues = filterHighImpact(perf.topIssues)
        if (priorityIssues.length === 0) return null
        return (
          <div>
            <h3 className="text-sm font-semibold text-slate-300 mb-3">Top SEO &amp; perf fixes</h3>
            <ul className="space-y-1.5">
              {priorityIssues.slice(0, 3).map((issue, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                  <span className="text-amber-400 mt-0.5">•</span>
                  <span>{issue}</span>
                </li>
              ))}
            </ul>
          </div>
        )
      })()}

      {!perf && (
        <p className="text-xs text-slate-500 italic mt-2">
          PageSpeed data not available yet — enrichment may still be running.
        </p>
      )}
    </section>
  )
}

// Lighthouse spits out a mix of real SEO/perf issues + accessibility/style
// noise that doesn't matter for a prospect conversation. Keep only items
// matching keywords that genuinely affect rankings or page speed.
const HIGH_IMPACT_KEYWORDS = [
  // Real SEO
  'robots.txt', 'sitemap', 'canonical', 'meta description', 'meta tag',
  'crawlable', 'indexable', 'index', 'noindex', 'structured data', 'schema',
  'mobile-friendly', 'tap targets', 'viewport', 'hreflang',
  // Real performance (affects LCP/INP/TTFB)
  'render-blocking', 'unused javascript', 'unused css', 'unused code',
  'image format', 'image size', 'image elements', 'next-gen format',
  'lazy load', 'preload', 'defer', 'minify', 'compress', 'cache',
  'main-thread', 'javascript execution', 'dom size', 'document request latency',
  'time to interactive', 'first contentful paint',
]
const NOISE_KEYWORDS = [
  'contrast', 'accessible name', 'aria', 'alt', 'alt text',
  'heading', 'sequentially', 'forced reflow', 'focusable',
  'tabindex', 'language attribute', 'document does not have a meta description',
]

function filterHighImpact(issues: string[]): string[] {
  return issues.filter((issue) => {
    const lower = issue.toLowerCase()
    if (NOISE_KEYWORDS.some((kw) => lower.includes(kw))) return false
    return HIGH_IMPACT_KEYWORDS.some((kw) => lower.includes(kw))
  })
}

function scoreColor(value?: number): string {
  if (value === undefined) return 'text-slate-500'
  if (value >= 90) return 'text-emerald-400'
  if (value >= 50) return 'text-amber-400'
  return 'text-rose-400'
}

function ScoreTile({ label, value }: { label: string; value?: number }) {
  return (
    <div className="rounded-xl bg-slate-800/40 border border-slate-700/40 p-4">
      <div className="text-xs uppercase tracking-wider text-slate-500 mb-1">{label}</div>
      <div className={`text-3xl font-bold ${scoreColor(value)}`}>
        {value !== undefined ? value : 'N/A'}
        {value !== undefined && <span className="text-base text-slate-600 font-normal">/100</span>}
      </div>
    </div>
  )
}

function Vital({
  label,
  sub,
  value,
  good,
  textValue,
}: {
  label: string
  sub: string
  value: string
  good?: boolean
  textValue?: boolean
}) {
  const color =
    good === true ? 'text-emerald-400' : good === false ? 'text-rose-400' : 'text-slate-300'
  return (
    <div className="rounded-xl bg-slate-800/30 border border-slate-700/30 p-4">
      <div className="text-xs uppercase tracking-wider text-slate-500 mb-1">{label}</div>
      <div className={`${textValue ? 'text-sm' : 'text-2xl'} font-bold ${color}`}>{value}</div>
      <div className="text-[10px] text-slate-500 mt-1">{sub}</div>
    </div>
  )
}
