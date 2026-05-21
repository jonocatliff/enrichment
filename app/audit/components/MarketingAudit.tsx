import { Audit } from '@/lib/supabase'
import PlatformIcon from './PlatformIcon'
import SectionShell from './SectionShell'
import SectionStatusBadge from './SectionStatusBadge'
import { diagnoseAllSystems } from '@/lib/systems/diagnose'

export default function MarketingAudit({ audit }: { audit: Audit }) {
  const e = audit.enrichment
  const fbAds = e.fbAds
  const googleAds = e.googleAds
  const status = diagnoseAllSystems(e || {}).paid_ads.status

  return (
    <SectionShell
      number="04"
      accent="sky"
      title="Paid media"
      description="What they're running across Meta and Google right now."
      headerRight={<SectionStatusBadge status={status} />}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AdsCard
          icon="FacebookAds"
          name="Facebook / Instagram Ads"
          isRunning={fbAds?.isRunning || (fbAds?.recentAds?.length ?? 0) > 0}
          recentAds={fbAds?.recentAds}
          estimatedSpend={fbAds?.estimatedSpend}
          emptyText="No active ads in the Meta Ads Library."
        />
        <AdsCard
          icon="GoogleAds"
          name="Google Ads"
          isRunning={googleAds?.isRunning || (googleAds?.recentAds?.length ?? 0) > 0}
          subtitle={googleAds?.advertiserName}
          recentAds={googleAds?.recentAds}
          emptyText="No active ads in the Google Ads Transparency Center."
        />
      </div>
    </SectionShell>
  )
}

type AdItem = {
  headline?: string
  body?: string
  firstSeen?: string
  lastShown?: string
  daysShown?: number
  format?: string
  imageUrl?: string
  adUrl?: string
}

function AdsCard({
  icon,
  name,
  subtitle,
  isRunning,
  recentAds,
  estimatedSpend,
  emptyText,
}: {
  icon: 'FacebookAds' | 'GoogleAds'
  name: string
  subtitle?: string
  isRunning?: boolean
  recentAds?: AdItem[]
  estimatedSpend?: string
  emptyText: string
}) {
  const hasAds = recentAds && recentAds.length > 0
  // Scraper caps at 10 — show "10+" instead of misleading exact count
  const adCountLabel = hasAds && recentAds!.length >= 10 ? '10+' : `${recentAds?.length ?? 0}`
  // Pull up to 3 angle/headline samples for a scannable list
  const angles = hasAds
    ? recentAds!
        .map((a) => a.headline || a.body || '')
        .filter((s) => s.length > 0)
        .slice(0, 3)
    : []
  return (
    <div className="rounded-xl bg-slate-800/30 border border-slate-700/30 p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <PlatformIcon platform={icon} size={20} />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-200 truncate">{name}</div>
            {subtitle && <div className="text-xs text-slate-400 truncate">{subtitle}</div>}
          </div>
        </div>
        <span
          className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${
            isRunning
              ? 'bg-emerald-500/10 text-emerald-300'
              : 'bg-slate-700/40 text-slate-400'
          }`}
        >
          {isRunning ? `Active · ${adCountLabel}` : 'Not running'}
        </span>
      </div>
      {estimatedSpend && (
        <div className="mb-3 text-xs text-slate-400">
          Estimated spend: <span className="text-white font-semibold">{estimatedSpend}</span>
        </div>
      )}
      {hasAds ? (
        <div className="grid grid-cols-3 gap-2 mb-2">
          {recentAds!.slice(0, 6).map((ad, i) => (
            <a
              key={i}
              href={ad.adUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="block aspect-square rounded-md overflow-hidden bg-slate-900/60 border border-slate-700/40 hover:border-indigo-500/50 transition-colors group relative"
              title={ad.headline || ad.body || ad.format || 'Ad creative'}
            >
              {ad.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ad.imageUrl} alt="" className="w-full h-full object-cover" />
              ) : ad.headline || ad.body ? (
                <div className="p-2 text-[10px] text-slate-300 line-clamp-5 leading-tight">
                  {ad.headline || ad.body}
                </div>
              ) : (
                <div className="flex items-center justify-center w-full h-full text-[10px] text-slate-500 uppercase">
                  {ad.format || 'Ad'}
                </div>
              )}
            </a>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">{emptyText}</p>
      )}
      {angles.length > 0 && (
        <div className="mt-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1.5">
            Top angles
          </div>
          <ul className="space-y-1">
            {angles.map((a, i) => (
              <li key={i} className="text-xs text-slate-300 truncate" title={a}>
                · {a}
              </li>
            ))}
          </ul>
        </div>
      )}
      {hasAds && recentAds![0]?.lastShown && (
        <div className="text-xs text-slate-500 mt-2">
          Most recent: {new Date(recentAds![0].lastShown!).toLocaleDateString()}
          {recentAds![0].daysShown ? ` · running ~${recentAds![0].daysShown} days` : ''}
        </div>
      )}
    </div>
  )
}
