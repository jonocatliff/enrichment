import { Audit } from '@/lib/supabase'

export default function Hero({ audit }: { audit: Audit }) {
  const company = audit.company || (audit.website ? cleanDomain(audit.website) : 'Audit')
  const websiteTitle = audit.enrichment?.website?.title
  const domain = audit.website ? cleanDomain(audit.website) : null
  // Google's favicon service — works for any public domain, no auth needed
  const faviconUrl = domain
    ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
    : null

  return (
    <section className="border-b border-white/5">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 md:py-16">
        <div className="flex items-start gap-5 md:gap-6">
          {faviconUrl && (
            <div className="flex-shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={faviconUrl}
                alt={`${company} logo`}
                className="w-10 h-10 md:w-12 md:h-12 object-contain"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="text-xs uppercase tracking-widest text-indigo-400 font-semibold mb-2">
              Custom audit
            </div>
            <h1 className="font-lemonmilk text-3xl md:text-5xl font-black mb-3 leading-tight">
              {company}
            </h1>
            {websiteTitle && (
              <p className="text-slate-400 text-base md:text-lg max-w-3xl">{websiteTitle}</p>
            )}
            {audit.website && (
              <a
                href={audit.website.startsWith('http') ? audit.website : `https://${audit.website}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm text-indigo-300 hover:text-indigo-200 transition-colors mt-3"
              >
                {cleanDomain(audit.website)}
                <svg width="12" height="12" fill="none" viewBox="0 0 24 24">
                  <path
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14 5l7 7-7 7M21 12H3"
                  />
                </svg>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function cleanDomain(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')
}
