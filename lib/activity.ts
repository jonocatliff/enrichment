// Convert "they have a follower count" vanity into "are they actually using
// the channel?" Active/Stale/Inactive labels based on most-recent activity.

import type { Audit } from './supabase'

export type ActivityStatus = 'active' | 'stale' | 'inactive' | 'no-account' | 'unknown'

export type ActivitySignal = {
  status: ActivityStatus
  /** Days since most recent post/upload/etc. Undefined if unknown. */
  daysSinceLast?: number
  /** Human-friendly label e.g. "Last post 3w ago" */
  label: string
}

const DAY = 1000 * 60 * 60 * 24

function classify(timestamp: string | undefined | null, hasAccount: boolean): ActivitySignal {
  if (!hasAccount) return { status: 'no-account', label: 'No account detected' }
  if (!timestamp) return { status: 'unknown', label: 'No recent activity data' }
  const t = new Date(timestamp).getTime()
  if (!t || isNaN(t)) return { status: 'unknown', label: 'No recent activity data' }
  const days = Math.floor((Date.now() - t) / DAY)
  const ago = formatRelative(days)
  if (days <= 30) return { status: 'active', daysSinceLast: days, label: `Last post ${ago}` }
  if (days <= 90) return { status: 'stale', daysSinceLast: days, label: `Last post ${ago}` }
  return { status: 'inactive', daysSinceLast: days, label: `Last post ${ago}` }
}

function formatRelative(days: number): string {
  if (days < 1) return 'today'
  if (days === 1) return '1d ago'
  if (days < 7) return `${days}d ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  if (days < 365) return `${Math.floor(days / 30)}mo ago`
  return `${Math.floor(days / 365)}y ago`
}

function mostRecent(timestamps: Array<string | undefined>): string | undefined {
  const valid = timestamps
    .filter((t): t is string => !!t)
    .map((t) => new Date(t).getTime())
    .filter((t) => !!t && !isNaN(t))
  if (valid.length === 0) return undefined
  return new Date(Math.max(...valid)).toISOString()
}

export type AllPlatformActivity = {
  youtube: ActivitySignal
  linkedin: ActivitySignal
  instagram: ActivitySignal
  tiktok: ActivitySignal
  x: ActivitySignal
  facebook: ActivitySignal
}

export function computeActivity(audit: Audit): AllPlatformActivity {
  const e = audit.enrichment || {}
  const s = e.socialHandles || {}

  // For each platform, "has account" = we have either a handle OR actual
  // platform data (e.g., YouTube can be found via company-name search even
  // without a handle on the site).

  // YouTube
  const ytLast = mostRecent((e.youtube?.recentVideos || []).map((v) => v.publishedAt))
  const ytHas = !!s.youtube || !!e.youtube?.subscriberCount || !!e.youtube?.videoCount
  const youtube = classify(ytLast, ytHas)

  // Instagram
  const igLast = mostRecent((e.instagram?.recentPosts || []).map((p) => p.postedAt))
  const igHas = !!s.instagram || !!e.instagram?.followerCount || (e.instagram?.recentPosts?.length ?? 0) > 0
  const instagram = classify(igLast, igHas)

  // TikTok
  const ttLast = mostRecent((e.tiktok?.recentVideos || []).map((v) => v.postedAt))
  const ttHas = !!s.tiktok || !!e.tiktok?.followerCount || (e.tiktok?.recentVideos?.length ?? 0) > 0
  const tiktok = classify(ttLast, ttHas)

  // LinkedIn — we don't scrape posts; use company data presence as weak signal
  const liHas = !!s.linkedin || !!e.linkedin?.followerCount || !!e.linkedin?.employeeCount
  const linkedin: ActivitySignal = liHas
    ? { status: 'unknown', label: 'Post activity not tracked' }
    : { status: 'no-account', label: 'No account detected' }

  // X — we don't reliably scrape tweet timestamps yet
  const xHas = !!s.x || !!e.x?.followerCount
  const x: ActivitySignal = xHas
    ? { status: 'unknown', label: 'Post activity not tracked' }
    : { status: 'no-account', label: 'No account detected' }

  // Facebook — best signal we have is fbPage.adStatus (currently running ads)
  // or fall back to most recent FB ad's lastShown date.
  const fbAdsLast = mostRecent((e.fbAds?.recentAds || []).map((a) => a.lastShown))
  const fbHas = !!s.facebook || !!e.fbPage?.followerCount || !!e.fbPage?.likeCount
  let facebook: ActivitySignal
  if (e.fbPage?.adStatus?.toLowerCase().includes('running ads')) {
    facebook = { status: 'active', label: 'Currently running ads' }
  } else if (fbAdsLast) {
    facebook = classify(fbAdsLast, fbHas)
  } else {
    facebook = fbHas
      ? { status: 'unknown', label: 'No recent activity data' }
      : { status: 'no-account', label: 'No account detected' }
  }

  return { youtube, linkedin, instagram, tiktok, x, facebook }
}
