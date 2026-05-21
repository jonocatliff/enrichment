import { NextRequest, NextResponse } from 'next/server'
import type { EnrichmentData, Audit } from '@/lib/supabase'
import { scrapeWithFirecrawl } from '@/lib/enrichment/firecrawl'
import { analyzeHtml } from '@/lib/enrichment/analyze-html'
import { extractSocialsFromText, extractSocialsFromJsonLd } from '@/lib/enrichment/extract-socials'
import { fetchGoogleReviews } from '@/lib/enrichment/google-places'
import { fetchSeoData } from '@/lib/enrichment/dataforseo'
import { fetchYouTubeChannel } from '@/lib/enrichment/youtube'
import { fetchWhois } from '@/lib/enrichment/whois'
import { fetchEmailInfra } from '@/lib/enrichment/email-infra'
import { fetchPagespeed } from '@/lib/enrichment/pagespeed'
import { detectTechSignatures } from '@/lib/enrichment/tech-signatures'
import { fetchJobsForDomain } from '@/lib/enrichment/jobs'
import {
  startFacebookAdsScrape,
  startGoogleAdsScrape,
  startFacebookPageScrape,
  startLinkedInScrape,
  startLinkedInJobsScrape,
  startTikTokScrape,
  startInstagramScrape,
  startXScrape,
  type ApifyResultKey,
} from '@/lib/enrichment/apify'
import { pollApifyRunsInline } from '@/lib/enrichment/poll-apify'
import { generateBusinessProfile } from '@/lib/recommendations/business-profile'

export const maxDuration = 300

interface EnrichRequest {
  website?: string
  company?: string
  email?: string
  firstName?: string
  lastName?: string
}

