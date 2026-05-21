// Careers-page → ATS detector → public job board JSON.
// All free, no Apify, no auth required. Most modern ATSs publish a public
// JSON board API that powers the company's careers iframe.

export type JobPosting = {
  title: string
  department?: string
  location?: string
  url?: string
  postedAt?: string
  // True if the role is an "AI replaceable / automation candidate"
  // (customer support, ops, admin, intake, SDR, AR/AP, etc.)
  automationCandidate: boolean
}

export type JobsData = {
  ats?: 'greenhouse' | 'lever' | 'workable' | 'ashby' | 'recruitee' | null
  totalJobs?: number
  postings?: JobPosting[]
  /** Count of postings classified as automation-replaceable */
  automationCandidateCount?: number
  /** Detected slug used to query the ATS API */
  slug?: string
  checkedAt: string
  /** If we couldn't detect any ATS, surface what we saw (for debugging) */
  notes?: string
}

// Roles whose work is highly replaceable with AI / automation. Lowercase
// substring match against the role title.
const AUTOMATION_ROLE_PATTERNS = [
  // Support / CX
  'customer support', 'customer service', 'customer success', 'customer experience',
  'support agent', 'support specialist', 'support representative', 'help desk',
  'csr', 'cs specialist',
  // Sales development / BDR
  'sdr', 'bdr', 'sales development', 'business development representative',
  'lead qualifier', 'inbound sales', 'outbound sales',
  // Operations / admin
  'operations coordinator', 'operations specialist', 'ops associate',
  'admin assistant', 'administrative assistant', 'office manager',
  'executive assistant', 'virtual assistant',
  // Intake / scheduling
  'intake', 'scheduling coordinator', 'appointment',
  // Finance ops
  'accounts payable', 'accounts receivable', 'ar specialist', 'ap specialist',
  'bookkeeper', 'data entry',
  // Recruiting ops (we automate this!)
  'recruiting coordinator', 'sourcing specialist', 'talent coordinator',
  // Content moderation
  'content moderator', 'review specialist',
]

export function isAutomationCandidate(title: string): boolean {
  const t = title.toLowerCase()
  return AUTOMATION_ROLE_PATTERNS.some((p) => t.includes(p))
}

async function fetchText(url: string, timeoutMs = 8000): Promise<string | null> {
  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), timeoutMs)
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; AutomatableAuditBot/1.0; +https://automatable.co)',
      },
    })
    clearTimeout(timer)
    if (!res.ok) return null
    return await res.text()
  } catch {
    return null
  }
}

async function fetchJson<T>(url: string, timeoutMs = 8000): Promise<T | null> {
  const txt = await fetchText(url, timeoutMs)
  if (!txt) return null
  try {
    return JSON.parse(txt) as T
  } catch {
    return null
  }
}

// ── ATS slug extraction from careers HTML ────────────────────────

function extractAtsFromHtml(html: string): {
  ats: JobsData['ats']
  slug: string | null
} {
  const lower = html.toLowerCase()
  // Greenhouse: boards.greenhouse.io/{slug} or job-boards.greenhouse.io/{slug}
  const gh = lower.match(/(?:job-)?boards\.greenhouse\.io\/(?:embed\/job_board\?for=)?([a-z0-9-]+)/)
  if (gh) return { ats: 'greenhouse', slug: gh[1] }
  // Lever: jobs.lever.co/{slug}
  const lever = lower.match(/jobs\.lever\.co\/([a-z0-9-]+)/)
  if (lever) return { ats: 'lever', slug: lever[1] }
  // Workable: apply.workable.com/{slug} or {slug}.workable.com
  const wk1 = lower.match(/apply\.workable\.com\/([a-z0-9-]+)/)
  if (wk1) return { ats: 'workable', slug: wk1[1] }
  const wk2 = lower.match(/([a-z0-9-]+)\.workable\.com/)
  if (wk2 && wk2[1] !== 'apply' && wk2[1] !== 'www') return { ats: 'workable', slug: wk2[1] }
  // Ashby: jobs.ashbyhq.com/{slug}
  const ashby = lower.match(/jobs\.ashbyhq\.com\/([a-z0-9-]+)/)
  if (ashby) return { ats: 'ashby', slug: ashby[1] }
  // Recruitee: {slug}.recruitee.com
  const rec = lower.match(/([a-z0-9-]+)\.recruitee\.com/)
  if (rec) return { ats: 'recruitee', slug: rec[1] }
  return { ats: null, slug: null }
}

// ── ATS-specific fetchers (each returns normalized postings) ─────

type GreenhouseResp = {
  jobs?: Array<{
    title: string
    location?: { name?: string }
    departments?: Array<{ name?: string }>
    absolute_url?: string
    updated_at?: string
  }>
}
async function fetchGreenhouse(slug: string): Promise<JobPosting[]> {
  const data = await fetchJson<GreenhouseResp>(
    `https://boards-api.greenhouse.io/v1/boards/${slug}/jobs`,
  )
  if (!data?.jobs) return []
  return data.jobs.map((j) => ({
    title: j.title,
    location: j.location?.name,
    department: j.departments?.[0]?.name,
    url: j.absolute_url,
    postedAt: j.updated_at,
    automationCandidate: isAutomationCandidate(j.title),
  }))
}

