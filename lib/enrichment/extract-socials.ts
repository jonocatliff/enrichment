import type { SocialHandles } from '../supabase'

// Deterministic regex-based social handle extraction.
// Runs against both the markdown and full HTML — much more reliable than
// asking Claude to find handles inside trimmed HTML.

const PATTERNS: Array<{
  platform: keyof SocialHandles
  regex: RegExp
  /** Optionally transform the match (e.g., add @ prefix) */
  transform?: (m: string) => string
  /** Filter out obvious false positives */
  ignore?: RegExp
}> = [
  // LinkedIn — separate company vs personal
  {
    platform: 'linkedin',
    regex: /linkedin\.com\/company\/([a-zA-Z0-9_-]+)/i,
    ignore: /^(share|sharing|jobs|feed|in)$/i,
  },
  {
    platform: 'linkedinPersonal',
    regex: /linkedin\.com\/in\/([a-zA-Z0-9_-]+)/i,
  },
  // Twitter / X — both old and new domain
  {
    platform: 'x',
    regex: /(?:twitter\.com|x\.com)\/([a-zA-Z0-9_]+)/i,
    ignore: /^(intent|share|home|search|i|hashtag|status|explore|messages)$/i,
  },
  // Instagram
  {
    platform: 'instagram',
    regex: /instagram\.com\/([a-zA-Z0-9_.]+)/i,
    ignore: /^(p|reel|stories|explore|accounts)$/i,
  },
  // TikTok
  {
    platform: 'tiktok',
    regex: /tiktok\.com\/@([a-zA-Z0-9_.]+)/i,
  },
  // YouTube — must have explicit @, channel/, c/, or user/ prefix to be a profile.
  // Plain youtube.com/watch?v=... is a video link, not a channel — skip those.
  {
    platform: 'youtube',
    regex: /youtube\.com\/(@[a-zA-Z0-9_-]+|channel\/[a-zA-Z0-9_-]+|c\/[a-zA-Z0-9_-]+|user\/[a-zA-Z0-9_-]+)/i,
    transform: (m) => {
      // m is the full captured group like "@handle" or "channel/UCxxx"
      if (m.startsWith('@')) return m
      // Strip prefix for channel/c/user variants and prepend @
      const slug = m.replace(/^(channel|c|user)\//, '')
      return slug.startsWith('UC') ? slug : `@${slug}`
    },
  },
  // Facebook page
  {
    platform: 'facebook',
    regex: /facebook\.com\/([a-zA-Z0-9_.-]+)/i,
    ignore: /^(sharer|share|tr|home|profile|pages|events|groups|watch|marketplace|gaming|business|policies|help|login|signup)$/i,
  },
]

export function extractSocialsFromText(text: string): SocialHandles {
  if (!text) return {}
  const handles: SocialHandles = {}
  for (const p of PATTERNS) {
    if (handles[p.platform]) continue // already found
    const m = text.match(p.regex)
    if (!m || !m[1]) continue
    const slug = m[1]
    if (p.ignore?.test(slug)) continue
    handles[p.platform] = p.transform ? p.transform(slug) : slug
  }
  return handles
}

/**
 * Extract socials from JSON-LD `sameAs` arrays (Schema.org structured data).
 * This is the most reliable source — sites declare their entity's social
 * presence here, even when they don't link socials in the visible footer.
 */
export function extractSocialsFromJsonLd(rawHtml: string): SocialHandles {
  if (!rawHtml) return {}
  const allUrls: string[] = []

  // Match every <script type="application/ld+json">...</script> block.
  // Matching across newlines via the `s` flag (dotAll) so the body can span lines.
  const scriptRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  let match: RegExpExecArray | null
  while ((match = scriptRegex.exec(rawHtml)) !== null) {
    const body = match[1].trim()
    if (!body) continue
    try {
      const parsed = JSON.parse(body)
      collectSameAs(parsed, allUrls)
    } catch {
      // Some pages have multiple JSON objects concatenated or have invalid JSON.
      // Fall back to a regex pull of any URLs that look like sameAs entries.
      const urlMatches = body.match(/https?:\/\/[^"',\s\]]+/g)
      if (urlMatches) allUrls.push(...urlMatches)
    }
  }

  // Run our normal social URL regex against the collected URLs joined
  return extractSocialsFromText(allUrls.join('\n'))
}

// Recursively walk a JSON-LD graph and collect every `sameAs` URL we find
function collectSameAs(node: unknown, out: string[]): void {
  if (!node) return
  if (Array.isArray(node)) {
    for (const child of node) collectSameAs(child, out)
    return
  }
  if (typeof node !== 'object') return
  const obj = node as Record<string, unknown>
  if ('sameAs' in obj) {
    const v = obj.sameAs
    if (typeof v === 'string') out.push(v)
    else if (Array.isArray(v)) {
      for (const u of v) if (typeof u === 'string') out.push(u)
    }
  }
  // Recurse into all object values (handles @graph, nested entities, etc.)
  for (const v of Object.values(obj)) {
    if (v && typeof v === 'object') collectSameAs(v, out)
  }
}
