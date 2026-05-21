// ═══════════════════════════════════════════════════════════════════
// 10 macro-systems Automatable sells, each with sub-flows.
// This is the BACKBONE of the sales canvas — every prospect gets
// diagnosed against these 10.
// ═══════════════════════════════════════════════════════════════════

export type SystemStatus = 'have' | 'partial' | 'missing' | 'unknown'

export type SubFlow = {
  key: string
  title: string
  /** One-line summary — max ~10-15 words. Shown as the lead description. */
  description: string
  /** Optional bullet points — max 3, each ≤8 words. Sales-friendly scannable detail. */
  bullets?: string[]
  /** Link to a demo / case study — videos come later, links first per Jono's notes */
  demoUrl?: string
  /** Hours of labor this sub-flow replaces. The unit (per_week, per_lead,
   *  per_client, per_candidate) determines how it scales. Always converted
   *  to a weekly equivalent before the ROI math.
   *  Per-week is the field's historical name and stays the default. */
  estHoursPerWeek?: number
  /** What `estHoursPerWeek` is denominated in. Default 'per_week'.
   *   - per_week:      raw hours saved each week (fixed cadence)
   *   - per_lead:      hours per inbound lead; scales by leadsPerMonth
   *   - per_client:    hours per NEW client per month; scales by leads × close
   *   - per_candidate: hours per recruitment candidate; scales by candidatesPerMonth
   *   - per_interview: hours per recruiting interview; scales by interviewsPerMonth */
  laborUnit?: 'per_week' | 'per_lead' | 'per_client' | 'per_candidate' | 'per_interview'
  /** Optional: estimated NEW monthly revenue this sub-flow drives (pipeline lift,
   *  not labor savings). Used for revenue-generating systems (SEO, Ads, Social).
   *  Leave undefined for ops/admin sub-flows that only save labor. */
  estMonthlyRevenueUsd?: number
  /** SEO/traffic systems: % lift this sub-flow produces over current organic
   *  traffic. e.g., 0.5 = +50% traffic. Multiplied by current visitors × conv
   *  × close × deal to produce revenue. */
  trafficLiftPct?: number
  /** SEO: target NEW monthly visits this sub-flow delivers from scratch.
   *  Honest framing for low-traffic prospects — "we'll build you to X visits"
   *  is more defensible than "+40% lift on your 18 visits".
   *  Auto-computed from monthlyContentVolume × avgVisitsPerUnit when those
   *  are set; else use this as a flat override. */
  estTargetVisitsAdded?: number
  /** Production cadence — how many pages / posts / units we produce each
   *  month (or total live for service pages). Multiplied by avgVisitsPerUnit
   *  to derive the target visits. */
  monthlyContentVolume?: number
  /** Industry-average visits per content unit (per post, per service page,
   *  per GBP update). Multiplied by monthlyContentVolume to derive target.
   *  When `avgImpressionsPerUnit` + `avgCtrPct` are set, this is computed
   *  automatically (impressions × CTR/100) — keep both for transparent
   *  tooltips that expose where the weakest assumption lives. */
  avgVisitsPerUnit?: number
  /** Optional: estimated impressions per content unit. Pair with `avgCtrPct`
   *  to make the visits-per-unit math auditable in the tooltip
   *  (rather than collapsing it to a single derived number). */
  avgImpressionsPerUnit?: number
  /** Optional: sourced click-through rate per unit (percent — 1 = 1%).
   *  Paired with `avgImpressionsPerUnit` to derive visits transparently. */
  avgCtrPct?: number
  /** Plain-English unit label for the tooltip ("post", "page", "GBP post"). */
  contentUnitLabel?: string
  /** Override the industry-default conversion rate for THIS sub-flow.
   *  Use when the sub-flow's traffic kind is meaningfully different from
   *  the site-wide average. e.g., blog traffic for local services converts
   *  at ~0.3%, not the 2.7% site-wide blended default. Service-area landing
   *  pages convert at ~5% because they match local intent.
   *  Value is a percent: 1.5 means 1.5%. */
  conversionOverridePct?: number
  /** Sales-honesty hints: what the *industry average* is for each metric,
   *  so the tooltip can show "ours: 8 · industry avg: 15" framing.
   *  Free-text — short phrase that goes into the row's hint. */
  industryAverages?: {
    /** Industry avg for visits per content unit. e.g., "10-15 for local biz, 30 for aggregators" */
    visitsPerUnit?: string
    /** Industry avg for visit → lead conversion. e.g., "6.6% median (Unbounce)" */
    conversion?: string
    /** Industry avg for CTR. e.g., "1-2% blended GBP post CTR" */
    ctr?: string
    /** Industry avg for impressions per unit. e.g., "varies wildly by profile size" */
    impressions?: string
    /** Industry avg for traffic/conversion lift from optimization (ads, CRO).
     *  e.g., "15-30% typical, 40-60% with AI optimization (Ryze)" */
    trafficLift?: string
  }
  // ── Revenue formula variants (one per sub-flow when applicable) ─────
  /** Additional close-rate lift on top of baseline close rate (percent).
   *  Used for sub-flows that increase the % of leads that close
   *  (speed-to-lead, multi-channel followup, appointment automation, etc.) */
  closeRateLiftPct?: number
  /** Optional breakdown when a sub-flow has multiple independent workflows
   *  that each contribute a slice of the total close-rate lift. When set,
   *  the tooltip shows each as a separate line item so the prospect sees
   *  how the math compounds. Sum should match `closeRateLiftPct`. */
  closeRateLiftBreakdown?: Array<{ label: string; pct: number; hint?: string }>
  /** % of deal value captured as upsell (onboarding upsells, portal store,
   *  contract upsell at invoice stage). Applied to new clients/month × deal size. */
  upsellPctOfDeal?: number
  /** % of total inbound leads that get recovered (AI phone agent captures
   *  missed calls; AI chat agent captures off-hours messages, etc.) */
  inboundCapturePct?: number
  /** % of monthly billing recovered from delinquent AR */
  arRecoveryPct?: number
  /** % of inactive subscriber list reactivated per month */
  reactivationPctMonthly?: number
  /** Monthly revenue per active newsletter subscriber (USD) */
  revPerSubscriberUsd?: number
  /** Cold email reply-rate lift (multiplier as percent — 50 = +50%) */
  coldEmailReplyLiftPct?: number
  /** Citation for this sub-flow's revenue math — short label + URL.
   *  Shown as a small source icon on the revenue pill so prospects
   *  can verify where the numbers came from. */
  revenueSource?: { label: string; url: string }
  /** Multiple citations — when set, the source icon opens a tooltip
   *  listing every link. Use when the math triangulates several studies.
   *  If both `revenueSource` and `revenueSources` exist, this wins. */
  revenueSources?: Array<{ label: string; url: string }>
  /** Build hours range. Max is the safe-to-commit ceiling — the number you'd
   *  promise to deliver under. Min is the realistic baseline. Salesperson
   *  uses these to total starred sub-flows for project sizing and tier math
   *  ("60-90 hrs total → 2-3 months at Tier 3"). */
  estBuildHoursMin?: number
  estBuildHoursMax?: number
}

