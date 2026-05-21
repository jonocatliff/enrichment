import type {
  LinkedInData,
  LinkedInJobsData,
  FacebookAdsData,
  FacebookPageData,
  GoogleAdsData,
  TikTokData,
  InstagramData,
  XData,
} from '../supabase'
import { isAutomationCandidate } from './jobs'

// Apify async pattern with webhook callback for long-running scrapers.
// Docs: https://docs.apify.com/api/v2#/reference/actors/run-collection/run-actor

const APIFY_BASE = 'https://api.apify.com/v2'

// Actor IDs from Apify Store. Apify expects "username~actor-name" format
// in URL paths (the ~ replaces the / when calling the API).
const ACTORS = {
  linkedinCompany: 'harvestapi~linkedin-company',
  linkedinJobs: 'harvestapi~linkedin-job-search',
  facebookAds: 'curious_coder~facebook-ads-library-scraper',
  facebookPage: 'apify~facebook-pages-scraper',
  googleAds: 'solidcode~ads-transparency-scraper',
  tiktok: 'clockworks~tiktok-scraper',
  instagram: 'apify~instagram-scraper',
  x: 'scraper_one~x-profile-posts-scraper',
}

export type ApifyResultKey = 'linkedin' | 'linkedinJobs' | 'fbAds' | 'fbPage' | 'googleAds' | 'tiktok' | 'instagram' | 'x'

type StartActorOptions = {
  actorId: string
  input: Record<string, unknown>
  webhookUrl?: string
  contactId?: string
  resultKey: ApifyResultKey
}

/**
 * Kick off an Apify actor run asynchronously.
 * Returns the run ID immediately. Apify will POST to webhookUrl when done.
 */
export async function startApifyRun({
  actorId,
  input,
  webhookUrl,
  contactId,
  resultKey,
}: StartActorOptions): Promise<{ runId: string } | null> {
  const token = process.env.APIFY_TOKEN
  if (!token) {
    console.warn('[apify] APIFY_TOKEN not set — skipping')
    return null
  }

  try {
    const url = new URL(`${APIFY_BASE}/acts/${actorId}/runs`)
    url.searchParams.set('token', token)

    // Apify can't reach localhost — only register webhooks for publicly
    // reachable URLs. In dev, the run still starts; we just won't get the
    // callback. You can poll for results or check the Apify console.
    const isPubliclyReachable =
      webhookUrl &&
      !webhookUrl.includes('localhost') &&
      !webhookUrl.includes('127.0.0.1') &&
      !webhookUrl.includes('0.0.0.0')

    if (isPubliclyReachable && contactId) {
      const fullUrl = new URL(webhookUrl)
      fullUrl.searchParams.set('contactId', contactId)
      fullUrl.searchParams.set('resultKey', resultKey)
      const webhookConfig = [
        {
          eventTypes: ['ACTOR.RUN.SUCCEEDED', 'ACTOR.RUN.FAILED'],
          requestUrl: fullUrl.toString(),
        },
      ]
      // Apify expects `webhooks` as base64-encoded JSON in the query string.
      // Docs: https://docs.apify.com/api/v2#/reference/actors/run-collection/run-actor
      const b64 = Buffer.from(JSON.stringify(webhookConfig)).toString('base64')
      url.searchParams.set('webhooks', b64)
    } else if (webhookUrl) {
      console.warn(
        `[apify] Skipping webhook (URL not publicly reachable: ${webhookUrl}). Run will start but won't call back.`,
      )
    }

    const res = await fetch(url.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(`Apify start ${res.status}: ${text.slice(0, 300)}`)
    }
    const data = await res.json()
    return { runId: data.data?.id }
  } catch (err) {
    console.error(`[apify] start error (${actorId}):`, err)
    return null
  }
}

/**
 * Fetch the dataset (results) of a completed Apify run.
 * Used by the webhook callback handler.
 */
export async function fetchApifyRunResults(runId: string): Promise<unknown[] | null> {
  const token = process.env.APIFY_TOKEN
  if (!token) return null
  try {
    const url = new URL(`${APIFY_BASE}/actor-runs/${runId}/dataset/items`)
    url.searchParams.set('token', token)
    const res = await fetch(url.toString())
    if (!res.ok) throw new Error(`Apify dataset ${res.status}`)
    return await res.json()
  } catch (err) {
    console.error('[apify] fetch results error:', err)
    return null
  }
}

// ── Convenience start wrappers ───────────────────────────────────

