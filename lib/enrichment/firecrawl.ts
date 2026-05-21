import type { WebsiteScrape } from '../supabase'

const FIRECRAWL_BASE = 'https://api.firecrawl.dev/v1'

export async function scrapeWithFirecrawl(url: string): Promise<WebsiteScrape | null> {
  const key = process.env.FIRECRAWL_API_KEY
  if (!key) {
    console.warn('[firecrawl] FIRECRAWL_API_KEY not set — skipping website scrape')
    return null
  }

  try {
    const res = await fetch(`${FIRECRAWL_BASE}/scrape`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        url,
        formats: ['markdown', 'html', 'rawHtml'],
        onlyMainContent: false,
        waitFor: 2000,           // wait 2s for client-side JS (PostHog, GTM, etc.) to load
        timeout: 30000,
      }),
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(`Firecrawl ${res.status}: ${text.slice(0, 200)}`)
    }
    const data = await res.json()
    const d = data.data || data
    return {
      url,
      title: d.metadata?.title,
      description: d.metadata?.description,
      markdown: d.markdown,
      html: d.html,
      rawHtml: d.rawHtml,
      scrapedAt: new Date().toISOString(),
    }
  } catch (err) {
    console.error('[firecrawl] error:', err)
    throw err
  }
}
