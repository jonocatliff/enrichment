'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { Audit } from '@/lib/supabase'
import Hero from './components/Hero'
import EnrichmentStatus from './components/EnrichmentStatus'
import BusinessProfile from './components/BusinessProfile'
import SeoAndPerformance from './components/SeoAndPerformance'
import SocialPresence from './components/SocialPresence'
import MarketingAudit from './components/MarketingAudit'
import Analytics from './components/Analytics'

export default function AuditPage() {
  const [audit, setAudit] = useState<Audit | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const raw = sessionStorage.getItem('audit')
    if (raw) setAudit(JSON.parse(raw) as Audit)
    setLoaded(true)
  }, [])

  if (!loaded) return null

  if (!audit) {
    return (
      <main className="max-w-xl mx-auto px-6 py-20 text-center">
        <p className="text-slate-400 mb-4">No enrichment data — run the form first.</p>
        <Link href="/" className="text-indigo-300 underline">Back to form</Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Hero audit={audit} />

      <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-8 space-y-6">
        <div className="flex items-center justify-end">
          <Link
            href="/"
            className="text-xs text-slate-400 hover:text-white transition-colors"
          >
            ← New enrichment
          </Link>
        </div>

        <EnrichmentStatus audit={audit} />

        <div className="space-y-8">
          <BusinessProfile audit={audit} />
          <SeoAndPerformance audit={audit} />
          <SocialPresence audit={audit} />
          <MarketingAudit audit={audit} />
          <Analytics audit={audit} />
        </div>

        <footer className="border-t border-white/5 pt-6 text-xs text-slate-600 text-center">
          Enrichment generated {new Date(audit.created_at).toLocaleString()}
        </footer>
      </div>
    </main>
  )
}