export async function startLinkedInScrape(
  linkedinSlug: string,
  contactId: string,
  webhookUrl: string,
): Promise<{ runId: string } | null> {
  // harvestapi/linkedin-company expects companies (full URLs).
  // Returns one item per company with followerCount, employeeCount, industries.
  const companyUrl = linkedinSlug.startsWith('http')
    ? linkedinSlug
    : `https://www.linkedin.com/company/${linkedinSlug.replace(/^\//, '')}`
  return startApifyRun({
    actorId: ACTORS.linkedinCompany,
    input: {
      companies: [companyUrl],
    },
    webhookUrl,
    contactId,
    resultKey: 'linkedin',
  })
}

export async function startFacebookAdsScrape(
  fbHandleOrQuery: string,
  contactId: string,
  webhookUrl: string,
): Promise<{ runId: string } | null> {
  // curious_coder/facebook-ads-library-scraper auto-resolves FB profile URLs
  // (e.g. https://www.facebook.com/StripeHQ) to that page's ad-library entries.
  // This is far more accurate than keyword search, which matches anyone
  // mentioning the brand. Falls back to keyword search if no FB handle.
  const isHandle = !!fbHandleOrQuery && !fbHandleOrQuery.includes(' ')
  const url = isHandle
    ? `https://www.facebook.com/${fbHandleOrQuery.replace(/^\/+/, '')}`
    : `https://www.facebook.com/ads/library/?active_status=all&ad_type=all&country=ALL&q=${encodeURIComponent(fbHandleOrQuery)}&search_type=keyword_unordered`
  return startApifyRun({
    actorId: ACTORS.facebookAds,
    input: {
      urls: [{ url }],
      count: 10,
    },
    webhookUrl,
    contactId,
    resultKey: 'fbAds',
  })
}

export async function startLinkedInJobsScrape(
  linkedinSlug: string,
  contactId: string,
  webhookUrl: string,
): Promise<{ runId: string } | null> {
  // harvestapi/linkedin-job-search — $0.001 per job. Same input convention
  // as harvestapi/linkedin-company (companies array of full URLs).
  // Returns one item per posting with company metadata embedded.
  const companyUrl = linkedinSlug.startsWith('http')
    ? linkedinSlug
    : `https://www.linkedin.com/company/${linkedinSlug.replace(/^\//, '')}`
  return startApifyRun({
    actorId: ACTORS.linkedinJobs,
    input: {
      companies: [companyUrl],
      maxItems: 50,
    },
    webhookUrl,
    contactId,
    resultKey: 'linkedinJobs',
  })
}

export async function startFacebookPageScrape(
  fbHandle: string,
  contactId: string,
  webhookUrl: string,
): Promise<{ runId: string } | null> {
  // apify/facebook-pages-scraper returns page profile (followers, likes,
  // category, intro, creation_date, ad_status).
  return startApifyRun({
    actorId: ACTORS.facebookPage,
    input: {
      startUrls: [{ url: `https://www.facebook.com/${fbHandle.replace(/^\/+/, '')}/` }],
    },
    webhookUrl,
    contactId,
    resultKey: 'fbPage',
  })
}

export async function startGoogleAdsScrape(
  domain: string,
  contactId: string,
  webhookUrl: string,
): Promise<{ runId: string } | null> {
  // solidcode/ads-transparency-scraper queries Google Ads Transparency Center
  // by domain. Returns clean data with `advertiserName` for identity verification.
  return startApifyRun({
    actorId: ACTORS.googleAds,
    input: {
      searchQuery: domain,
      maxResults: 10,
    },
    webhookUrl,
    contactId,
    resultKey: 'googleAds',
  })
}

export async function startTikTokScrape(
  username: string,
  contactId: string,
  webhookUrl: string,
): Promise<{ runId: string } | null> {
  // clockworks/tiktok-scraper expects profiles array
  const handle = username.replace(/^@/, '')
  return startApifyRun({
    actorId: ACTORS.tiktok,
    input: {
      profiles: [handle],
      resultsPerPage: 10,
      shouldDownloadVideos: false,
      shouldDownloadCovers: false,
    },
    webhookUrl,
    contactId,
    resultKey: 'tiktok',
  })
}

export async function startInstagramScrape(
  username: string,
  contactId: string,
  webhookUrl: string,
): Promise<{ runId: string } | null> {
  // apify/instagram-scraper expects directUrls
  const handle = username.replace(/^@/, '')
  return startApifyRun({
    actorId: ACTORS.instagram,
    input: {
      directUrls: [`https://www.instagram.com/${handle}/`],
      resultsType: 'details',
      resultsLimit: 10,
    },
    webhookUrl,
    contactId,
    resultKey: 'instagram',
  })
}

