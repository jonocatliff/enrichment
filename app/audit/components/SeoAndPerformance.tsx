import { Audit } from '@/lib/supabase'
import BarChart from './BarChart'
import ToolLogo from './ToolLogo'
import SectionShell from './SectionShell'
import SectionStatusBadge from './SectionStatusBadge'
import { diagnoseAllSystems } from '@/lib/systems/diagnose'

const HIGH_IMPACT_KEYWORDS = [
  'robots.txt', 'sitemap', 'canonical', 'meta description', 'meta tag',
  'crawlable', 'indexable', 'index', 'noindex', 'structured data', 'schema',
  'mobile-friendly', 'tap targets', 'viewport', 'hreflang',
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

export default function SeoAndPerformance({ audit }: { audit: Audit }) {
  const seo = audit.enrichment?.seo
  const perf = audit.enrichment?.websitePerformance
  const whois = audit.enrichment?.whois
  const issues = perf?.topIssues ? filterHighImpact(perf.topIssues) : []
  const status = diagnoseAllSystems(audit.enrichment || {}).seo.status

  const hasSeoData = !!seo && (seo.organicTraffic !== undefined || seo.organicKeywords !== undefined)
  const hasPerfData = !!perf

  if (!hasSeoData && !hasPerfData) {
    return (
      <SectionShell number="02" accent="emerald" title="SEO & performance">
        <p className="text-sm text-slate-500 italic">
          No SEO or performance data yet — enrichment may still be running.
        </p>
      </SectionShell>
    )
  }

  return (
    <SectionShell
      number="02"
      accent="emerald"
      title="SEO & performance"
      description="Where they rank in Google + how fast their site loads."
      headerRight={<SectionStatusBadge status={status} />}
    >
      {/* Two-row stat block: SEO traffic above, all 4 Lighthouse scores below */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <Stat
          label="Monthly organic traffic"
          iconTool="Google"
          value={seo?.organicTraffic !== undefined ? seo.organicTraffic.toLocaleString() : '—'}
          sub="visits from Google"
        />
        <Stat
          label="Ranking keywords"
          iconTool="Google"
          value={seo?.organicKeywords !== undefined ? seo.organicKeywords.toLocaleString() : '—'}
          sub="terms in top 100"
        />
        <Stat
          label="Domain age"
          iconTool="WHOIS"
          value={whois?.domainAge !== undefined ? `${(whois.domainAge / 365).toFixed(1)} yrs` : '—'}
          sub={whois?.registrar || 'age = authority signal'}
        />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Score label="Performance" value={perf?.performance} />
        <Score label="SEO" value={perf?.seo} />
        <Score label="Accessibility" value={perf?.accessibility} />
        <Score label="Best practices" value={perf?.bestPractices} />
      </div>

      {/* Top pages + top keywords side by side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {seo?.topPages && seo.topPages.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-slate-300 mb-3">Top performing pages</h3>
            <BarChart
              color="emerald"
              data={seo.topPages.slice(0, 5).map((p) => ({
                label: p.url.replace(/^https?:\/\/[^/]+/, ''),
                value: p.traffic,
                sublabel: 'visits/mo',
              }))}
            />
          </div>
        )}

        {seo?.topKeywords && seo.topKeywords.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-slate-300 mb-3">Top ranking keywords</h3>
            <div className="space-y-1.5">
              {seo.topKeywords.slice(0, 5).map((k) => (
                <div
                  key={k.keyword}
                  className="flex items-center justify-between rounded-lg bg-slate-800/30 px-3 py-2 text-sm"
                >
                  <span className="text-slate-300 truncate flex-1">{k.keyword}</span>
                  <span
                    className={`font-medium tabular-nums ml-2 ${
                      k.position <= 3
                        ? 'text-emerald-300'
                        : k.position <= 10
                          ? 'text-indigo-300'
                          : 'text-amber-300'
                    }`}
                  >
                    #{k.position}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Filtered fixes — only real SEO/perf items */}
      {issues.length > 0 && (
        <div className="rounded-xl bg-slate-800/30 border border-slate-700/30 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2">
            Top SEO &amp; perf fixes
          </h3>
          <ul className="space-y-1.5">
            {issues.slice(0, 3).map((issue, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                <span className="text-amber-400 mt-0.5">•</span>
                <span>{issue}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </SectionShell>
  )
}

function Stat({ label, value, sub, iconTool }: { label: string; value: string; sub?: string; iconTool?: string }) {
  return (
    <div className="rounded-xl bg-slate-800/40 border border-slate-700/40 p-4">
      <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-slate-500 mb-1">
        {iconTool && <ToolLogo name={iconTool} size={20} />}
        {label}
      </div>
      <div className="text-2xl md:text-3xl font-bold text-white">{value}</div>
      {sub && <div className="text-xs text-slate-400 mt-1">{sub}</div>}
    </div>
  )
}

function Score({ label, value }: { label: string; value?: number }) {
  // Lighthouse-style circular gauge. Color thresholds match Google's:
  //  0-49 red, 50-89 amber, 90-100 green.
  const stroke = value === undefined
    ? '#475569' // slate-500 (no data)
    : value >= 90
      ? '#10b981' // emerald-500
      : value >= 50
        ? '#f59e0b' // amber-500
        : '#f43f5e' // rose-500
  const text = value === undefined
    ? 'text-slate-500'
    : value >= 90
      ? 'text-emerald-300'
      : value >= 50
        ? 'text-amber-300'
        : 'text-rose-300'

  const RADIUS = 28
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS
  const pct = Math.min(100, Math.max(0, value ?? 0))
  const dashOffset = CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE

  return (
    <div className="rounded-xl bg-slate-800/40 border border-slate-700/40 p-4 flex flex-col items-center gap-2">
      <div className="relative w-[72px] h-[72px]">
        <svg width="72" height="72" viewBox="0 0 72 72" className="-rotate-90">
          {/* Background track */}
          <circle cx="36" cy="36" r={RADIUS} fill="none" stroke="#1e293b" strokeWidth="6" />
          {/* Score arc */}
          {value !== undefined && (
            <circle
              cx="36"
              cy="36"
              r={RADIUS}
              fill="none"
              stroke={stroke}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 400ms ease' }}
            />
          )}
        </svg>
        <div className={`absolute inset-0 flex items-center justify-center font-bold ${text}`}>
          <span className="text-xl tabular-nums">{value ?? '—'}</span>
        </div>
      </div>
      <div className="text-xs uppercase tracking-wider text-slate-500 text-center">{label}</div>
    </div>
  )
}
