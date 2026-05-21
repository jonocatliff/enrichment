import type { EnrichmentData } from '../supabase'
import type { SystemKey, SystemStatus } from './library'

export type SystemDiagnosis = {
  status: SystemStatus
  /** One-line explanation of why this status was picked */
  reason: string
}

/**
 * Diagnose all 10 systems against the lead's enrichment data.
 * Returns a record keyed by system key.
 *
 * Status meanings:
 * - 'have': they're doing this well; minimal upsell here
 * - 'partial': they have some pieces but key automations are missing
 * - 'missing': no signal at all → biggest opportunity
 * - 'unknown': not enough data to tell (e.g., enrichment didn't run)
 */
export function diagnoseAllSystems(
  enrichment: EnrichmentData,
): Record<SystemKey, SystemDiagnosis> {
  return {
    seo: diagnoseSeo(enrichment),
    paid_ads: diagnosePaidAds(enrichment),
    social_media: diagnoseSocialMedia(enrichment),
    cold_email: diagnoseColdEmail(enrichment),
    inbound_email: diagnoseInboundEmail(enrichment),
    third_party_leads: diagnoseThirdPartyLeads(enrichment),
    sales: diagnoseSales(enrichment),
    fulfillment: diagnoseFulfillment(enrichment),
    operations: diagnoseOperations(enrichment),
    recruitment: diagnoseRecruitment(enrichment),
    bookkeeping: diagnoseBookkeeping(enrichment),
    analytics: diagnoseAnalytics(enrichment),
  }
}

// ── Inbound Email ──────────────────────────────────────────────
function diagnoseInboundEmail(e: EnrichmentData): SystemDiagnosis {
  const newsletter = e.newsletter
  const infra = e.emailInfra
  const hasSignup = newsletter?.hasSignupForm
  const hasMagnet = newsletter?.leadMagnet
  const platform = newsletter?.platform

  // Klaviyo / Mailchimp / etc may show up in either:
  //   - emailInfra.marketingEmailTools (SPF/MX-based)
  //   - techSignatures.byCategory.marketing (HTML script-based)
  // Merge both, then filter for known email-marketing names so we don't
  // mis-classify ad pixels (Meta/Google) as inbound email.
  const fromInfra = infra?.marketingEmailTools || []
  const fromSig = e.techSignatures?.byCategory?.['marketing'] || []
  const EMAIL_TOOLS = /^(Klaviyo|Mailchimp|ConvertKit|Beehiiv|Substack|Drip|Omnisend|Postscript|ActiveCampaign|HubSpot|Brevo|Sendinblue|Constant Contact|MailerLite|Iterable|Customer\.io|Braze)$/i
  const detectedEmailTools = Array.from(
    new Set([...fromInfra, ...fromSig.filter((t) => EMAIL_TOOLS.test(t))]),
  )
  const tool = detectedEmailTools[0] || platform

  // Have it: paid email tool detected — they're running inbound email.
  // (Klaviyo/Mailchimp/etc aren't free; e-com checkout is the signup form.)
  if (detectedEmailTools.length > 0) {
    return {
      status: 'have',
      reason: `${detectedEmailTools[0]} detected — actively collecting and nurturing.`,
    }
  }
  // Partial: signup form + platform but no paid marketing tool
  if (hasSignup && platform) {
    return {
      status: 'partial',
      reason: `Newsletter signup + ${platform}${hasMagnet ? '' : ' but no lead magnet'}.`,
    }
  }
  if (hasSignup) {
    return { status: 'partial', reason: 'Signup form found but no nurture infrastructure detected.' }
  }
  if (platform) {
    return {
      status: 'partial',
      reason: `${platform} detected but no signup form found on the marketing site.`,
    }
  }
  void tool
  return {
    status: 'missing',
    reason: 'No newsletter signup or lead magnet on the site.',
  }
}

// ── Third-Party Lead Gen ──────────────────────────────────────
function diagnoseThirdPartyLeads(_e: EnrichmentData): SystemDiagnosis {
  // Hard to detect from public website. Always ask.
  return {
    status: 'unknown',
    reason: 'Internal — ask if they use Bark, Thumbtack, marketplaces, referrals.',
  }
}