export async function startXScrape(
  username: string,
  contactId: string,
  webhookUrl: string,
): Promise<{ runId: string } | null> {
  // scraper_one/x-profile-posts-scraper expects profileUrls. Returns posts
  // with profile data embedded under `author` (followersCount, screenName, etc.)
  const handle = username.replace(/^@/, '')
  return startApifyRun({
    actorId: ACTORS.x,
    input: {
      profileUrls: [`https://x.com/${handle}`],
      maxItems: 5,
    },
    webhookUrl,
    contactId,
    resultKey: 'x',
  })
}

// ── Result parsers (called by webhook callback) ──────────────────

export function parseLinkedInResults(items: unknown[]): LinkedInData {
  if (!items?.length) return { recentPosts: [] }
  const first = items[0] as Record<string, unknown>
  // industries can be: string[], {name}[], or undefined depending on actor version
  const industries = first.industries as Array<string | { name?: string; title?: string }> | undefined
  let industry: string | undefined
  if (industries?.length) {
    const i0 = industries[0]
    industry = typeof i0 === 'string' ? i0 : (i0?.name || i0?.title || undefined)
  } else if (typeof first.industry === 'string') {
    industry = first.industry
  }
  return {
    followerCount: first.followerCount as number | undefined,
    employeeCount: first.employeeCount as number | undefined,
    industry,
    companyId: (first.id as string) || (first.universalName as string) || undefined,
    recentPosts: [],
  }
}

export function parseLinkedInJobsResults(items: unknown[]): LinkedInJobsData {
  if (!items?.length) return { totalJobs: 0, postings: [], automationCandidateCount: 0 }
  const postings = items.map((it) => {
    const j = it as Record<string, unknown>
    const title =
      (j.title as string) ||
      (j.position as string) ||
      (j.jobTitle as string) ||
      (j.name as string) ||
      ''
    const location =
      (j.location as string) ||
      (j.locationName as string) ||
      ((j.locations as string[])?.[0]) ||
      undefined
    const department =
      (j.department as string) ||
      (j.function as string) ||
      ((j.functions as string[])?.[0]) ||
      undefined
    const url =
      (j.jobUrl as string) ||
      (j.linkedinUrl as string) ||
      (j.url as string) ||
      undefined
    const postedAt =
      (j.listedAt as string) ||
      (j.postedAt as string) ||
      (j.postedDate as string) ||
      (j.publishedAt as string) ||
      undefined
    const workplaceType =
      (j.workplaceType as string) ||
      (j.workType as string) ||
      undefined
    return {
      title,
      location,
      department,
      url,
      postedAt,
      workplaceType,
      automationCandidate: isAutomationCandidate(title),
    }
  }).filter((p) => p.title)
  return {
    totalJobs: postings.length,
    postings: postings.slice(0, 50),
    automationCandidateCount: postings.filter((p) => p.automationCandidate).length,
  }
}

export function parseFacebookPageResults(items: unknown[]): FacebookPageData {
  if (!items?.length) return {}
  const first = items[0] as Record<string, unknown>
  return {
    followerCount: first.followers as number | undefined,
    likeCount: first.likes as number | undefined,
    title: first.title as string | undefined,
    pageName: first.pageName as string | undefined,
    category: first.category as string | undefined,
    intro: first.intro as string | undefined,
    creationDate: first.creation_date as string | undefined,
    adStatus: first.ad_status as string | undefined,
    profilePictureUrl: first.profilePictureUrl as string | undefined,
  }
}

export function parseFacebookAdsResults(items: unknown[]): FacebookAdsData {
  if (!items?.length) return { isRunning: false, recentAds: [] }
  const recentAds = items.slice(0, 10).map((it) => {
    const ad = it as Record<string, unknown>
    const snapshot = (ad.snapshot as Record<string, unknown>) || {}
    // FB image ads embed the creative in snapshot.images[0].original_image_url
    // or snapshot.videos[0].video_preview_image_url for video ads.
    const images = (snapshot.images as Array<Record<string, unknown>>) || []
    const videos = (snapshot.videos as Array<Record<string, unknown>>) || []
    const imageUrl =
      (images[0]?.resized_image_url as string) ||
      (images[0]?.original_image_url as string) ||
      (videos[0]?.video_preview_image_url as string) ||
      (snapshot.creation_time as string && undefined) ||
      undefined
    return {
      headline:
        (snapshot.title as string) ||
        (ad.ad_creative_link_title as string) ||
        (ad.title as string) ||
        '',
      body:
        (snapshot.body as { text?: string })?.text ||
        (ad.ad_creative_body as string) ||
        (ad.body as string) ||
        '',
      firstSeen:
        (ad.start_date_string as string) ||
        (ad.startDate as string) ||
        '',
      lastShown: (ad.end_date_string as string) || undefined,
      imageUrl,
      adUrl: (ad.url as string) || (ad.ad_library_url as string) || undefined,
    }
  })
  return { isRunning: items.length > 0, recentAds }
}

