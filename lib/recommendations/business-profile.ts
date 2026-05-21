import Anthropic from '@anthropic-ai/sdk'
import type { EnrichmentData, BusinessProfile } from '../supabase'

const SYSTEM_PROMPT = `You synthesize public data about a business into a one-glance profile that helps a sales rep walk into a discovery call already understanding who the prospect is and who they sell to.

Respond with ONLY a JSON object, no prose, no markdown fencing:
{
  "industry": "...",     // High-level industry (e.g. "Marketing Services", "SaaS", "E-commerce", "Professional Services", "Healthcare", "Real Estate")
  "niche": "...",        // Specific niche within the industry (e.g. "AI automation for B2B agencies", "Email marketing for ecommerce DTC brands")
  "icp": "...",          // Ideal customer profile — who they sell TO (e.g. "Service businesses doing $25K-$250K/mo", "Mid-market SaaS companies with 50+ employees")
  "summary": "..."       // 2-3 sentence neutral bio of what they do, who they serve, and how they make money. No fluff.
}

Rules:
- Use ONLY the data provided. Don't speculate or invent facts.
- Keep each field tight. industry/niche/icp are short phrases (5-15 words). summary is 2-3 sentences max.
- If you can't determine a field confidently from the data, set it to null.
- Don't use marketing-speak ("synergistic", "best-in-class"). Be plain and specific.`

export async function generateBusinessProfile(
  enrichment: EnrichmentData,
): Promise<BusinessProfile | null> {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) {
    console.warn('[business-profile] ANTHROPIC_API_KEY not set — skipping')
    return null
  }

  const summary = summarizeForPrompt(enrichment)
  if (!summary.trim()) return null

  try {
    const claude = new Anthropic({ apiKey: key })
    const response = await claude.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 800,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: `Data about this business:\n\n${summary}` }],
    })
    const text = response.content
      .filter((b) => b.type === 'text')
      .map((b) => (b as { type: 'text'; text: string }).text)
      .join('')

    const json = extractJson(text)
    if (!json) return null

    return {
      industry: nullable(json.industry),
      niche: nullable(json.niche),
      icp: nullable(json.icp),
      summary: nullable(json.summary),
      generatedAt: new Date().toISOString(),
    }
  } catch (err) {
    console.error('[business-profile] error:', err)
    return null
  }
}

function summarizeForPrompt(e: EnrichmentData): string {
  const parts: string[] = []
  if (e.website?.title) parts.push(`Site title: ${e.website.title}`)
  if (e.website?.description) parts.push(`Site description: ${e.website.description}`)
  if (e.website?.markdown) {
    // First 2000 chars of markdown body — usually contains hero, value prop, services
    parts.push(`Site content (excerpt):\n${e.website.markdown.slice(0, 2500)}`)
  }
  if (e.techStack) {
    const tech = [
      ...(e.techStack.ecommerce || []),
      ...(e.techStack.cms || []),
      ...(e.techStack.crm || []),
      ...(e.techStack.payment || []),
    ]
    if (tech.length) parts.push(`Tech stack signals: ${tech.join(', ')}`)
  }
  if (e.linkedin) {
    if (e.linkedin.industry) parts.push(`LinkedIn industry: ${e.linkedin.industry}`)
    if (e.linkedin.employeeCount) parts.push(`LinkedIn employee count: ${e.linkedin.employeeCount}`)
  }
  if (e.youtube?.channelTitle) {
    parts.push(`YouTube channel: ${e.youtube.channelTitle} (${e.youtube.subscriberCount || 0} subs)`)
  }
  if (e.seo) {
    parts.push(
      `SEO: ${e.seo.organicTraffic || 0} monthly organic visits, ${e.seo.organicKeywords || 0} ranking keywords`,
    )
    if (e.seo.topPages?.length) {
      parts.push(`Top pages: ${e.seo.topPages.slice(0, 3).map((p) => p.url).join(', ')}`)
    }
  }
  if (e.reviews?.totalReviews) {
    parts.push(`Google reviews: ${e.reviews.totalReviews} (${e.reviews.rating || 'no'} ★)`)
  }
  return parts.join('\n')
}

function nullable(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined
  const trimmed = v.trim()
  if (!trimmed || trimmed === 'null') return undefined
  return trimmed
}

function extractJson(text: string): Record<string, unknown> | null {
  try {
    return JSON.parse(text)
  } catch {
    const m = text.match(/\{[\s\S]*\}/)
    if (!m) return null
    try {
      return JSON.parse(m[0])
    } catch {
      return null
    }
  }
}
