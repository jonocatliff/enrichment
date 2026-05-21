// NOTE: Types-only port. This project is stateless — no Supabase client.
// The shapes below mirror the original DB schema so the dashboard components
// can be reused unchanged.

export type AuditStatus = 'pending' | 'enriching' | 'ready' | 'error'

export type SubflowCheck = 'yes' | 'no' | 'skip'

export type RoadmapColumn = {
  month: number             // 1-6
  items: string[]           // sub-flow keys in display order
}

export type RoiInputs = {
  // ── Global ─────────────────────────────────────────────
  leadsPerMonth?: number
  avgDealSizeUsd?: number
  hourlyCostUsd?: number               // What an hour of their team's time is worth
  closeRatePct?: number                 // Current sales close rate %
  /** Candidates entering the recruitment pipeline per month — directly drives
   *  per-candidate labor for recruitment-automation. Asked on the call. */
  candidatesPerMonth?: number
  /** Interviews conducted per month — drives per-interview labor for the
   *  async-interview workflow. Asked on the call. */
  interviewsPerMonth?: number
  // ── Revenue volume inputs (asked on call when relevant) ─────────
  /** Outbound cold emails sent per month (cold-email-engine revenue math) */
  coldEmailsPerMonth?: number
  /** Inactive email subscribers — drives re-engagement campaign revenue */
  inactiveListSize?: number
  /** Active newsletter subscribers — drives newsletter engine revenue */
  activeSubscribers?: number
  /** Leads from 3rd-party sources (Bark, Thumbtack, marketplaces) per month.
   *  Scoped so the 3rd-party-leads close-rate-lift math doesn't double-count
   *  the prospect's inbound web leads. */
  thirdPartyLeadsPerMonth?: number
  // ── Per-system context (auto-filled from enrichment when possible) ──
  // Different sources convert at different rates, so each system tracks its own.
  organicVisitorsPerMonth?: number      // SEO traffic — auto-filled from DataForSEO
  organicConversionPct?: number         // SEO landing page → lead conversion (default 2%)
  monthlyAdSpendUsd?: number            // Ad spend
  paidLandingConversionPct?: number     // Paid landing page → lead conversion (default 5%)
  socialFollowers?: number              // Social audience size
  socialConversionPct?: number          // Social-driven visitor → lead conversion
}

export type Audit = {
  id: string
  contact_id: string | null
  email: string | null
  first_name: string | null
  last_name: string | null
  company: string | null
  website: string | null
  phone: string | null
  country: string | null
  revenue: string | null
  variant: string | null
  landing_page: string | null
  enrichment: EnrichmentData
  recommendations: Recommendation[]
  notes: string
  /** Alex's Yes/No/Skip answers per sub-flow key */
  subflow_checks: Record<string, SubflowCheck>
  /** Inputs for the live ROI calculator */
  roi_inputs: RoiInputs
  /** Public share token for /share/[token] URL — null until shared */
  share_token: string | null
  /** Kanban roadmap: array of { month, items: [subflowKey, ...] } */
  roadmap: RoadmapColumn[]
  /** User-edited canvas tile positions */
  canvas_layout?: {
    systems?: Record<string, { x: number; y: number }>
    customBoxes?: Array<{ id: string; title: string; status: string; x: number; y: number }>
    customArrows?: Array<{ from: string; to: string }>
    hiddenArrows?: string[]
    hiddenSystems?: string[]
    /** Tiles still visible but greyed out — excluded from ROI and optimization score */
    deactivatedSystems?: string[]
  }
  status: AuditStatus
  error_message: string | null
  created_at: string
  updated_at: string
  enriched_at: string | null
}

export type ApifyRun = {
  runId: string
  resultKey: 'linkedin' | 'linkedinJobs' | 'fbAds' | 'fbPage' | 'googleAds' | 'tiktok' | 'instagram' | 'x'
  startedAt: string
}