export function parseGoogleAdsResults(items: unknown[]): GoogleAdsData {
  if (!items?.length) return { isRunning: false, recentAds: [] }
  const first = items[0] as Record<string, unknown>
  const advertiserName = first.advertiserName as string | undefined
  const recentAds = items.slice(0, 10).map((it) => {
    const ad = it as Record<string, unknown>
    return {
      headline: (ad.title as string) || (ad.headline as string) || '',
      body: (ad.description as string) || (ad.body as string) || '',
      firstSeen: (ad.firstShown as string) || (ad.firstSeen as string) || '',
      lastShown: (ad.lastShown as string) || undefined,
      daysShown: (ad.approxDaysShown as number) || undefined,
      format: (ad.adFormat as string) || undefined,
      imageUrl: (ad.imageUrl as string) || undefined,
      adUrl: (ad.adUrl as string) || undefined,
    }
  })
  return { isRunning: items.length > 0, advertiserName, recentAds }
}

export function parseTikTokResults(items: unknown[]): TikTokData {
  if (!items?.length) return { recentVideos: [] }
  const first = items[0] as Record<string, unknown>
  const author = (first.authorMeta as Record<string, unknown>) || (first.author as Record<string, unknown>) || {}
  return {
    username: (author.name as string) || (first.uniqueId as string),
    followerCount: (author.fans as number) || (first.followerCount as number),
    videoCount: (author.video as number),
    totalLikes: (author.heart as number) || (first.heartCount as number),
    recentVideos: items.slice(0, 5).map((v) => {
      const video = v as Record<string, unknown>
      return {
        title: (video.text as string) || (video.desc as string) || '',
        views: (video.playCount as number) || 0,
        likes: (video.diggCount as number) || (video.heartCount as number) || 0,
        postedAt: (video.createTime as string) || (video.createTimeISO as string) || '',
      }
    }),
  }
}

export function parseInstagramResults(items: unknown[]): InstagramData {
  if (!items?.length) return { recentPosts: [] }
  const first = items[0] as Record<string, unknown>
  return {
    username: (first.username as string),
    followerCount: (first.followersCount as number),
    followingCount: (first.followsCount as number),
    postCount: (first.postsCount as number),
    bio: (first.biography as string) || '',
    recentPosts: ((first.latestPosts as unknown[]) || []).slice(0, 5).map((p) => {
      const post = p as Record<string, unknown>
      return {
        caption: (post.caption as string) || '',
        likes: (post.likesCount as number) || 0,
        comments: (post.commentsCount as number) || 0,
        postedAt: (post.timestamp as string) || '',
      }
    }),
  }
}

export function parseXResults(items: unknown[]): XData {
  if (!items?.length) return {}
  const first = items[0] as Record<string, unknown>
  // Detect demo mode — apidojo/twitter-profile-scraper returns [{demo:true}]
  // when the actor's pricing tier hasn't been activated for API runs on
  // this Apify account. Treat as empty so we don't save junk.
  if (first.demo === true && Object.keys(first).length === 1) {
    console.warn('[apify] X actor returned demo data — actor pricing not activated')
    return {}
  }
  // scraper_one/x-profile-posts-scraper returns posts with profile under `author`.
  // Falls back to root-level fields for compatibility with other actors.
  const author = (first.author as Record<string, unknown>) || first
  return {
    username:
      (author.screenName as string) ||
      (author.userName as string) ||
      (author.username as string) ||
      (author.screen_name as string),
    followerCount:
      (author.followersCount as number) ||
      (author.followers as number) ||
      (author.followers_count as number),
    followingCount:
      (author.friendsCount as number) ||
      (author.following as number) ||
      (author.followingCount as number) ||
      (author.following_count as number),
    bio: (author.description as string) || (author.bio as string) || '',
  }
}