// ── SEO ────────────────────────────────────────────────────────
function diagnoseSeo(e: EnrichmentData): SystemDiagnosis {
  const seo = e.seo
  if (!seo) return { status: 'unknown', reason: 'No SEO data available yet.' }
  const traffic = seo.organicTraffic ?? 0
  const keywords = seo.organicKeywords ?? 0
  // Have it: real organic engine running.
  if (traffic >= 5000 && keywords >= 100) {
    return {
      status: 'have',
      reason: `~${traffic.toLocaleString()} monthly visits, ${keywords} ranking keywords.`,
    }
  }
  // Partial: meaningful traffic — not just a few stray brand searches.
  if (traffic >= 500 && keywords >= 25) {
    return {
      status: 'partial',
      reason: `${traffic.toLocaleString()} visits, ${keywords} keywords — early but real.`,
    }
  }
  return {
    status: 'missing',
    reason: 'Negligible organic traffic — big opportunity.',
  }
}

// ── Paid Ads ───────────────────────────────────────────────────
function diagnosePaidAds(e: EnrichmentData): SystemDiagnosis {
  // isRunning flag from scrapers is flaky — fall back to recentAds presence.
  const fb = !!(e.fbAds?.isRunning || (e.fbAds?.recentAds?.length ?? 0) > 0)
  const google = !!(e.googleAds?.isRunning || (e.googleAds?.recentAds?.length ?? 0) > 0)
  // If they're running ads on EITHER channel, treat the system as active.
  // Multi-channel coverage is a build conversation, not a status downgrade.
  if (fb && google) {
    return { status: 'have', reason: 'Running ads on both Meta and Google.' }
  }
  if (fb || google) {
    return {
      status: 'have',
      reason: `Running ${fb ? 'Meta' : 'Google'} ads (the other channel is an upsell).`,
    }
  }
  // If we don't have ad data at all, mark as unknown
  if (e.fbAds === undefined && e.googleAds === undefined) {
    return { status: 'unknown', reason: 'Ads data not yet available.' }
  }
  return { status: 'missing', reason: 'No active paid ads on Meta or Google.' }
}

// ── Social Media ───────────────────────────────────────────────
function diagnoseSocialMedia(e: EnrichmentData): SystemDiagnosis {
  const handles = e.socialHandles || {}
  const platforms = ['tiktok', 'instagram', 'x', 'linkedin', 'youtube'] as const
  const present = platforms.filter((p) => handles[p as keyof typeof handles])
  if (present.length === 0) {
    return { status: 'missing', reason: 'No social presence detected on the website.' }
  }

  const youtubeSubs = e.youtube?.subscriberCount ?? 0
  const instaFollowers = e.instagram?.followerCount ?? 0
  const tiktokFollowers = e.tiktok?.followerCount ?? 0
  const xFollowers = e.x?.followerCount ?? 0
  const linkedinFollowers = e.linkedin?.followerCount ?? 0
  const totalReach = youtubeSubs + instaFollowers + tiktokFollowers + xFollowers + linkedinFollowers
  const topReach = Math.max(youtubeSubs, instaFollowers, tiktokFollowers, xFollowers, linkedinFollowers)

  // Have it: 3+ platforms AND meaningful combined reach.
  if (present.length >= 3 && totalReach >= 5000) {
    return {
      status: 'have',
      reason: `Active on ${present.length} platforms, ${formatBig(totalReach)} combined reach.`,
    }
  }
  // Partial: at least one platform with real audience (1K+ on best channel)
  // OR 2+ platforms with 2K combined.
  if (topReach >= 1000 || (present.length >= 2 && totalReach >= 2000)) {
    return {
      status: 'partial',
      reason: `On ${present.length} platform${present.length === 1 ? '' : 's'}, ${formatBig(totalReach)} reach — early but real.`,
    }
  }
  // Linked profiles but no audience — counts as not active for sales purposes.
  return {
    status: 'missing',
    reason: `${present.length} profile${present.length === 1 ? '' : 's'} linked but audience is negligible.`,
  }
}