export type BusinessSystem = {
  key: SystemKey
  title: string
  /** Short marketing tagline — what we sell */
  tagline: string
  /** Two-letter code for the canvas tile (e.g., "SE" for SEO) */
  shortCode: string
  /** Tailwind color name for accents (matches dashboard theme) */
  color: 'indigo' | 'rose' | 'emerald' | 'amber' | 'sky' | 'purple' | 'pink' | 'lime' | 'cyan' | 'orange'
  /** Vertical sub-flows shown when system is clicked */
  subFlows: SubFlow[]
  /** Plain-English description of what "have it" looks like */
  haveCriteria: string
  /** Plain-English description of what "partial" looks like */
  partialCriteria: string
  /** Plain-English description of "missing" (always implicit but documented) */
  missingCriteria: string
  /** RoiInputs keys that this system specifically needs to compute revenue ROI.
   *  Shown as a tight input row at the top of the system panel during the call.
   *  Leave empty for systems that only use the 5 global inputs. */
  roiContextInputs?: Array<keyof import('../supabase').RoiInputs>
}

export type SystemKey =
  | 'seo'
  | 'paid_ads'
  | 'social_media'
  | 'cold_email'
  | 'inbound_email'
  | 'third_party_leads'
  | 'sales'
  | 'fulfillment'
  | 'operations'
  | 'recruitment'
  | 'bookkeeping'
  | 'analytics'