type LeverPosting = {
  text: string
  hostedUrl?: string
  categories?: { team?: string; location?: string }
  createdAt?: number
}
async function fetchLever(slug: string): Promise<JobPosting[]> {
  const data = await fetchJson<LeverPosting[]>(
    `https://api.lever.co/v0/postings/${slug}?mode=json`,
  )
  if (!data?.length) return []
  return data.map((j) => ({
    title: j.text,
    location: j.categories?.location,
    department: j.categories?.team,
    url: j.hostedUrl,
    postedAt: j.createdAt ? new Date(j.createdAt).toISOString() : undefined,
    automationCandidate: isAutomationCandidate(j.text),
  }))
}

type WorkableResp = {
  results?: Array<{
    title: string
    full_title?: string
    department?: string
    location?: { city?: string; country?: string }
    shortcode?: string
    url?: string
    application_url?: string
    published_on?: string
  }>
}
async function fetchWorkable(slug: string): Promise<JobPosting[]> {
  const data = await fetchJson<WorkableResp>(
    `https://${slug}.workable.com/spi/v3/jobs`,
  )
  if (!data?.results) return []
  return data.results.map((j) => ({
    title: j.title,
    location: [j.location?.city, j.location?.country].filter(Boolean).join(', '),
    department: j.department,
    url: j.url || j.application_url,
    postedAt: j.published_on,
    automationCandidate: isAutomationCandidate(j.title),
  }))
}

type AshbyResp = {
  jobs?: Array<{
    title: string
    departmentName?: string
    locationName?: string
    jobUrl?: string
    publishedDate?: string
  }>
}
async function fetchAshby(slug: string): Promise<JobPosting[]> {
  const data = await fetchJson<AshbyResp>(
    `https://api.ashbyhq.com/posting-api/job-board/${slug}`,
  )
  if (!data?.jobs) return []
  return data.jobs.map((j) => ({
    title: j.title,
    location: j.locationName,
    department: j.departmentName,
    url: j.jobUrl,
    postedAt: j.publishedDate,
    automationCandidate: isAutomationCandidate(j.title),
  }))
}

type RecruiteeResp = {
  offers?: Array<{
    title: string
    department?: string
    location?: string
    careers_url?: string
    created_at?: string
  }>
}
async function fetchRecruitee(slug: string): Promise<JobPosting[]> {
  const data = await fetchJson<RecruiteeResp>(
    `https://${slug}.recruitee.com/api/offers/`,
  )
  if (!data?.offers) return []
  return data.offers.map((j) => ({
    title: j.title,
    location: j.location,
    department: j.department,
    url: j.careers_url,
    postedAt: j.created_at,
    automationCandidate: isAutomationCandidate(j.title),
  }))
}

// ── Public entrypoint ────────────────────────────────────────────

export async function fetchJobsForDomain(
  domain: string,
  homepageHtml?: string | null,
): Promise<JobsData> {
  const checkedAt = new Date().toISOString()
  const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '').split('/')[0]

  // 1. Try the homepage HTML first — saves a fetch if the careers ATS is
  //    embedded on the homepage (rare but happens).
  let detected = homepageHtml ? extractAtsFromHtml(homepageHtml) : { ats: null, slug: null }

  // 2. Fall back to fetching common careers pages.
  if (!detected.ats) {
    const candidates = [
      `https://${cleanDomain}/careers`,
      `https://${cleanDomain}/jobs`,
      `https://${cleanDomain}/about/careers`,
      `https://${cleanDomain}/company/careers`,
    ]
    for (const url of candidates) {
      const html = await fetchText(url)
      if (!html) continue
      detected = extractAtsFromHtml(html)
      if (detected.ats) break
    }
  }

  if (!detected.ats || !detected.slug) {
    return {
      ats: null,
      checkedAt,
      notes: 'No public ATS board detected on /careers or /jobs',
    }
  }

  let postings: JobPosting[] = []
  try {
    switch (detected.ats) {
      case 'greenhouse': postings = await fetchGreenhouse(detected.slug); break
      case 'lever':      postings = await fetchLever(detected.slug); break
      case 'workable':   postings = await fetchWorkable(detected.slug); break
      case 'ashby':      postings = await fetchAshby(detected.slug); break
      case 'recruitee':  postings = await fetchRecruitee(detected.slug); break
    }
  } catch (err) {
    console.error(`[jobs] ${detected.ats} fetch failed:`, err)
  }

  return {
    ats: detected.ats,
    slug: detected.slug,
    totalJobs: postings.length,
    postings: postings.slice(0, 50),
    automationCandidateCount: postings.filter((p) => p.automationCandidate).length,
    checkedAt,
  }
}