export async function POST(req: NextRequest) {
  const body: EnrichRequest = await req.json().catch(() => ({}))
  const website = body.website?.trim()
  if (!website) {
    return NextResponse.json({ error: 'website is required' }, { status: 400 })
  }

  const errors: Record<string, string> = {}
  const enrichment: EnrichmentData = { errors }

  const domain = extractDomain(website)
  const searchQuery = body.company || domain

  // ── Run all NON-handle-dependent scrapers in parallel ─────────────
  const results = await Promise.allSettled([
    scrapeWithFirecrawl(website),
    fetchGoogleReviews(searchQuery),
    fetchSeoData(domain),
    fetchWhois(domain),
    fetchEmailInfra(domain),
    fetchPagespeed(website, 'mobile'),
  ])

  const [firecrawlR, reviewsR, seoR, whoisR, emailInfraR, pagespeedR] = results
  if (firecrawlR.status === 'fulfilled' && firecrawlR.value) enrichment.website = firecrawlR.value
  else if (firecrawlR.status === 'rejected') errors.firecrawl = String(firecrawlR.reason).slice(0, 300)
  if (reviewsR.status === 'fulfilled' && reviewsR.value) enrichment.reviews = reviewsR.value
  else if (reviewsR.status === 'rejected') errors.googlePlaces = String(reviewsR.reason).slice(0, 300)
  if (seoR.status === 'fulfilled' && seoR.value) enrichment.seo = seoR.value
  else if (seoR.status === 'rejected') errors.dataforseo = String(seoR.reason).slice(0, 300)
  if (whoisR.status === 'fulfilled' && whoisR.value) enrichment.whois = whoisR.value
  else if (whoisR.status === 'rejected') errors.whois = String(whoisR.reason).slice(0, 300)
  if (emailInfraR.status === 'fulfilled' && emailInfraR.value) enrichment.emailInfra = emailInfraR.value
  else if (emailInfraR.status === 'rejected') errors.emailInfra = String(emailInfraR.reason).slice(0, 300)
  if (pagespeedR.status === 'fulfilled' && pagespeedR.value) enrichment.websitePerformance = pagespeedR.value
  else if (pagespeedR.status === 'rejected') errors.pagespeed = String(pagespeedR.reason).slice(0, 300)

  // ── HTML analysis (tech, socials, newsletter) ─────────────────────
  if (enrichment.website?.html) {
    try {
      const analysis = await analyzeHtml(enrichment.website.html)
      if (analysis) {
        enrichment.techStack = analysis.techStack
        enrichment.newsletter = analysis.newsletter
        enrichment.socialHandles = analysis.socialHandles
      }
    } catch (err) {
      errors.htmlAnalysis = String(err).slice(0, 300)
    }

    const jsonLdHandles = extractSocialsFromJsonLd(enrichment.website.rawHtml || '')
    const combinedText = [
      enrichment.website.markdown,
      enrichment.website.html,
      enrichment.website.rawHtml,
    ].filter(Boolean).join('\n')
    const regexHandles = extractSocialsFromText(combinedText)
    enrichment.socialHandles = {
      ...(enrichment.socialHandles || {}),
      ...Object.fromEntries(Object.entries(regexHandles).filter(([, v]) => v !== null && v !== undefined)),
      ...Object.fromEntries(Object.entries(jsonLdHandles).filter(([, v]) => v !== null && v !== undefined)),
    }

    try {
      const fullHtml = [enrichment.website.rawHtml, enrichment.website.html].filter(Boolean).join('\n')
      enrichment.techSignatures = detectTechSignatures(fullHtml)
    } catch (err) {
      errors.techSignatures = String(err).slice(0, 300)
    }
  }

  // ── Jobs / ATS ────────────────────────────────────────────────────
  try {
    enrichment.jobs = await fetchJobsForDomain(domain, enrichment.website?.rawHtml)
  } catch (err) {
    errors.jobs = String(err).slice(0, 300)
  }

  // ── YouTube (handle-dependent) ────────────────────────────────────
  try {
    const youtubeHandle = enrichment.socialHandles?.youtube
    const youtube = await fetchYouTubeChannel({
      handle: youtubeHandle,
      query: youtubeHandle ? undefined : searchQuery,
    })
    if (youtube) enrichment.youtube = youtube
  } catch (err) {
    errors.youtube = String(err).slice(0, 300)
  }

  // ── AI business profile ───────────────────────────────────────────
  try {
    const profile = await generateBusinessProfile(enrichment)
    if (profile) enrichment.profile = profile
  } catch (err) {
    errors.businessProfile = String(err).slice(0, 300)
  }

  // ── Apify async — start + poll inline (no DB, no webhooks) ────────
  // Skip entirely if APIFY_TOKEN is missing.
  if (process.env.APIFY_TOKEN) {
    const socials = enrichment.socialHandles || {}
    type Pending = { resultKey: ApifyResultKey; promise: Promise<{ runId: string } | null> }
    const starts: Pending[] = [
      { resultKey: 'fbAds',    promise: startFacebookAdsScrape(socials.facebook || body.company || domain, 'demo', '') },
      { resultKey: 'googleAds', promise: startGoogleAdsScrape(domain, 'demo', '') },
    ]
    if (socials.linkedin) {
      starts.push({ resultKey: 'linkedin', promise: startLinkedInScrape(socials.linkedin, 'demo', '') })
      if (!enrichment.jobs?.ats) {
        starts.push({ resultKey: 'linkedinJobs', promise: startLinkedInJobsScrape(socials.linkedin, 'demo', '') })
      }
    }
    if (socials.facebook) starts.push({ resultKey: 'fbPage', promise: startFacebookPageScrape(socials.facebook, 'demo', '') })
    if (socials.tiktok)    starts.push({ resultKey: 'tiktok', promise: startTikTokScrape(socials.tiktok, 'demo', '') })
    if (socials.instagram) starts.push({ resultKey: 'instagram', promise: startInstagramScrape(socials.instagram, 'demo', '') })
    if (socials.x)         starts.push({ resultKey: 'x', promise: startXScrape(socials.x, 'demo', '') })

    const settled = await Promise.allSettled(starts.map((s) => s.promise))
    const runs: Array<{ runId: string; resultKey: ApifyResultKey }> = []
    settled.forEach((r, i) => {
      if (r.status === 'fulfilled' && r.value?.runId) {
        runs.push({ runId: r.value.runId, resultKey: starts[i].resultKey })
      }
    })
    if (runs.length > 0) {
      // Cap total wait at ~2 minutes — Apify runs can take longer but we have
      // to fit inside the serverless function timeout (300s) and leave headroom.
      await pollApifyRunsInline(enrichment, runs, 120_000, 4_000)
    }
  }

  // ── Build the Audit-shaped response the dashboard expects ─────────
  const now = new Date().toISOString()
  const audit: Audit = {
    id: 'demo',
    contact_id: null,
    email: body.email || null,
    first_name: body.firstName || null,
    last_name: body.lastName || null,
    company: body.company || null,
    website,
    phone: null,
    country: null,
    revenue: null,
    variant: null,
    landing_page: null,
    enrichment,
    recommendations: [],
    notes: '',
    subflow_checks: {},
    roi_inputs: {},
    share_token: null,
    roadmap: [],
    status: 'ready',
    error_message: null,
    created_at: now,
    updated_at: now,
    enriched_at: now,
  }

  return NextResponse.json({ success: true, audit })
}

function extractDomain(url: string): string {
  try {
    const u = new URL(url.startsWith('http') ? url : `https://${url}`)
    return u.hostname.replace(/^www\./, '')
  } catch {
    return url.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]
  }
}
