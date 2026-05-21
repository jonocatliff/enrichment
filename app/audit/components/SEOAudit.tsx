import { Audit } from '@/lib/supabase'
import BarChart from './BarChart'

export default function SEOAudit({ audit }: { audit: Audit }) {
  const seo = audit.enrichment?.seo

  return (
    <section className="rounded-2xl bg-slate-900/40 border border-slate-800 p-6 md:p-8">
      <h2 className="text-xl md:text-2xl font-bold mb-2">SEO snapshot</h2>
      <p className="text-slate-400 text-sm mb-6">
        Where they sit in organic search today, and the easy wins.
      </p>

      {!seo ? (
        <p className="text-sm text-slate-500 italic">
          No SEO data available — DataForSEO key may be missing or the domain may not be indexed.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            <Stat
              label="Monthly organic traffic"
              value={seo.organicTraffic !== undefined ? seo.organicTraffic.toLocaleString() : '—'}
              sub="visits/month from Google"
            />
            <Stat
              label="Ranking keywords"
              value={seo.organicKeywords !== undefined ? seo.organicKeywords.toLocaleString() : '—'}
              sub="terms in top 100"
            />
          </div>

          {seo.topPages && seo.topPages.length > 0 && (
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-slate-300 mb-3">Top performing pages</h3>
              <BarChart
                color="emerald"
                data={seo.topPages.slice(0, 5).map((p) => ({
                  label: p.url,
                  value: p.traffic,
                  sublabel: 'visits/mo',
                }))}
              />
            </div>
          )}

          {seo.topKeywords && seo.topKeywords.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-300 mb-3">Top ranking keywords</h3>
              <div className="space-y-2">
                {seo.topKeywords.slice(0, 5).map((k) => (
                  <div
                    key={k.keyword}
                    className="flex items-center justify-between rounded-lg bg-slate-800/30 px-4 py-2 text-sm"
                  >
                    <span className="text-slate-300 truncate flex-1">{k.keyword}</span>
                    <span
                      className={`font-medium tabular-nums ${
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
        </>
      )}
    </section>
  )
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl bg-slate-800/40 border border-slate-700/40 p-4">
      <div className="text-xs uppercase tracking-wider text-slate-500 mb-1">{label}</div>
      <div className="text-2xl font-bold text-white">{value}</div>
      {sub && <div className="text-xs text-slate-400 mt-1">{sub}</div>}
    </div>
  )
}

function Row({ left, right }: { left: string; right: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-slate-800/30 px-4 py-2 text-sm">
      <span className="text-slate-300 truncate flex-1">{left}</span>
      <span className="text-indigo-300 font-medium">{right}</span>
    </div>
  )
}