// ── Cold Email ─────────────────────────────────────────────────
function diagnoseColdEmail(e: EnrichmentData): SystemDiagnosis {
  const infra = e.emailInfra
  if (!infra) return { status: 'unknown', reason: 'Email infrastructure not yet checked.' }
  if (infra.isRunningColdEmail && (infra.coldEmailTools?.length || 0) >= 2) {
    return {
      status: 'have',
      reason: `Running ${infra.coldEmailTools!.join(' + ')} at scale.`,
    }
  }
  if (infra.isRunningColdEmail) {
    return {
      status: 'partial',
      reason: `Using ${infra.coldEmailTools![0]} but no multi-tool sophistication.`,
    }
  }
  return {
    status: 'missing',
    reason: 'No cold email infrastructure detected — big outbound gap.',
  }
}

// ── Sales ──────────────────────────────────────────────────────
function diagnoseSales(e: EnrichmentData): SystemDiagnosis {
  const newsletter = e.newsletter
  const tech = e.techStack
  const sig = e.techSignatures?.byCategory || {}
  const integrations = newsletter?.formIntegrations || []

  // CRMs from any source — techStack, techSignatures, form integrations.
  const crmSources = Array.from(
    new Set([
      ...(tech?.crm || []),
      ...(sig.crm || []),
      ...integrations.filter((i) =>
        /GoHighLevel|HubSpot|Salesforce|Pipedrive|Zoho|ActiveCampaign|Close|Copper/i.test(i),
      ),
    ]),
  )
  const hasCrm = crmSources.length > 0

  // Other sales infrastructure — chatbot, scheduler.
  const liveChat = sig.liveChat || []
  const scheduling = sig.scheduling || []

  const hasContactForm = newsletter?.hasContactForm
  const customBackend = newsletter?.customBackend

  // Have it: CRM detected (paid tool = they're using it).
  if (hasCrm) {
    return {
      status: 'have',
      reason: `${crmSources[0]} detected — leads flowing through a CRM.`,
    }
  }
  // Partial: chatbot or scheduler present, even if no CRM detected.
  if (liveChat.length > 0 && scheduling.length > 0) {
    return {
      status: 'partial',
      reason: `${liveChat[0]} + ${scheduling[0]} detected — partial sales stack.`,
    }
  }
  if (liveChat.length > 0) {
    return {
      status: 'partial',
      reason: `${liveChat[0]} chat detected but no CRM behind it.`,
    }
  }
  if (scheduling.length > 0) {
    return {
      status: 'partial',
      reason: `${scheduling[0]} scheduler detected but no CRM.`,
    }
  }
  // Custom backend without CRM = manual lead handling.
  if (hasContactForm && customBackend) {
    return {
      status: 'missing',
      reason: 'Contact form posts to custom backend — manual lead handling. Speed-to-lead leak.',
    }
  }
  if (hasContactForm) {
    return {
      status: 'partial',
      reason: 'Contact form exists but no CRM or follow-up infrastructure detected.',
    }
  }
  return { status: 'missing', reason: 'No CRM, chatbot, or contact form detected.' }
}

// ── Fulfillment ────────────────────────────────────────────────
function diagnoseFulfillment(_e: EnrichmentData): SystemDiagnosis {
  // Fulfillment is internal — we can rarely detect it from public data.
  // Default to 'unknown' until proven otherwise. On the call, ask.
  return {
    status: 'unknown',
    reason: 'Internal process — requires asking on the call.',
  }
}

// ── Operations ─────────────────────────────────────────────────
function diagnoseOperations(e: EnrichmentData): SystemDiagnosis {
  const tech = e.techStack
  const opsTools = ['Asana', 'Linear', 'Notion', 'ClickUp', 'Monday', 'Airtable']
  const hasOpsTool = (tech?.other || []).some((t) => opsTools.includes(t))

  if (hasOpsTool) {
    return { status: 'partial', reason: 'PM tool detected but automation depth unclear.' }
  }
  return {
    status: 'unknown',
    reason: 'Internal process — requires asking on the call.',
  }
}

