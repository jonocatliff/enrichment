import type { SeoData } from '../supabase'

// DataForSEO docs: https://docs.dataforseo.com/v3/dataforseo_labs/
// Uses HTTP basic auth with login + password.
// Three endpoints called in parallel:
//   1. domain_rank_overview — total traffic + keyword count
//   2. relevant_pages — top performing pages by traffic
//   3. ranked_keywords — top ranking keywords by traffic share

const BASE = 'https://api.dataforseo.com/v3/dataforseo_labs/google'

export async function fetchSeoData(domain: string): Promise<SeoData | null> {
  const login = process.env.DATAFORSEO_LOGIN
  const password = process.env.DATAFORSEO_PASSWORD
  if (!login || !password) {
    console.warn('[dataforseo] DATAFORSEO_LOGIN/PASSWORD not set — skipping SEO data')
    return null
  }

  const auth = Buffer.from(`${login}:${password}`).toString('base64')
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Basic ${auth}`,
  }
  const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '')

  // Fire all four in parallel
  const [overviewRes, pagesRes, keywordsRes, backlinksRes] = await Promise.allSettled([
    fetch(`${BASE}/domain_rank_overview/live`, {
      method: 'POST',
      headers,
      body: JSON.stringify([
        { target: cleanDomain, location_code: 2840, language_code: 'en' },
      ]),
    }).then((r) => (r.ok ? r.json() : Promise.reject(`overview ${r.status}`))),

    fetch(`${BASE}/relevant_pages/live`, {
      method: 'POST',
      headers,
      body: JSON.stringify([
        {
          target: cleanDomain,
          location_code: 2840,
          language_code: 'en',
          limit: 10,
          order_by: ['metrics.organic.etv,desc'],
        },
      ]),
    }).then((r) => (r.ok ? r.json() : Promise.reject(`pages ${r.status}`))),

    fetch(`${BASE}/ranked_keywords/live`, {
      method: 'POST',
      headers,
      body: JSON.stringify([
        {
          target: cleanDomain,
          location_code: 2840,
          language_code: 'en',
          limit: 10,
          order_by: ['ranked_serp_element.serp_item.etv,desc'],
        },
      ]),
    }).then((r) => (r.ok ? r.json() : Promise.reject(`keywords ${r.status}`))),

    // Backlinks summary — gives main_domain_rank (DA-equivalent, 0-1000),
    // total backlinks, and referring domains.
    fetch('https://api.dataforseo.com/v3/backlinks/summary/live', {
      method: 'POST',
      headers,
      body: JSON.stringify([
        { target: cleanDomain, internal_list_limit: 1, backlinks_status_type: 'live' },
      ]),
    }).then((r) => (r.ok ? r.json() : Promise.reject(`backlinks ${r.status}`))),
  ])

  const result: SeoData = {}

  // Overview
  if (overviewRes.status === 'fulfilled') {
    const overview = overviewRes.value.tasks?.[0]?.result?.[0]?.items?.[0]?.metrics?.organic
    if (overview) {
      result.organicTraffic = Math.round(overview.etv || 0)
      result.organicKeywords = overview.count || 0
    }
  } else {
    console.error('[dataforseo] overview failed:', overviewRes.reason)
  }

  // Top pages
  if (pagesRes.status === 'fulfilled') {
    const items = pagesRes.value.tasks?.[0]?.result?.[0]?.items || []
    type PageItem = { page_address?: string; metrics?: { organic?: { etv?: number } } }
    result.topPages = (items as PageItem[])
      .map((it) => ({
        url: it.page_address || '',
        traffic: Math.round(it.metrics?.organic?.etv || 0),
      }))
      .filter((p) => p.url && p.traffic > 0)
      .slice(0, 5)
  } else {
    console.error('[dataforseo] top pages failed:', pagesRes.reason)
  }

  // Top keywords
  if (keywordsRes.status === 'fulfilled') {
    const items = keywordsRes.value.tasks?.[0]?.result?.[0]?.items || []
    type KwItem = {
      keyword_data?: { keyword?: string }
      ranked_serp_element?: { serp_item?: { rank_absolute?: number; etv?: number } }
    }
    result.topKeywords = (items as KwItem[])
      .map((it) => ({
        keyword: it.keyword_data?.keyword || '',
        position: it.ranked_serp_element?.serp_item?.rank_absolute || 0,
      }))
      .filter((k) => k.keyword && k.position > 0)
      .slice(0, 5)
  } else {
    console.error('[dataforseo] keywords failed:', keywordsRes.reason)
  }

  // Backlinks / domain authority
  if (backlinksRes.status === 'fulfilled') {
    const item = backlinksRes.value.tasks?.[0]?.result?.[0]
    if (item) {
      // main_domain_rank is 0-1000 (DataForSEO's DR scale)
      result.domainAuthority = item.main_domain_rank as number | undefined
      result.backlinks = item.backlinks as number | undefined
      result.referringDomains = item.referring_domains as number | undefined
    }
  } else {
    console.error('[dataforseo] backlinks failed:', backlinksRes.reason)
  }

  // Return null if everything failed
  if (
    result.organicTraffic === undefined &&
    !result.topPages?.length &&
    !result.topKeywords?.length
  ) {
    return null
  }
  return result
}