export const SYSTEMS: BusinessSystem[] = [
  // ── SEO ─────────────────────────────────────────────────────────
  {
    key: 'seo',
    title: 'SEO',
    tagline: 'Rank, capture, automate organic search',
    shortCode: 'SE',
    color: 'emerald',
    haveCriteria: '5K+ monthly organic visits AND 100+ ranking keywords',
    partialCriteria: 'Some organic traffic but few ranking keywords or thin content',
    missingCriteria: 'No organic traffic and no SEO infrastructure',
    // No context inputs — SEO sub-flows model from production cadence
    // (monthlyContentVolume × avgVisitsPerUnit), not from prospect's
    // existing traffic. organicVisitorsPerMonth was dead — removed.
    roiContextInputs: [],
    subFlows: [
      {
        key: 'seo-brain',
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'SEO Brain',
        description: 'Self-learning dashboard that runs your content engine.',
        bullets: [
          'Tracks rankings + surfaces winners',
          'Auto-flags pages to refresh',
          'Finds new keyword gaps',
        ],
        estHoursPerWeek: 1,
        // No revenue attribution — Brain enables every other SEO sub-flow.
        // Verbal pitch only on the call.
      },
      {
        key: 'seo-service-pages',
        revenueSources: [
          { label: 'Backlinko — programmatic SEO: 30 visits/page for aggregators (we use 8 for local biz)', url: 'https://backlinko.com/programmatic-seo' },
          { label: 'BrightLocal — local biz websites avg 414 users/mo total (50%+ get <500)', url: 'https://www.brightlocal.com/research/google-analytics-for-local-businesses-study/' },
          { label: 'Unbounce Q4 2024 — landing-page conversion (41K pages, median 6.6%)', url: 'https://unbounce.com/average-conversion-rates-landing-pages/' },
          { label: 'Sterling Sky — Google doorway-page guidance (>1,300 pages = penalty risk)', url: 'https://www.sterlingsky.ca/how-to-create-unique-and-helpful-service-area-pages-for-local-businesses/' },
        ],
        estBuildHoursMin: 8,
        estBuildHoursMax: 10,
        title: 'AI service-area page generation',
        description: 'Location + service-line landing pages — the real local lead driver.',
        bullets: [
          'One page per service × city (cap ~200)',
          'High-intent local SEO traffic',
          'Direct contact CTAs',
        ],
        estHoursPerWeek: 7,
        // Production: ~30 new service pages/month (~1/day) UNTIL ceiling.
        // Practical cap: ~200 unique service × city pages. Google flags
        // >1,300 location pages as doorway pages (Mueller); industry
        // consensus is 100-300 high-quality pages, not thousands of thin
        // duplicates. After month ~7 we're at steady state — no new pages
        // added, library keeps ranking.
        // 8 visits/page/mo = library-wide average for LOCAL service
        // businesses. Aggregators (Zillow, Tripadvisor) hit ~30/page
        // because they have massive domain authority; local services
        // realistically average 5-15/page. Real distribution is bimodal:
        // ~70% of pages never rank, ~30% rank and get 30-300/mo. 8
        // averages those zeroes with the winners — conservative-mid.
        // 5% conv: Unbounce 2024 median landing-page conv is 6.6%, top
        // 25% hit 10%+. Local high-intent search ("plumber tampa") sits
        // between organic-blended 2.7% and pricing-page 10% — 5% is the
        // defensible midpoint.
        monthlyContentVolume: 30,
        avgVisitsPerUnit: 8,
        contentUnitLabel: 'service page',
        conversionOverridePct: 5,
        industryAverages: {
          visitsPerUnit: '10-15 for local biz, ~30 for aggregators (Backlinko)',
          conversion: '6.6% median across 41K landing pages (Unbounce 2024)',
        },
      },
      {
        key: 'seo-blog',
        revenueSources: [
          { label: 'Surface Labs 2025 — B2B blog visitor→lead ~0.5% (pricing pages 3-5x higher)', url: 'https://withsurface.com/blog/b2b-lead-conversion-benchmarks-for-2025' },
          { label: 'SEOProfy 2026 — pro-services 800-3k total organic sessions/mo benchmark', url: 'https://seoprofy.com/blog/average-website-traffic-by-industry/' },
        ],
        estBuildHoursMin: 8,
        estBuildHoursMax: 10,
        title: 'AI blog post generation',
        description: 'Long-form posts for topical authority + long-tail traffic.',
        bullets: [
          'Keyword → draft → publish',
          'Auto-refreshes top pages',
          'Builds domain authority',
        ],
        estHoursPerWeek: 21,
        // Production: 4 blog posts/day × 5 days/week × 4 weeks = 80 posts/mo.
        // Visits/post is bimodal — most posts get <10 visits, a few rank and
        // get 100-1000+. We use 50 as a defensible mid-range average for
        // aged, well-targeted AI content. SEOProfy benchmark: small pro-
        // services average 800-3k total monthly organic sessions across
        // their full library, which back-solves to ~20-60/post depending
        // on library size. Stacks each month — month 12 = ~48K visits.
        monthlyContentVolume: 80,
        avgVisitsPerUnit: 50,
        contentUnitLabel: 'post',
        // Blog conv 0.5% — Surface Labs 2025. Blog readers are top-of-funnel
        // and convert 3-5x lower than pricing/demo pages. The old 1% blended
        // across page types; this is blog-specific.
        conversionOverridePct: 0.5,
        industryAverages: {
          visitsPerUnit: '30-100/post once aged in (highly bimodal)',
          conversion: '0.5% for blog readers, 2-5% for site-blended (Surface Labs)',
        },
      },
      {
        key: 'seo-gbp-automation',
        revenueSources: [
          { label: 'Searchlab 2026 — post CTR by type (0.56% updates, 1.34% events, 2.18% offers)', url: 'https://searchlab.nl/en/statistics/google-business-profile-statistics-2026' },
          { label: 'Birdeye 2025 — GBP action rates (5-8% click-to-call from views)', url: 'https://birdeye.com/blog/state-of-google-business-profiles/' },
        ],
        estBuildHoursMin: 3,
        estBuildHoursMax: 5,
        title: 'Google Business Profile automation',
        description: 'Auto-posts + review replies on your GBP.',
        bullets: [
          'Daily AI-generated GBP posts (~30/mo)',
          'AI replies to positive reviews',
          'Negatives flagged in Slack',
        ],
        estHoursPerWeek: 3.5,
        // Production: ~1 GBP post/day = 30/mo (AI-automated cadence ceiling
        // before Google flags spam; manual caps at 2/wk for human bandwidth).
        // Visits/post = ~5: blended post CTR is ~1% (Searchlab 2026: offers
        // 2.18%, events 1.34%, updates 0.56% — most posts are updates) ×
        // est. ~500 impressions per post lifetime in mobile maps + knowledge
        // panel. Conservative since per-post impression data isn't publicly
        // published. Visit→lead conv 6%: GBP traffic is high-intent local
        // search (~10-15% take an action per Birdeye/WebFX 2025), discounted
        // ~50% to strip out fake leads, spam calls, and wrong-number contacts.
        monthlyContentVolume: 30,
        avgImpressionsPerUnit: 500,
        avgCtrPct: 1.0,
        avgVisitsPerUnit: 5,
        contentUnitLabel: 'GBP post',
        conversionOverridePct: 6.0,
        industryAverages: {
          ctr: '0.56% updates, 1.34% events, 2.18% offers (Searchlab 2026)',
          conversion: '5-8% click-to-call from GBP views (Birdeye 2025)',
          impressions: 'no public benchmark — our 500 is an estimate',
        },
      },
    ],
  },

  // ── Paid Ads ────────────────────────────────────────────────────
  {
    key: 'paid_ads',
    title: 'Paid Ads',
    tagline: 'Test, scale, and report — automated',
    shortCode: 'PA',
    color: 'sky',
    haveCriteria: 'Active ads running on Meta and/or Google with creative being tested',
    partialCriteria: 'Running ads but no systematic testing or reporting',
    missingCriteria: 'No paid ads detected on Meta or Google',
    roiContextInputs: ['monthlyAdSpendUsd'],
    subFlows: [
      {
        key: 'ads-brain',
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'Ads Brain',
        description: 'Self-learning ads dashboard that runs your campaigns.',
        bullets: [
          'Live ROAS + spend + creative status',
          'Auto-tunes targeting + bids + keywords',
          'Negative keyword pruning weekly',
          'Slack/email digest of winners + actions',
        ],
        estHoursPerWeek: 1,
        // No revenue attribution — Brain enables every other Ads sub-flow.
        // Verbal pitch only on the call.
      },
      {
        key: 'ads-creative-split-tests',
        revenueSources: [
          { label: 'Segwise 2026 — creative testing lifts 15-30% during weeks 4-6', url: 'https://segwise.ai/blog/creative-testing-strategies-effective-ad-campaigns' },
          { label: 'Ryze AI — autonomous Meta creative testing: +40-60% ROAS', url: 'https://www.get-ryze.ai/blog/autonomous-meta-ads-optimizer-ai-agents-test-scale-creatives' },
          { label: 'WordStream 2025 — paid landing-page conversion benchmark', url: 'https://www.wordstream.com/blog/2025-google-ads-benchmarks' },
        ],
        estBuildHoursMin: 4,
        estBuildHoursMax: 7,
        title: 'Ad creative split testing',
        description: 'AI generates + tests creative variations weekly.',
        bullets: [
          '10-20 variations/week',
          'Auto-kill losers',
          'Winners scale automatically',
        ],
        estHoursPerWeek: 3,
        // Conservative +25% lift. Real benchmarks: Segwise shows 15-30%
        // typical lift from systematic testing in weeks 4-6; Ryze AI
        // reports 40-60% ROAS with autonomous creative optimization;
        // top performers (Jono's data: 8-10% CTR vs 4-5% baseline) hit
        // 100%+. We pitch the floor, not the ceiling — easier to
        // overdeliver than to manage a churned-out angry customer.
        trafficLiftPct: 0.25,
        industryAverages: {
          trafficLift: '15-30% typical, 40-60% with AI optimization (Ryze, Segwise)',
        },
      },
      {
        key: 'ads-landing-split-tests',
        revenueSources: [
          { label: 'Marketing LTB 2025 — CRO statistics, landing-page A/B test lift', url: 'https://marketingltb.com/blog/statistics/conversion-rate-optimization-cro-statistics/' },
          { label: 'Unbounce Q4 2024 — landing-page conversion (median 6.6%, top 10% = 11.45%)', url: 'https://unbounce.com/average-conversion-rates-landing-pages/' },
        ],
        estBuildHoursMin: 8,
        estBuildHoursMax: 10,
        title: 'Landing page split testing',
        description: 'AI builds + tests landing page variants for conversion lift.',
        bullets: [
          'AI-generated variants',
          'Auto-route winning version',
        ],
        estHoursPerWeek: 3,
        // Conservative +20% lift on conversion. Industry data: typical
        // landing-page A/B tests yield 5-30% lift; well-run CRO programs
        // hit 30-50% over 6 months. Top performers (Jono's data: 20% conv
        // vs 5% baseline = 300%+ lift) are outliers. We pitch the floor.
        trafficLiftPct: 0.2,
        industryAverages: {
          trafficLift: '5-30% typical per test, 30-50% over a 6-mo program',
        },
      },
    ],
  },

  // ── Social Media ───────────────────────────────────────────────
  {
    key: 'social_media',
    title: 'Social Media',
    tagline: 'One asset → 5 platforms. Automated.',
    shortCode: 'SM',
    color: 'pink',
    haveCriteria: 'Active on 3+ platforms with consistent posting',
    partialCriteria: 'Active on 1-2 platforms or inconsistent cadence',
    missingCriteria: 'No social presence or completely dormant',
    // Social math anchors to baseline leads/mo — both content-engine
    // (+X% lift) and engagement (+Y% capture) multiply against it.
    // Industry default is pre-filled, prospect can override on the call.
    roiContextInputs: ['leadsPerMonth'],
    subFlows: [
      {
        key: 'social-brain',
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'Social Media Brain',
        description: 'Self-learning dashboard trained on your data + competitors.',
        bullets: [
          'Detects winning hooks + formats',
          'Surfaces competitor trends',
          'Recommends what to post next',
        ],
        estHoursPerWeek: 1,
        // No revenue attribution — Brain enables every other sub-flow.
        // Verbal pitch only on the call.
      },
      {
        key: 'social-viral-idea-generator',
        estBuildHoursMin: 5,
        estBuildHoursMax: 8,
        title: 'Viral idea generator',
        description: 'AI surfaces winning hooks + formats from your data and competitors.',
        bullets: [
          'Daily idea queue',
          'Hooks ranked by win rate',
          'Pulls competitor trends',
        ],
        estHoursPerWeek: 7,
        // No revenue attribution — too indirect. Verbal mention on the call.
      },
      {
        key: 'social-content-engine',
        revenueSources: [
          { label: 'Social Insider 2026 — LinkedIn engagement 3-8%, organic reach 1.6% of followers', url: 'https://www.socialinsider.io/social-media-benchmarks/linkedin' },
          { label: 'BusinessDasher — 80% of B2B social leads come from LinkedIn', url: 'https://www.businessdasher.com/research/b2b-social-media-statistics/' },
          { label: 'Hootsuite 2026 — social media benchmarks by industry', url: 'https://blog.hootsuite.com/social-media-benchmarks/' },
        ],
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'AI content + cross-posting',
        description: 'AI writes per-platform content, then auto-posts everywhere.',
        bullets: [
          'TikTok/IG/Shorts scripts + LinkedIn + X posts',
          'Idea generator + news aggregator built in',
          'Cross-posts to all platforms',
        ],
        estHoursPerWeek: 7,
        // Conservative +10% lift on baseline leads. No public study quotes
        // a clean "X% lift from AI cross-posting." Directional reasoning:
        // LinkedIn organic reach is 1.6% of followers × 3-8% engagement;
        // multi-platform stack at consistent posting drives modest
        // incremental leads (~5-15% of baseline) for accounts with an
        // existing audience. Drops to near-zero for accounts starting
        // from 0 followers. We pitch the floor.
        trafficLiftPct: 0.10,
        industryAverages: {
          trafficLift: '10-25% typical for accounts with existing audience, near 0 for cold accounts',
        },
      },
      {
        key: 'social-engagement',
        revenueSources: [
          { label: 'InstantDM 2026 — comment-to-DM converts 5% generic, 18% targeted', url: 'https://instantdm.com/blog/instagram-dm-automation-for-lead-generation-2026' },
          { label: 'Unkoa — ManyChat 90% open rate, 60% reply rate vs email', url: 'https://www.unkoa.com/instagram-dm-automation-vs-email-in-2025-why-manychat-delivers-90-open-rates-and-60-reply-rates/' },
          { label: 'Inrō — IG comment-to-DM automation mechanics', url: 'https://www.inro.social/blog/instagram-comment-to-dm-automation' },
        ],
        estBuildHoursMin: 4,
        estBuildHoursMax: 10,
        title: 'AI engagement (DMs + comments)',
        description: 'AI replies to IG/TikTok DMs and YouTube comments in your voice — qualifies and books calls.',
        bullets: [
          'ManyChat-style DM auto-responder w/ qualification',
          'IG/TikTok comment + YouTube reply engagement',
          'Hot leads pushed to CRM/Slack',
        ],
        estHoursPerWeek: 3,
        // Conservative +4% lift on inbound leads. Real benchmarks:
        // comment-to-DM converts 5-18% per InstantDM 2026 (generic flows
        // 5%, targeted 18%). For total inbound-leads lift, this nets out
        // to ~3-7% for small-mid accounts with some social presence.
        // Drops near 0 for accounts with no social activity.
        inboundCapturePct: 4,
        industryAverages: {
          conversion: '5-18% comment-to-DM conversion (InstantDM 2026)',
        },
      },
    ],
  },

  // ── Cold Email ──────────────────────────────────────────────────
  {
    key: 'cold_email',
    title: 'Cold Email',
    tagline: 'Outbound at scale, personalized at one',
    shortCode: 'CE',
    color: 'purple',
    haveCriteria: 'Smartlead/Instantly/Apollo running with multi-step sequences',
    partialCriteria: 'Manual cold email or generic single-touch',
    missingCriteria: 'No cold email infrastructure detected in DNS',
    roiContextInputs: ['coldEmailsPerMonth'],
    subFlows: [
      {
        key: 'ce-brain',
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'Cold Email Brain',
        description: 'Self-learning dashboard that tunes your outbound over time.',
        bullets: [
          'Tracks reply rate + sequence performance',
          'Detects winning subject lines + hooks',
          'Monitors deliverability + domain health',
        ],
        estHoursPerWeek: 1,
      },
      {
        key: 'ce-engine',
        revenueSources: [
          { label: 'Instantly 2026 — cold email reply rate avg 3.43%, top quartile 15-25%', url: 'https://instantly.ai/cold-email-benchmark-report-2026' },
          { label: 'Digital Bloom 2025 — personalization doubles reply rate (9% → 18%)', url: 'https://thedigitalbloom.com/learn/cold-outbound-reply-rate-benchmarks/' },
          { label: 'Reachoutly 2026 — reply-to-meeting funnel example (1000 → 30 → 5)', url: 'https://reachoutly.com/cold-email/response-rate/' },
        ],
        // Conservative +40% reply rate lift. Real benchmarks: AI personalization
        // produces 2x lift on top of generic (Digital Bloom), highly personalized
        // campaigns hit +142% (Instantly). We model +40% as the floor — easy to
        // overdeliver since most prospects have ZERO personalization today.
        // Reply triage merged in (was separate sub-flow) — its 20% reply→meeting
        // rate already bakes in the auto-triage + auto-book mechanism. No
        // double-count.
        coldEmailReplyLiftPct: 40,
        estBuildHoursMin: 11,
        estBuildHoursMax: 18,
        title: 'Cold Email Engine',
        description: 'Full outbound stack: lists, personalization, sequences, deliverability, reply triage, booking.',
        bullets: [
          'AI list building + ICP enrichment',
          'Personalized hooks from LinkedIn/site',
          '5-7 touch sequences w/ smart timing',
          'Multi-domain rotation + warming',
          'AI reply triage (interested / objection / not now)',
          'Auto-book interested replies + push hot leads to CRM',
        ],
        estHoursPerWeek: 8,
        industryAverages: {
          trafficLift: '50-100% typical, 142% for highly personalized (Instantly)',
          conversion: '15-25% reply-to-meeting funnel (we use 20% conservative)',
        },
      },
    ],
  },

  // ── Inbound Email (newsletter / lead magnet capture) ──────────
  {
    key: 'inbound_email',
    title: 'Inbound Email',
    tagline: 'Newsletter, lead magnets, nurture',
    shortCode: 'IE',
    color: 'cyan',
    haveCriteria: 'Active newsletter with lead magnet + automated nurture sequence',
    partialCriteria: 'Newsletter signup form exists but no lead magnet or nurture',
    missingCriteria: 'No newsletter signup or email capture on website',
    roiContextInputs: ['activeSubscribers', 'inactiveListSize'],
    subFlows: [
      {
        key: 'ie-brain',
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'Inbound Email Brain',
        description: 'Self-learning dashboard for your list health and engagement.',
        bullets: [
          'Open/click trends per segment',
          'Surfaces best-performing content',
          'Flags subscribers going cold',
        ],
        estHoursPerWeek: 1,
      },
      {
        key: 'ie-newsletter',
        revenueSources: [
          { label: 'beehiiv 2025 — B2B newsletter monetization: $1-3+/sub/yr sponsorships alone, $30-100/sub/yr for finance/tech', url: 'https://www.beehiiv.com/blog/how-much-money-can-you-make-from-1-000-newsletter-subscribers-in-2025' },
          { label: 'Opensend — e-commerce revenue per subscriber (general benchmark)', url: 'https://www.opensend.com/post/revenue-per-email-subscriber-statistics-ecommerce' },
        ],
        // $0.75/sub/mo = $9/sub/year. Conservative mid for B2B services:
        // sponsorship-only B2B = $1-3/yr ($0.08-0.25/mo); B2B with consulting
        // upsells = $9-100/yr. We model $9 — middle of the road, covers
        // most agencies + service businesses with newsletter→discovery
        // call funnels.
        revPerSubscriberUsd: 0.75,
        industryAverages: {
          conversion: '$0.08-0.25/mo sponsorship-only B2B, $2-8/mo for B2B w/ services (beehiiv)',
        },
        estBuildHoursMin: 9,
        estBuildHoursMax: 20,
        title: 'Newsletter engine',
        description: 'Lead magnets, welcome sequence, weekly broadcasts, and segmentation — full inbound email stack.',
        bullets: [
          'Lead magnet generation + auto-delivery on signup',
          'Welcome / nurture sequence',
          'AI-drafted weekly broadcasts',
          'Auto-segmentation by behavior',
        ],
        // Lead magnet generation merged in (was separate sub-flow). The
        // revenue still attributes to revPerSubscriberUsd because lead
        // magnets earn revenue only by feeding the newsletter funnel —
        // splitting them would double-count subscribers' dollar value.
        estHoursPerWeek: 3,
      },
      {
        key: 'ie-reengagement',
        revenueSources: [
          { label: 'Shopify 2025 — email win-back benchmarks (1-3% reactivation typical)', url: 'https://www.shopify.com/blog/email-marketing-statistics' },
        ],
        // Conservative 1% monthly reactivation rate. Industry: targeted
        // win-back campaigns hit 3-5%; generic ones 1-2%. We pitch the floor.
        // The math also applies a 25% reactivated→qualified-lead filter
        // (reactivated subs aren't leads yet — they just opened an email
        // again), so the dollar figure stays honest.
        reactivationPctMonthly: 1,
        estBuildHoursMin: 3,
        estBuildHoursMax: 5,
        title: 'Re-engagement campaign',
        description: 'AI win-back sequence for cold subscribers to revive or clean.',
        bullets: [
          'Triggered when opens drop off',
          'Re-engages or unsubscribes auto',
          'Keeps deliverability high',
        ],
        estHoursPerWeek: 0.69,
      },
    ],
  },

  // ── Third-Party Lead Gen Sources ────────────────────────────────
  {
    key: 'third_party_leads',
    title: '3rd-Party Lead Gen',
    tagline: 'Bark, marketplaces, referral networks',
    shortCode: 'TP',
    color: 'orange',
    haveCriteria: 'Multiple 3rd-party sources connected with auto-routing into CRM',
    partialCriteria: 'Receiving leads from 1-2 sources but manual handling',
    missingCriteria: 'Not using any 3rd-party lead source',
    // Scoped lead count — Bark/Thumbtack/marketplace leads only, not
    // total inbound. Prevents double-counting with web inbound leads.
    roiContextInputs: ['thirdPartyLeadsPerMonth'],
    subFlows: [
      {
        key: 'tp-bark-integration',
        revenueSources: [
          { label: 'Velocify / Lead Connect — 1-min response = 391% more conversions vs slow', url: 'https://resources.rework.com/libraries/lead-management/lead-response-time' },
          { label: 'Kixie 2025 — speed-to-lead statistics', url: 'https://www.kixie.com/sales-blog/speed-to-lead-response-time-statistics-that-drive-conversions/' },
        ],
        // Mechanism: lead arrives → instant team SMS → first to claim
        // gets it → call happens immediately → system LOCKS purchase
        // after 5 min so no one buys cold leads. This forces team
        // response in the proven 5-min window (HBR: 100x qualification
        // lift at 5-min vs 30-min). +60% lift is honest given this
        // mechanism — not 391% (that's "no response" baseline) but
        // much higher than pure AI auto-reply because humans actually
        // call back in time, not just send a templated message.
        closeRateLiftPct: 60,
        estBuildHoursMin: 5,
        estBuildHoursMax: 8,
        title: 'Bark lead claim + lock',
        description: 'Lead in → team SMS → first to claim gets it → human call in 5 min. After 5 min, system locks the buy.',
        bullets: [
          'Instant team SMS on new lead',
          'First-to-claim mechanic forces speed',
          '5-min purchase lock: no cold-lead buys',
        ],
        estHoursPerWeek: 0.25,
        laborUnit: 'per_lead',
        industryAverages: {
          trafficLift: '30-50% over 10-min response, 391% over no response (Velocify)',
        },
      },
      {
        key: 'tp-marketplace-monitor',
        estBuildHoursMin: 3,
        estBuildHoursMax: 6,
        title: 'Marketplace lead monitor',
        description: 'Watches marketplaces; alerts + auto-applies on matches.',
        bullets: [
          'Upwork, Clutch, industry boards',
          'Match by ICP filters',
          'Auto-application when matched',
        ],
        estHoursPerWeek: 2,
        // Labor savings only — no revenue attribution. Marketplace monitor
        // mostly replaces what humans were already doing manually (slowly),
        // not unlocking net-new volume that wouldn't otherwise happen.
        // Double-counting labor + revenue here would be dishonest.
        // Sell the upside ("you'll win more bids by being first") verbally
        // on the call, not as a hard dollar claim on the canvas.
      },
      {
        key: 'tp-referral-tracking',
        estBuildHoursMin: 3,
        estBuildHoursMax: 10,
        title: 'Referral tracking + rewards',
        description: 'Track referrers, auto-send rewards, surface top advocates.',
        bullets: [
          'Who referred who, automatically',
          'Auto thank-you + reward',
          'Top-referrer leaderboard',
        ],
        estHoursPerWeek: 1,
      },
      {
        key: 'tp-partner-portal',
        estBuildHoursMin: 8,
        estBuildHoursMax: 10,
        title: 'Partner / affiliate portal',
        description: 'Dashboard for affiliates to track leads + commissions.',
        bullets: [
          'Live lead + commission tracking',
          'Auto-paid via Stripe',
          'Self-serve for partners',
        ],
        estHoursPerWeek: 1,
      },
    ],
  },

  // ── Sales (the big one) ─────────────────────────────────────────
  {
    key: 'sales',
    title: 'Sales',
    tagline: 'Lead → contract, fully automated end-to-end',
    shortCode: 'SA',
    color: 'rose',
    haveCriteria: 'CRM connected to forms, automated speed-to-lead, multi-channel follow-up',
    partialCriteria: 'CRM exists but manual follow-up or slow response',
    missingCriteria: 'Forms post to email or custom backend; no CRM automation',
    subFlows: [
      {
        key: 'sales-brain',
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'Sales Brain',
        description: 'Knowledge layer + call analysis powering every other sales sub-flow.',
        bullets: [
          'Pricing, services, FAQs, past deals',
          'Powers phone + conversation agents',
          'Transcripts → feedback + tasks + recap',
          'Split-tests scripts, emails, SMS',
        ],
        estHoursPerWeek: 1,
      },
      {
        key: 'sales-lead-capture',
        revenueSources: [
          { label: 'Velocify / Lead Connect — 1-min response = 391% more conversions vs slow', url: 'https://resources.rework.com/libraries/lead-management/lead-response-time' },
          { label: 'Kixie 2025 — speed-to-lead statistics', url: 'https://www.kixie.com/sales-blog/speed-to-lead-response-time-statistics-that-drive-conversions/' },
          { label: 'Harvard Business Review — 5-min response = 100x more likely to qualify vs 30-min', url: 'https://hbr.org/2011/03/the-short-life-of-online-sales-leads' },
        ],
        // Mechanism: form submit → AI sends instant personalized reply +
        // Calendly → team SMS notification → first-to-claim mechanic →
        // human follow-up call within 5 min. AI also enriches the lead
        // (revenue, tech, intent) before the human picks up the phone.
        // +40% lift: Drift shows 35-50% lift from fast response on inbound;
        // HBR 100x qualification at 5-min vs 30-min. We sit at the low end
        // of the documented range — easy to overdeliver.
        closeRateLiftPct: 40,
        estBuildHoursMin: 2,
        estBuildHoursMax: 6,
        title: 'Speed-to-lead + enrichment + assignment',
        description: 'Form in → AI replies + books → team SMS → first-to-claim → human call in 5 min, fully enriched.',
        bullets: [
          'AI replies in 60s with personalized pitch + Calendly',
          'Instant team SMS, first-to-claim mechanic',
          'Lead enriched (revenue, tech, intent) before human picks up',
          'Auto-routed to best-fit rep',
        ],
        estHoursPerWeek: 0.25,
        laborUnit: 'per_lead',
        industryAverages: {
          trafficLift: '30-50% over 10-min response, 391% over no response (Velocify)',
        },
      },
      {
        key: 'sales-conversation-agent',
        revenueSources: [
          { label: 'CloudApper 2025 — multi-channel email + SMS campaigns boost engagement up to 30%', url: 'https://www.cloudapper.ai/ai-revops-agent/optimize-lead-conversion-rates-using-automated-multi-channel-email-and-sms-campaigns/' },
          { label: 'Apten — omnichannel SMS+voice+email = up to 70% more sales opportunities, 4x pickup rate vs cold call alone', url: 'https://apten.ai/blog/omnichannel-ai-sms-voice-sales' },
          { label: 'FetchFunnel — AI reactivation: 16% response from dead leads, 13% close', url: 'https://www.fetchfunnel.com/ai-reactivation-campaigns/' },
        ],
        // +5% capture is VERY conservative for a multi-channel CRM agent.
        // Real benchmarks: omnichannel agents (SMS + email + DM + chat)
        // produce up to 70% more sales opportunities (Apten), 4x higher
        // pickup vs single-channel cold call. AI reactivation campaigns
        // show 16% response from "dead" leads → 13% close. We model 5%
        // of TOTAL inbound recovered = ~1 in 20 leads brought back. Easy
        // to overdeliver — Jono will hit 10-15% in practice on most setups.
        inboundCapturePct: 5,
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'AI conversation agent',
        description: 'CRM-integrated AI handles ongoing replies across every text channel — reads full lead history, drafts contextual responses, books or escalates.',
        bullets: [
          'SMS, email, IG/LinkedIn DM, WhatsApp, web chat',
          'Reads full CRM history per reply',
          'Drafts + sends contextual responses',
          'Books on calendar or escalates to human',
        ],
        estHoursPerWeek: 0.25,
        laborUnit: 'per_lead',
        industryAverages: {
          conversion: '30% engagement lift multi-channel (CloudApper), 70% more opps omnichannel (Apten)',
        },
      },
      {
        key: 'sales-phone-agent',
        revenueSources: [
          { label: 'getaira.io — 62% of business calls go unanswered, $126K/yr avg loss', url: 'https://www.getaira.io/blog/missed-business-calls-statistics' },
          { label: 'CallRail 2025 — AI receptionists capture 15-20% extra appointments after-hours', url: 'https://www.callrail.com/blog/ai-receptionist' },
          { label: 'Dialzara — 85% of unanswered callers will NOT call back', url: 'https://dialzara.com/blog/missed-calls-hidden-costs-and-ai-solutions' },
        ],
        // INBOUND ONLY (receptionist). Not outbound — TCPA + robocall
        // liability makes outbound AI phone risky without explicit consent.
        // +5% capture is conservative. Real math: 27% of small-biz calls
        // go unanswered (62% for home services); 85% of missed callers
        // never call back; AI captures 15-20% of after-hours bookings.
        // Net: ~3-7% of total inbound leads recovered. We pitch 5 = floor.
        inboundCapturePct: 5,
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'AI receptionist (inbound only)',
        description: 'Missed call → AI answers, qualifies, books on calendar. Inbound only — no outbound cold calling.',
        bullets: [
          'Picks up 24/7 in under 2 rings',
          'Qualifies + books appointment',
          'Drops summary into CRM',
          'Escalates to human on demand',
        ],
        estHoursPerWeek: 0.25,
        laborUnit: 'per_lead',
        industryAverages: {
          conversion: '15-20% appointment recovery after-hours (CallRail), 30% fewer missed leads (AI deployments)',
        },
      },
      {
        key: 'sales-multi-channel-followup',
        revenueSources: [
          { label: 'Belkins 2025 — standardized follow-up = 78% higher conversion vs ad-hoc', url: 'https://belkins.io/blog/sales-follow-up-statistics' },
          { label: 'Salesgenie — companies excellent at lead nurture get 50% more sales-ready leads, 33% lower cost', url: 'https://www.salesgenie.com/blog/lead-nurturing-statistics/' },
          { label: 'Amra & Elma — SMS 98% open rate, 21-40% response (vs email 27% open, 1-5% reply)', url: 'https://www.amraandelma.com/email-vs-sms-lead-nurturing-statistics/' },
        ],
        // Conservative +15% close lift. Real benchmarks: standardized
        // multi-channel follow-up = 78% higher conversion than ad-hoc
        // (Belkins); excellent nurture programs = 50% more sales-ready
        // leads (Salesgenie). 7-10 touches needed to convert a lead on
        // average — most prospects do 1-2 touches manually. We pitch
        // +15% as the easy floor.
        closeRateLiftPct: 15,
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'Multi-channel follow-up sequences',
        description: 'Email + SMS + WhatsApp cadences triggered at every lifecycle stage: lead in, post-call, post-appointment, contract signed, payment. 7-10 touches before most prospects close.',
        bullets: [
          'New lead nurture',
          'Post-sales-call follow-up',
          'Post-appointment thank-you + next-step',
          'Post-signing onboarding sequence',
          'Post-payment confirmation + upsell',
          'Channels: email + SMS (default) + WhatsApp for intl / preferred-channel',
        ],
        estHoursPerWeek: 0.5,
        laborUnit: 'per_lead',
        industryAverages: {
          trafficLift: '78% higher conv vs ad-hoc follow-up (Belkins), 50% more sales-ready leads (Salesgenie)',
        },
      },
      {
        key: 'sales-appointment-automation',
        revenueSources: [
          { label: 'Permanente Journal — peer-reviewed RCT: targeted SMS reminders cut missed visits significantly', url: 'https://www.thepermanentejournal.org/doi/10.7812/TPP/21.078' },
          { label: 'SmartSMSSolutions 2025 — confirmation-request systems reduce no-shows 40-60%', url: 'https://smartsmssolutions.com/resources/blog/business/medical-appointment-reminders-cut-no-shows-by-60-2025-guide' },
          { label: 'Apptoto — structured confirmations: 25-40% fewer no-shows, up to 90% best case', url: 'https://www.apptoto.com/best-practices/appointment-confirmation-software' },
        ],
        // Three compounding workflows broken out for transparency in the
        // tooltip. Sum = +12% total close lift — conservative vs the
        // 30-50% industry no-show reduction × cancellation recovery layer.
        //
        // Hidden assumptions (roughly cancel out):
        //   - Not all leads book an appointment (~50% book rate)
        //     → math OVERSTATES the lift on raw leads
        //   - Most deals need 2-3 appointments, not 1
        //     → math UNDERSTATES the value (more no-show risk per deal)
        //   - Rep no-shows are also saved by reminders (unmodeled upside)
        // Net: +12% on raw leads is roughly correct as a back-solved
        // figure. Salesperson can explain these assumptions on the call
        // if pressed; tooltip stays clean.
        closeRateLiftPct: 12,
        closeRateLiftBreakdown: [
          { label: 'Confirmation flow', pct: 5, hint: 'catches bad numbers + double-bookings via 1=confirm / 2=cancel SMS' },
          { label: 'No-show recovery', pct: 4, hint: 'AI rebooks within minutes — ~30% rebook rate on no-shows' },
          { label: 'Cancellation re-engagement', pct: 3, hint: 'auto-suggests next slot — ~40% of cancellations rebook' },
        ],
        estBuildHoursMin: 4,
        estBuildHoursMax: 6,
        title: 'Appointment automation',
        description: 'Confirmation + reminder + no-show recovery flows via SMS + email. Catches no-shows, recovers cancellations, rebooks within minutes.',
        bullets: [
          'Confirmation request (1=confirm, 2=cancel, 3=reschedule)',
          'Pre-show reminders at -3 days and -1 day',
          'No-show recovery — AI follows up in minutes with next slots',
          'Cancellation auto-reschedule + invalid-number flagging',
        ],
        estHoursPerWeek: 0.25,
        laborUnit: 'per_lead',
        industryAverages: {
          trafficLift: '30-50% no-show reduction typical, up to 60-90% (SmartSMS, Apptoto)',
        },
      },
      {
        key: 'sales-deal-close',
        revenueSources: [
          { label: 'Focus Digital 2025 — order bumps lift AOV up to 20%, one-click upsells up to 41%', url: 'https://focus-digital.co/average-upsell-conversion-rate-2025-report/' },
          { label: 'getwpfunnels — post-purchase upsells convert at ~15% on average', url: 'https://getwpfunnels.com/use-one-click-upsell/' },
        ],
        // Conservative +5% of deal value captured as upsell. Real benchmarks:
        // e-commerce one-click upsells capture 5-20% AOV lift, B2B services
        // typically 3-10% (more negotiation, less impulse). 5% sits at the
        // floor of B2B range — easy to overdeliver. Mechanism: optional
        // add-ons surfaced at the invoice page right when buyer is in
        // commit mode ("3 extra calls for $500", "rush delivery for $300").
        upsellPctOfDeal: 5,
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'Contracts + proposals + invoices',
        description: 'Verbal yes → AI proposal → contract → e-sign → invoice w/ optional upsells → paid → auto-kickoff.',
        bullets: [
          'AI-drafted proposal + contract from sales-call transcript',
          'Invoice surfaces optional upsells (add-ons, rush, extras)',
          'E-sign + payment + auto-kickoff handoff',
        ],
        estHoursPerWeek: 0.5,
        laborUnit: 'per_lead',
        industryAverages: {
          conversion: '5-20% AOV lift one-click upsells (e-com), 3-10% B2B services',
        },
      },
    ],
  },

  // ── Fulfillment ─────────────────────────────────────────────────
  {
    key: 'fulfillment',
    title: 'Fulfillment',
    tagline: 'Sign → delivered → renewed without dropped balls',
    shortCode: 'FU',
    color: 'cyan',
    haveCriteria: 'Automated kickoff + ongoing client comms + portal',
    partialCriteria: 'Some pieces automated, others manual',
    missingCriteria: 'Ad-hoc, different every client',
    subFlows: [
      {
        key: 'fu-kickoff-flow',
        estBuildHoursMin: 4,
        estBuildHoursMax: 10,
        title: 'Onboarding',
        description: 'Sign → instant kickoff inside 24 hours.',
        bullets: [
          'Slack/email invite + welcome',
          'Passwords shared securely',
          'PM board auto-built',
          'Kickoff call scheduled',
        ],
        estHoursPerWeek: 1.5,
        laborUnit: 'per_client',
      },
      {
        key: 'fu-asset-collection',
        revenueSources: [
          { label: 'Focus Digital 2025 — order bumps lift AOV up to 20% via low-friction add-ons', url: 'https://focus-digital.co/average-upsell-conversion-rate-2025-report/' },
          { label: 'Jono\'s prior agency — onboarding + portal upsells = ~10% of revenue combined', url: '#case-study' },
        ],
        // Conservative +3% deal-value capture at onboarding. Mechanism:
        // while client fills out asset/access forms, surface optional
        // add-ons ("add logo refresh $500", "add brand voice doc $300").
        // One-shot moment — smaller capture than the ongoing portal store.
        // Pairs with fu-client-portal (~7%); combined = ~10% which matches
        // Jono's prior-business benchmark.
        upsellPctOfDeal: 3,
        estBuildHoursMin: 2,
        estBuildHoursMax: 10,
        title: 'Asset & access collection',
        description: 'Onboarding forms collect brand assets, logins, access — surface optional upsells while they\'re in commit mode.',
        bullets: [
          'Brand assets + logins requested',
          'Tracks what\'s missing',
          'Optional upsells inside form (one-shot moment)',
        ],
        estHoursPerWeek: 1,
        laborUnit: 'per_client',
        industryAverages: {
          conversion: '5-20% AOV lift one-click upsells, ~10% combined from onboarding + portal (Jono\'s prior agency)',
        },
      },
      {
        key: 'fu-client-portal',
        revenueSources: [
          { label: 'Focus Digital 2025 — post-purchase upsells average 15% conversion', url: 'https://focus-digital.co/average-upsell-conversion-rate-2025-report/' },
          { label: 'Jono\'s prior agency — onboarding + portal upsells = ~10% of revenue combined', url: '#case-study' },
        ],
        // Conservative +7% deal-value capture from the ongoing portal store.
        // Mechanism: self-serve hub where clients see deliverables AND can
        // buy add-ons in 1 click anytime during the engagement. Bigger
        // capture than asset-collection (3%) because it's persistent —
        // multiple touchpoints throughout the project. Combined with
        // fu-asset-collection = ~10%, matching Jono's prior-business data.
        upsellPctOfDeal: 7,
        estBuildHoursMin: 6,
        estBuildHoursMax: 20,
        title: 'Client portal + upsell store',
        description: 'Self-serve hub where clients track work and buy add-ons throughout the engagement.',
        bullets: [
          'Deliverables + project status',
          'Upsell store — buy add-ons in 1 click',
          'Invoices, recordings, asset library',
          'Reviews + testimonials surfaced',
        ],
        estHoursPerWeek: 5,
      },
      {
        key: 'fu-status-updates',
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'Weekly status + milestone updates',
        description: 'Auto-sent client updates so they always know what\'s shipping.',
        bullets: [
          'Weekly status email/Slack',
          'Milestone reached → auto-notify',
          'Risks/blockers flagged early',
        ],
        estHoursPerWeek: 0.5,
        laborUnit: 'per_client',
      },
      {
        key: 'fu-revisions',
        estBuildHoursMin: 4,
        estBuildHoursMax: 8,
        title: 'Revisions + change requests',
        description: 'Client revision requests routed, tracked, and delivered without dropped balls.',
        bullets: [
          'Request via portal or email',
          'Auto-routed to right team member',
          'Status tracked end-to-end',
          'Delivery confirmation sent',
        ],
        estHoursPerWeek: 0.5,
        laborUnit: 'per_client',
      },
      {
        key: 'fu-feedback-reviews',
        estBuildHoursMin: 2,
        estBuildHoursMax: 8,
        title: 'Feedback + reviews',
        description: 'Project end → feedback request → public review or founder save.',
        bullets: [
          'Auto-request feedback at milestone',
          '4-5 stars → public review ask',
          'Negative → routed to founder',
          'Reviews fed into marketing',
        ],
        estHoursPerWeek: 0.25,
        laborUnit: 'per_client',
      },
    ],
  },

  // ── Operations ──────────────────────────────────────────────────
  {
    key: 'operations',
    title: 'Operations',
    tagline: 'Quoting, invoicing, and the back office',
    shortCode: 'OP',
    color: 'amber',
    haveCriteria: 'Quotes/invoices automated, project management connected',
    partialCriteria: 'Some pieces automated, others manual (quoting often manual)',
    missingCriteria: 'Founder is the bottleneck for quotes, invoices, scheduling',
    subFlows: [
      {
        key: 'ops-brain',
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'Operations Brain',
        description: 'SOP + knowledge memory powering every other ops sub-flow.',
        bullets: [
          'SOPs auto-synced from Docs',
          'Past decisions stored + searchable',
          'Powers chatbot, inbox, document AI',
          'Learns from approved corrections',
        ],
        estHoursPerWeek: 1,
      },
      {
        key: 'ops-chatbot',
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'AI team chatbot',
        description: 'Slack-native chatbot the team queries for SOPs, client data, decisions.',
        bullets: [
          '"Ask the brain" in Slack or portal',
          'Pulls SOPs + past decisions',
          'Looks up client/project data',
          'Cuts "where do I find X" pings',
        ],
        estHoursPerWeek: 3,
      },
      {
        key: 'ops-inbox',
        estBuildHoursMin: 2,
        estBuildHoursMax: 6,
        title: 'Inbox + support triage',
        description: 'Gmail and support questions triaged, drafted, and routed automatically.',
        bullets: [
          'Inbox triaged + categorized',
          'Drafts written for review',
          'Support FAQs auto-answered',
          'Escalations routed to right person',
        ],
        estHoursPerWeek: 1.25,
      },
      {
        key: 'ops-meeting-actions',
        estBuildHoursMin: 1,
        estBuildHoursMax: 3,
        title: 'Meeting → tasks',
        description: 'AI watches Granola/Fathom, extracts actions, creates tasks.',
        bullets: [
          'Auto-extract action items',
          'Owners + due dates assigned',
          'Pushed to PM tool',
        ],
        estHoursPerWeek: 0.5,
        laborUnit: 'per_client',
      },
      {
        key: 'ops-documents',
        estBuildHoursMin: 2,
        estBuildHoursMax: 5,
        title: 'Intelligent document processing',
        description: 'Contracts, PDFs, forms in → extracted, routed, filed.',
        bullets: [
          'Auto-extract key fields',
          'Routed to right team/folder',
          'Stored against client record',
        ],
        estHoursPerWeek: 0.5,
        laborUnit: 'per_client',
      },
      {
        key: 'ops-ar',
        revenueSources: [
          { label: 'Gaviti — automated dunning: 50% fewer late receivables, 30% lower DSO', url: 'https://gaviti.com/best-dunning-management-software-solutions/' },
          { label: 'Paystand — dunning automation reduces late payments + improves cash flow', url: 'https://www.paystand.com/blog/dunning-letter' },
          { label: 'Upflow case study — Lattice achieved 99% recovery rate via workflow automation', url: 'https://blog.crsoftware.com/9-top-debt-collection-software-for-ar-teams' },
        ],
        // Conservative +1% of monthly billing recovered. Real math: SMBs
        // typically have 5-15% of revenue in late/aged receivables, of
        // which 30-50% is recoverable with good automation (Gaviti shows
        // 50% fewer late receivables). So real range = 1.5-7.5% of total
        // billing. We pitch 1% as the absolute floor — easy to overdeliver,
        // especially for service businesses with chronic late-payment issues.
        arRecoveryPct: 1,
        estBuildHoursMin: 2,
        estBuildHoursMax: 4,
        title: 'AR collection',
        description: 'Auto-chase unpaid invoices via email + SMS at 7/14/21 days. Auto-mark paid in QBO. Escalate stuck invoices to humans.',
        bullets: [
          'Auto-reminders at 7/14/21 days past due',
          'Paid → marked in QBO automatically',
          'Escalations routed to AR for stuck cases',
        ],
        estHoursPerWeek: 0.5,
        laborUnit: 'per_client',
        industryAverages: {
          conversion: '50% fewer late receivables, 30% lower DSO (Gaviti); 1.5-7.5% of total billing typical',
        },
      },
    ],
  },

  // ── Recruitment ────────────────────────────────────────────────
  {
    key: 'recruitment',
    title: 'Recruitment',
    tagline: 'Hire faster, screen smarter',
    shortCode: 'RE',
    color: 'orange',
    haveCriteria: 'ATS connected with screening automation and async interview scheduling',
    partialCriteria: 'Job posts up but manual screening',
    missingCriteria: 'No active hiring or fully manual process',
    roiContextInputs: ['candidatesPerMonth', 'interviewsPerMonth'],
    subFlows: [
      {
        key: 'rec-async-interviews',
        estBuildHoursMin: 8,
        estBuildHoursMax: 10,
        title: 'Async video interviews',
        description: 'Custom platform — candidates record interviews online.',
        bullets: [
          'Send role-specific questions',
          'Candidate records on schedule',
          'AI scores responses against rubric',
        ],
        estHoursPerWeek: 0.5,
        laborUnit: 'per_interview',
      },
      {
        key: 'rec-automation',
        estBuildHoursMin: 8,
        estBuildHoursMax: 10,
        title: 'Recruitment automation',
        description: 'Full hiring pipeline: post → apply → screen → test → interview → hire.',
        bullets: [
          'AI drafts JDs + posts to LinkedIn page',
          'Applicants auto-loaded into Sheet/ATS',
          'Resume screen + skill test stages',
          'Hire → onboarding + training handoff',
        ],
        estHoursPerWeek: 0.25,
        laborUnit: 'per_candidate',
      },
    ],
  },

  // ── Bookkeeping ─────────────────────────────────────────────────
  {
    key: 'bookkeeping',
    title: 'Bookkeeping',
    tagline: 'Numbers stay clean without a bookkeeper',
    shortCode: 'BK',
    color: 'lime',
    haveCriteria: 'Automated reconciliation + categorization + monthly P&L',
    partialCriteria: 'QuickBooks/Xero connected but manual categorization',
    missingCriteria: 'Bookkeeper does it manually or it\'s behind',
    subFlows: [
      {
        key: 'bk-brain',
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'Bookkeeping Brain',
        description: 'Rule memory + categorization logic that gets smarter every month.',
        bullets: [
          'Stores categorization rules + prior approvals',
          'Client/property/vendor mapping',
          'Approved corrections promoted to rules',
        ],
        estHoursPerWeek: 1,
      },
      {
        key: 'bk-categorization',
        estBuildHoursMin: 6,
        estBuildHoursMax: 10,
        title: 'AI transaction categorization',
        description: 'Daily bank feed coded automatically; exceptions escalated for 1-click approval.',
        bullets: [
          'Hits Brain rules first',
          'TBDs flagged with decision tree',
          'Recurring loans split-coded automatically',
        ],
        estHoursPerWeek: 2,
      },
      {
        key: 'bk-receipts',
        estBuildHoursMin: 2,
        estBuildHoursMax: 10,
        title: 'Receipt capture & matching',
        description: 'Forward receipts to inbox → matched to bank feed and attached in QBO.',
        bullets: [
          'Email-forward inbox (or Gmail OAuth)',
          'Auto-extract vendor + amount',
          '±5-day match to bank transaction',
        ],
        estHoursPerWeek: 1.25,
      },
      {
        key: 'bk-month-end',
        estBuildHoursMin: 8,
        estBuildHoursMax: 10,
        title: 'Month-end close + statements',
        description: 'Batched questions, reconciliation, branded P&L + balance sheet delivered.',
        bullets: [
          'TBD questions emailed in one batch',
          'Each account reconciled vs statement',
          'P&L + BS auto-generated when locked',
          'Branded export to client portal',
        ],
        estHoursPerWeek: 1.15,
      },
    ],
  },

  // ── Analytics ───────────────────────────────────────────────────
  {
    key: 'analytics',
    title: 'Analytics',
    tagline: 'One dashboard for the whole business',
    shortCode: 'AN',
    color: 'indigo',
    haveCriteria: 'Cross-functional dashboard pulling from every system',
    partialCriteria: 'Tools installed (GA, PostHog) but siloed per channel',
    missingCriteria: 'No tracking or fragmented across silos',
    subFlows: [
      {
        key: 'an-intelligence-center',
        estBuildHoursMin: 8,
        estBuildHoursMax: 10,
        title: 'Business intelligence center',
        description: 'One dashboard pulling from every system in your business.',
        bullets: [
          'Marketing, sales, fulfillment unified',
          'Team performance + reviews + recruitment',
          'Bookkeeping + financial KPIs',
          'Anomaly alerts + weekly digest',
        ],
        estHoursPerWeek: 4,
      },
    ],
  },
]

export function getSystemByKey(key: SystemKey): BusinessSystem | undefined {
  return SYSTEMS.find((s) => s.key === key)
}