// ── Recruitment ────────────────────────────────────────────────
function diagnoseRecruitment(e: EnrichmentData): SystemDiagnosis {
  const hiring = e.hiring
  const linkedinJobs = e.linkedinJobs?.totalJobs ?? 0
  const websiteRoles = hiring?.openRoles?.length ?? 0
  const totalRoles = Math.max(linkedinJobs, websiteRoles)
  const ats = e.techSignatures?.byCategory?.['ats'] || []

  if (totalRoles > 0 && ats.length > 0) {
    return {
      status: 'have',
      reason: `${totalRoles} open role${totalRoles === 1 ? '' : 's'} + ${ats[0]} ATS detected.`,
    }
  }
  if (totalRoles > 0 || ats.length > 0) {
    return {
      status: 'partial',
      reason: totalRoles > 0
        ? `Hiring ${totalRoles} role${totalRoles === 1 ? '' : 's'}, no ATS detected.`
        : `${ats[0]} ATS detected but no open roles found.`,
    }
  }
  return {
    status: 'missing',
    reason: 'No open roles or ATS detected — likely not hiring or hires manually.',
  }
}

// ── Bookkeeping ────────────────────────────────────────────────
function diagnoseBookkeeping(e: EnrichmentData): SystemDiagnosis {
  const tech = e.techStack
  const bkTools = ['QuickBooks', 'Xero', 'Wave', 'FreshBooks']
  const hasBkTool = (tech?.other || []).some((t) => bkTools.includes(t))
  if (hasBkTool) {
    return { status: 'partial', reason: 'Bookkeeping software detected but automation unclear.' }
  }
  return {
    status: 'unknown',
    reason: 'Internal process — requires asking on the call.',
  }
}

// ── Analytics ──────────────────────────────────────────────────
function diagnoseAnalytics(e: EnrichmentData): SystemDiagnosis {
  // Pull from BOTH sources — AI techStack and signature-based detection.
  const fromStack = e.techStack?.analytics || []
  const fromSignatures = e.techSignatures?.byCategory?.['analytics'] || []
  const merged = Array.from(new Set([...fromStack, ...fromSignatures]))

  if (merged.length >= 3) {
    return {
      status: 'have',
      reason: `${merged.length} analytics tools wired in (${merged.slice(0, 3).join(', ')}…).`,
    }
  }
  if (merged.length > 0) {
    return {
      status: 'partial',
      reason: `${merged.length} analytics tool${merged.length === 1 ? '' : 's'} detected (${merged.slice(0, 2).join(', ')}) — likely no unified reporting.`,
    }
  }
  return { status: 'missing', reason: 'No analytics tracking detected on the site.' }
}

// ── Optimization score ─────────────────────────────────────────
// Compute overall optimization % from the diagnoses.
// have = 100%, partial = 50%, missing = 0%, unknown = excluded.

export type OptimizationScore = {
  /** 0-100 */
  score: number
  /** Total systems we could diagnose (excludes 'unknown') */
  totalDiagnosed: number
  /** Tier: 'critical' | 'low' | 'mid' | 'high' */
  tier: 'critical' | 'low' | 'mid' | 'high'
  /** One-line headline for the call */
  headline: string
}

export function computeOptimizationScore(
  diagnoses: Record<string, SystemDiagnosis>,
): OptimizationScore {
  const items = Object.values(diagnoses).filter((d) => d.status !== 'unknown')
  const totalDiagnosed = items.length
  if (totalDiagnosed === 0) {
    return {
      score: 0,
      totalDiagnosed: 0,
      tier: 'critical',
      headline: 'Not enough data to score yet — enrichment may still be running.',
    }
  }
  const weights = { have: 1, partial: 0.5, missing: 0 }
  const sum = items.reduce(
    (acc, d) => acc + weights[d.status as keyof typeof weights],
    0,
  )
  const score = Math.round((sum / totalDiagnosed) * 100)

  let tier: OptimizationScore['tier']
  let headline: string
  if (score < 30) {
    tier = 'critical'
    headline = 'Massive room to optimize — most systems are leaking or missing.'
  } else if (score < 55) {
    tier = 'low'
    headline = 'Plenty of leaks. The right 2-3 builds would 2-3x output.'
  } else if (score < 75) {
    tier = 'mid'
    headline = 'Solid foundation. A few high-leverage builds would compound results.'
  } else {
    tier = 'high'
    headline = 'Already running tight. Optimization here is incremental, not transformative.'
  }

  return { score, totalDiagnosed, tier, headline }
}

// ── helpers ────────────────────────────────────────────────────
function formatBig(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}