export type EnrichmentData = {
  profile?: BusinessProfile
  website?: WebsiteScrape
  /** Apify run IDs we've kicked off — used by /api/audit/[id]/refresh-apify */
  apifyRuns?: ApifyRun[]
  techStack?: TechStack
  techSignatures?: TechSignaturesData
  jobs?: JobsData
  linkedinJobs?: LinkedInJobsData
  socialHandles?: SocialHandles
  newsletter?: NewsletterSignals
  emailInfra?: EmailInfraData
  websitePerformance?: WebsitePerformance
  reviews?: GoogleReviews
  seo?: SeoData
  youtube?: YouTubeData
  whois?: WhoisData
  fbAds?: FacebookAdsData
  fbPage?: FacebookPageData
  googleAds?: GoogleAdsData
  linkedin?: LinkedInData
  tiktok?: TikTokData
  instagram?: InstagramData
  x?: XData
  hiring?: HiringData
  errors?: Record<string, string>
}

export type BusinessProfile = {
  industry?: string             // e.g. "Marketing Services"
  niche?: string                // e.g. "AI automation for B2B agencies"
  icp?: string                  // Ideal customer profile — who they sell TO
  summary?: string              // 2-3 sentence bio
  generatedAt?: string
}

export type WebsitePerformance = {
  /** Strategy: 'mobile' or 'desktop' */
  strategy?: 'mobile' | 'desktop'
  /** Overall Lighthouse scores 0-100 */
  performance?: number
  seo?: number
  accessibility?: number
  bestPractices?: number
  /** Core Web Vitals */
  lcp?: number          // Largest Contentful Paint in ms
  cls?: number          // Cumulative Layout Shift (0-1)
  inp?: number          // Interaction to Next Paint in ms
  ttfb?: number         // Time to First Byte in ms
  /** Page-level SEO findings */
  hasH1?: boolean
  titleLength?: number
  descriptionLength?: number
  hasViewport?: boolean
  /** Top issues to fix (Lighthouse audit titles) */
  topIssues?: string[]
}

export type EmailInfraData = {
  emailProvider?: string | null            // Google Workspace / Microsoft 365 / etc.
  detectedTools?: string[]                 // All tools found in SPF/MX
  coldEmailTools?: string[]                // Subset: outbound cold email tools (Smartlead, Instantly, etc.)
  marketingEmailTools?: string[]           // Subset: transactional/newsletter (Klaviyo, Mailchimp, etc.)
  isRunningColdEmail?: boolean             // True if any cold email tool detected
  hasSpf?: boolean
  hasDmarc?: boolean
  checkedAt?: string
}

export type NewsletterSignals = {
  hasSignupForm?: boolean
  platform?: string | null                 // Beehiiv, Substack, ConvertKit, Mailchimp, etc.
  leadMagnet?: string | null               // Description of free download/lead magnet, if found
  /** Whether they have a contact / lead-capture form (separate from newsletter signup) */
  hasContactForm?: boolean
  /** Tools the contact form connects to: GoHighLevel, HubSpot, Salesforce, Zapier, etc. */
  formIntegrations?: string[]
  /** True if forms POST to their own domain (no CRM detected) */
  customBackend?: boolean
}

export type SocialHandles = {
  tiktok?: string | null
  instagram?: string | null
  x?: string | null
  /** Personal LinkedIn slug (e.g. "jonocatliff" for /in/jonocatliff) */
  linkedinPersonal?: string | null
  /** Company LinkedIn slug (e.g. "automatable-co" for /company/automatable-co) */
  linkedin?: string | null
  youtube?: string | null
  facebook?: string | null
}

export type GoogleAdsData = {
  isRunning?: boolean
  advertiserName?: string
  recentAds?: Array<{
    headline: string
    body: string
    firstSeen: string
    lastShown?: string
    daysShown?: number
    format?: string
    imageUrl?: string
    adUrl?: string
  }>
}

export type TikTokData = {
  username?: string
  followerCount?: number
  videoCount?: number
  totalLikes?: number
  recentVideos?: Array<{ title: string; views: number; likes: number; postedAt: string }>
}

export type InstagramData = {
  username?: string
  followerCount?: number
  followingCount?: number
  postCount?: number
  bio?: string
  recentPosts?: Array<{ caption: string; likes: number; comments: number; postedAt: string }>
}

