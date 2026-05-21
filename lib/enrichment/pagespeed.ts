import type { WebsitePerformance } from '../supabase'

// Google PageSpeed Insights API — free, no key required for low quotas
// Docs: https://developers.google.com/speed/docs/insights/v5/get-started
//
// Returns Lighthouse audit results: performance, SEO, accessibility,
// best practices scores plus Core Web Vitals.

const PSI_BASE = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed'

export async function fetchPagespeed(
  url: string,
  strategy: 'mobile' | 'desktop' = 'mobile',
): Promise<WebsitePerformance | null> {
  // Prefer the dedicated PageSpeed key; fall back to other Google keys.
  const key =
    process.env.PAGE_SPEED_INSIGHTS_API ||
    process.env.PAGESPEED_INSIGHTS_API_KEY ||
    process.env.YOUTUBE_API_KEY ||
    process.env.GOOGLE_PLACES_API_KEY

  const params = new URLSearchParams({
    url: url.startsWith('http') ? url : `https://${url}`,
    strategy,
  })
  // Multiple `category` params
  ;['performance', 'seo', 'accessibility', 'best-practices'].forEach((c) =>
    params.append('category', c),
  )
  if (key) params.set('key', key)

  try {
    const res = await fetch(`${PSI_BASE}?${params.toString()}`)
    if (!res.ok) {
      const text = await res.text()
      throw new Error(`PageSpeed ${res.status}: ${text.slice(0, 300)}`)
    }
    const data = await res.json()
    const lh = data.lighthouseResult
    if (!lh) return null

    const cats = lh.categories || {}
    const audits = lh.audits || {}

    // Extract score 0-100 (multiply by 100 since they come 0-1)
    const score = (k: string): number | undefined =>
      cats[k]?.score !== undefined && cats[k]?.score !== null
        ? Math.round(cats[k].score * 100)
        : undefined

    // Core Web Vitals from audits
    const lcp = audits['largest-contentful-paint']?.numericValue
    const cls = audits['cumulative-layout-shift']?.numericValue
    const inp = audits['interaction-to-next-paint']?.numericValue
    const ttfb = audits['server-response-time']?.numericValue

    // On-page SEO findings
    const hasViewport = audits['viewport']?.score === 1
    const titleLength = audits['document-title']?.details?.items?.[0]?.title?.length
    const descriptionLength = audits['meta-description']?.details?.items?.[0]?.description?.length

    // Pull top failed audits to surface as "issues to fix"
    type Audit = {
      score: number | null
      title: string
      details?: { type?: string; overallSavingsMs?: number }
    }
    const allAudits = Object.values(audits) as Audit[]
    const topIssues = allAudits
      .filter((a) => a.score !== null && a.score < 0.9 && a.title)
      .sort((a, b) => (a.score ?? 1) - (b.score ?? 1))
      .slice(0, 5)
      .map((a) => a.title)

    return {
      strategy,
      performance: score('performance'),
      seo: score('seo'),
      accessibility: score('accessibility'),
      bestPractices: score('best-practices'),
      lcp: lcp ? Math.round(lcp) : undefined,
      cls: cls !== undefined ? Math.round(cls * 1000) / 1000 : undefined,
      inp: inp ? Math.round(inp) : undefined,
      ttfb: ttfb ? Math.round(ttfb) : undefined,
      hasViewport,
      titleLength,
      descriptionLength,
      topIssues,
    }
  } catch (err) {
    console.error('[pagespeed] error:', err)
    return null
  }
}