export type XData = {
  username?: string
  followerCount?: number
  followingCount?: number
  bio?: string
}

export type WebsiteScrape = {
  url: string
  title?: string
  description?: string
  markdown?: string
  /** Sanitized HTML (no scripts) */
  html?: string
  /** Raw HTML including <script> tags (used for JSON-LD social extraction) */
  rawHtml?: string
  scrapedAt: string
}

export type TechStack = {
  hosting?: string[]
  ecommerce?: string[]
  analytics?: string[]
  marketing?: string[]
  crm?: string[]
  cms?: string[]
  payment?: string[]
  other?: string[]
  detectedAt: string
}

export type GoogleReviews = {
  placeId?: string
  rating?: number
  totalReviews?: number
  recentSentiment?: string
  topThemes?: string[]
}

export type SeoData = {
  organicTraffic?: number
  organicKeywords?: number
  /** DataForSEO main_domain_rank (0-1000, similar to Ahrefs DR / Moz DA scale) */
  domainAuthority?: number
  /** Total backlinks (any type) pointing at the domain */
  backlinks?: number
  /** Number of referring domains */
  referringDomains?: number
  topPages?: Array<{ url: string; traffic: number }>
  topKeywords?: Array<{ keyword: string; position: number }>
}

export type YouTubeData = {
  channelId?: string
  channelTitle?: string
  subscriberCount?: number
  videoCount?: number
  viewCount?: number
  recentVideos?: Array<{ title: string; publishedAt: string; views: number }>
}

export type WhoisData = {
  domainAge?: number      // days since registration
  registeredAt?: string
  expiresAt?: string
  registrar?: string
}

export type TechSignaturesData = {
  tools: Array<{
    name: string
    category: 'crm' | 'marketing' | 'analytics' | 'liveChat' | 'scheduling' | 'forms' | 'cms' | 'ecommerce' | 'payment' | 'support' | 'ats' | 'automation'
    automationRelevant: boolean
  }>
  byCategory: Record<string, string[]>
  detectedAt: string
}

export type LinkedInJobsData = {
  totalJobs?: number
  postings?: Array<{
    title: string
    department?: string
    location?: string
    workplaceType?: string
    url?: string
    postedAt?: string
    automationCandidate: boolean
  }>
  automationCandidateCount?: number
}

export type JobsData = {
  ats?: 'greenhouse' | 'lever' | 'workable' | 'ashby' | 'recruitee' | null
  totalJobs?: number
  postings?: Array<{
    title: string
    department?: string
    location?: string
    url?: string
    postedAt?: string
    automationCandidate: boolean
  }>
  automationCandidateCount?: number
  slug?: string
  checkedAt: string
  notes?: string
}

export type FacebookPageData = {
  followerCount?: number
  likeCount?: number
  title?: string
  pageName?: string
  category?: string
  intro?: string
  creationDate?: string
  adStatus?: string
  profilePictureUrl?: string
}

export type FacebookAdsData = {
  isRunning?: boolean
  recentAds?: Array<{
    headline: string
    body: string
    firstSeen: string
    lastShown?: string
    imageUrl?: string
    adUrl?: string
  }>
  estimatedSpend?: string
}

export type LinkedInData = {
  companyId?: string
  followerCount?: number
  employeeCount?: number
  industry?: string
  recentPosts?: Array<{ text: string; engagement: number; postedAt: string }>
}

export type HiringData = {
  openRoles?: Array<{ title: string; postedAt: string; url: string }>
  isHiring?: boolean
}

export type Recommendation = {
  key: string                 // Stable id — references library template
  title: string
  outcome: string
  outcomeNumber?: string      // e.g. "12 hours/week"
  before: string
  after: string
  visualUrl?: string
  industries?: string[]
  problemSolved?: string
  /** Maps the recommendation back to a system on the canvas */
  systemKey?: string
  // Expanded layer (Jono's view)
  fullDemo?: string
  roiInputs?: Record<string, number>
  timeline?: string
  pricing?: { tier: string; price: string }[]
  reasoning?: string          // Why Claude picked this for this lead
}
