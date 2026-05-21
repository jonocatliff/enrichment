// Deterministic tech-stack detection via raw HTML signature matching.
// Far more reliable + cheaper than LLM analysis. Run alongside analyze-html
// and merge the results — signatures are authoritative; LLM fills gaps.

export type DetectedTool = {
  name: string
  category:
    | 'crm'
    | 'marketing'
    | 'analytics'
    | 'liveChat'
    | 'scheduling'
    | 'forms'
    | 'cms'
    | 'ecommerce'
    | 'payment'
    | 'support'
    | 'ats'
    | 'automation'
  // Whether this tool is a meaningful AI-automation surface (i.e. something
  // we'd actually build automations between, vs a passive analytics pixel).
  automationRelevant: boolean
}

// Signature-based detectors. Each entry: { tool, signatures: [string|RegExp] }.
// Match is OR across signatures; first match wins per tool.
type SignatureEntry = DetectedTool & { signatures: Array<string | RegExp> }

const SIGNATURES: SignatureEntry[] = [
  // ── CRM ────────────────────────────────────────────────────────
  {
    name: 'HubSpot',
    category: 'crm',
    automationRelevant: true,
    signatures: ['js.hs-scripts.com', 'js.hubspot.com', 'hs-analytics.net', '_hsq', 'hsforms.net'],
  },
  {
    name: 'Salesforce',
    category: 'crm',
    automationRelevant: true,
    signatures: ['pardot.com', 'webto.salesforce.com', 'force.com', 'salesforceliveagent', 'salesforce.com/embeddedservice'],
  },
  {
    name: 'Pipedrive',
    category: 'crm',
    automationRelevant: true,
    signatures: ['leadbooster-chat.pipedrive.com', 'pipedrive.com'],
  },
  {
    name: 'Zoho CRM',
    category: 'crm',
    automationRelevant: true,
    signatures: ['salesiq.zohopublic.com', 'zoho.com/crm', 'crm.zoho.com'],
  },
  {
    name: 'ActiveCampaign',
    category: 'crm',
    automationRelevant: true,
    signatures: ['trackcmp.net', 'activehosted.com'],
  },
  {
    name: 'Close.com',
    category: 'crm',
    automationRelevant: true,
    signatures: ['close.com/integrations', 'close.io'],
  },
  {
    name: 'GoHighLevel',
    category: 'crm',
    automationRelevant: true,
    signatures: ['gohighlevel.com', 'msgsndr.com', 'leadconnectorhq.com'],
  },

  // ── MARKETING / EMAIL ──────────────────────────────────────────
  {
    name: 'Klaviyo',
    category: 'marketing',
    automationRelevant: true,
    signatures: ['static.klaviyo.com', 'klaviyo.com/onsite', 'a.klaviyo.com'],
  },
  {
    name: 'Mailchimp',
    category: 'marketing',
    automationRelevant: true,
    signatures: ['list-manage.com', 'mailchimp.com', 'chimpstatic.com'],
  },
  {
    name: 'ConvertKit',
    category: 'marketing',
    automationRelevant: true,
    signatures: ['convertkit.com', 'ck.page', 'kit.com'],
  },
  {
    name: 'Beehiiv',
    category: 'marketing',
    automationRelevant: true,
    signatures: ['beehiiv.com', 'embeds.beehiiv.com'],
  },
  {
    name: 'Substack',
    category: 'marketing',
    automationRelevant: true,
    signatures: ['substack.com', 'substackcdn.com'],
  },
  {
    name: 'Customer.io',
    category: 'marketing',
    automationRelevant: true,
    signatures: ['customer.io', 'track.customer.io'],
  },

  // ── LIVE CHAT / SUPPORT (HUGE AI agent opportunity) ────────────
  {
    name: 'Intercom',
    category: 'liveChat',
    automationRelevant: true,
    signatures: ['intercomSettings', 'widget.intercom.io', 'intercomcdn.com'],
  },
  {
    name: 'Drift',
    category: 'liveChat',
    automationRelevant: true,
    signatures: ['js.driftt.com', 'drift.com/widget', 'driftt.com'],
  },
  {
    name: 'Zendesk',
    category: 'support',
    automationRelevant: true,
    signatures: ['static.zdassets.com', 'zendesk.com/embeddable', 'zopim.com'],
  },
  {
    name: 'Crisp',
    category: 'liveChat',
    automationRelevant: true,
    signatures: ['client.crisp.chat', 'crisp.chat'],
  },
  {
    name: 'Tawk.to',
    category: 'liveChat',
    automationRelevant: true,
    signatures: ['embed.tawk.to', 'tawk.to'],
  },
  {
    name: 'Tidio',
    category: 'liveChat',
    automationRelevant: true,
    signatures: ['code.tidio.co', 'tidio.com'],
  },
  {
    name: 'LiveChat',
    category: 'liveChat',
    automationRelevant: true,
    signatures: ['cdn.livechatinc.com', 'livechatinc.com'],
  },
  {
    name: 'Freshchat',
    category: 'liveChat',
    automationRelevant: true,
    signatures: ['wchat.freshchat.com', 'freshchat.com'],
  },
  {
    name: 'Gist',
    category: 'liveChat',
    automationRelevant: true,
    signatures: ['widget.getgist.com', 'getgist.com'],
  },
  {
    name: 'Help Scout',
    category: 'support',
    automationRelevant: true,
    signatures: ['beacon-v2.helpscout.net', 'helpscout.net'],
  },

  // ── SCHEDULING / BOOKING (workflow handoff) ────────────────────
  {
    name: 'Calendly',
    category: 'scheduling',
    automationRelevant: true,
    signatures: ['calendly.com', 'assets.calendly.com'],
  },
  {
    name: 'Cal.com',
    category: 'scheduling',
    automationRelevant: true,
    signatures: ['cal.com/embed', 'app.cal.com'],
  },
  {
    name: 'Acuity Scheduling',
    category: 'scheduling',
    automationRelevant: true,
    signatures: ['acuityscheduling.com', 'acuity-embed'],
  },
  {
    name: 'SavvyCal',
    category: 'scheduling',
    automationRelevant: true,
    signatures: ['savvycal.com'],
  },
  {
    name: 'Chili Piper',
    category: 'scheduling',
    automationRelevant: true,
    signatures: ['chilipiper.com', 'cdn.chilipiper.com'],
  },

  // ── FORMS ──────────────────────────────────────────────────────
  {
    name: 'Typeform',
    category: 'forms',
    automationRelevant: true,
    signatures: ['embed.typeform.com', 'typeform.com'],
  },
  {
    name: 'Tally',
    category: 'forms',
    automationRelevant: true,
    signatures: ['tally.so'],
  },
  {
    name: 'Jotform',
    category: 'forms',
    automationRelevant: true,
    signatures: ['form.jotform.com', 'jotform.com'],
  },

  // ── ECOMMERCE / PAYMENT ────────────────────────────────────────
  {
    name: 'Shopify',
    category: 'ecommerce',
    automationRelevant: true,
    signatures: ['cdn.shopify.com', 'shopify.com', 'myshopify.com'],
  },
  {
    name: 'WooCommerce',
    category: 'ecommerce',
    automationRelevant: true,
    signatures: ['woocommerce', 'wp-content/plugins/woocommerce'],
  },
  {
    name: 'Stripe',
    category: 'payment',
    automationRelevant: true,
    signatures: ['js.stripe.com', 'checkout.stripe.com'],
  },
  {
    name: 'PayPal',
    category: 'payment',
    automationRelevant: false,
    signatures: ['paypal.com/sdk', 'paypalobjects.com'],
  },

  // ── ATS / RECRUITING ───────────────────────────────────────────
  {
    name: 'Greenhouse',
    category: 'ats',
    automationRelevant: true,
    signatures: ['boards.greenhouse.io', 'greenhouse.io/embed'],
  },
  {
    name: 'Lever',
    category: 'ats',
    automationRelevant: true,
    signatures: ['jobs.lever.co', 'lever.co/postings'],
  },
  {
    name: 'Workable',
    category: 'ats',
    automationRelevant: true,
    signatures: ['apply.workable.com', 'workablehr.com'],
  },
  {
    name: 'Ashby',
    category: 'ats',
    automationRelevant: true,
    signatures: ['jobs.ashbyhq.com', 'ashbyhq.com/embed'],
  },
  {
    name: 'Recruitee',
    category: 'ats',
    automationRelevant: true,
    signatures: ['recruitee.com'],
  },
  {
    name: 'BambooHR',
    category: 'ats',
    automationRelevant: true,
    signatures: ['bamboohr.com', 'jobs.bamboohr.com'],
  },
  {
    name: 'SmartRecruiters',
    category: 'ats',
    automationRelevant: true,
    signatures: ['smartrecruiters.com'],
  },

  // ── AUTOMATION / iPaaS ─────────────────────────────────────────
  {
    name: 'Zapier',
    category: 'automation',
    automationRelevant: true,
    // Catch both embedded widgets and webhook endpoints used as form actions.
    signatures: ['zapier.com/embed', 'zapier-app', 'hooks.zapier.com'],
  },
  {
    name: 'Make.com',
    category: 'automation',
    automationRelevant: true,
    // Webhook hosts vary by region (hook.us1, hook.eu1, hook.us2 …)
    signatures: ['make.com/integrations', 'hook.eu1.make.com', 'hook.us1.make.com', 'hook.us2.make.com', 'hook.eu2.make.com', 'integromat.com'],
  },
  {
    name: 'n8n',
    category: 'automation',
    automationRelevant: true,
    // Catches:
    //   - Hosted: n8n.io, n8n.cloud
    //   - Self-hosted webhook subdomains (n8n.acme.com, automation.acme.com/n8n, etc.)
    //   - Any URL containing "n8n" — broad on purpose, false positives are rare.
    signatures: ['n8n.io', 'n8n.cloud', 'n8n.', '/n8n/', '.n8n.'],
  },
  {
    name: 'Pipedream',
    category: 'automation',
    automationRelevant: true,
    signatures: ['pipedream.com', 'm.pipedream.net'],
  },

  // ── ACCOUNTING / BOOKKEEPING ──────────────────────────────────
  // Only catches public-site signals — embeds, portal links, footers.
  // Most accounting software is internal and won't be detectable here.
  {
    name: 'QuickBooks',
    category: 'payment',
    automationRelevant: true,
    signatures: ['intuitpayments.com', 'quickbooks.intuit.com', 'qbo.intuit.com', 'connect.intuit.com', 'powered by quickbooks', 'qbo-button'],
  },
  {
    name: 'Xero',
    category: 'payment',
    automationRelevant: true,
    signatures: ['xero.com/portal', 'in.xero.com', 'invoice.xero.com', 'powered by xero', 'xero-blue-button'],
  },
  {
    name: 'FreshBooks',
    category: 'payment',
    automationRelevant: true,
    signatures: ['freshbooks.com/secure', 'my.freshbooks.com', 'freshbooks-payment'],
  },
  {
    name: 'Wave',
    category: 'payment',
    automationRelevant: true,
    signatures: ['waveapps.com/payments', 'checkout.waveapps.com'],
  },
  {
    name: 'Sage',
    category: 'payment',
    automationRelevant: true,
    signatures: ['sage.com/intacct', 'sageone.com'],
  },
  {
    name: 'Zoho Books',
    category: 'payment',
    automationRelevant: true,
    signatures: ['books.zoho.com', 'zoho.com/books'],
  },

  // ── ANALYTICS (lower-priority, not really automation triggers) ─
  {
    name: 'Google Analytics',
    category: 'analytics',
    automationRelevant: false,
    signatures: ['google-analytics.com', 'googletagmanager.com', 'gtag('],
  },
  {
    name: 'Segment',
    category: 'analytics',
    automationRelevant: true,
    signatures: ['cdn.segment.com', 'analytics.js'],
  },
  {
    name: 'Mixpanel',
    category: 'analytics',
    automationRelevant: false,
    signatures: ['cdn.mxpnl.com', 'mixpanel.com'],
  },
  {
    name: 'Hotjar',
    category: 'analytics',
    automationRelevant: false,
    signatures: ['static.hotjar.com', 'hotjar.com'],
  },
  {
    name: 'Meta Pixel',
    category: 'analytics',
    automationRelevant: false,
    signatures: ['connect.facebook.net/en_US/fbevents.js', 'fbq('],
  },
  {
    name: 'PostHog',
    category: 'analytics',
    automationRelevant: true,
    signatures: ['posthog.com', 'app.posthog.com', 'us.i.posthog.com', 'eu.i.posthog.com'],
  },
  {
    name: 'Plausible',
    category: 'analytics',
    automationRelevant: false,
    signatures: ['plausible.io/js', 'plausible.io/api/event'],
  },
  {
    name: 'Fathom',
    category: 'analytics',
    automationRelevant: false,
    signatures: ['cdn.usefathom.com', 'usefathom.com'],
  },
  {
    name: 'Amplitude',
    category: 'analytics',
    automationRelevant: true,
    signatures: ['cdn.amplitude.com', 'amplitude.com/sdk'],
  },
  {
    name: 'Heap',
    category: 'analytics',
    automationRelevant: true,
    signatures: ['cdn.heapanalytics.com', 'heap.load'],
  },
  {
    name: 'Google Search Console',
    category: 'analytics',
    automationRelevant: false,
    signatures: ['google-site-verification', 'name="google-site-verification"'],
  },
  {
    name: 'Bing Webmaster',
    category: 'analytics',
    automationRelevant: false,
    signatures: ['msvalidate.01'],
  },
  {
    name: 'TikTok Pixel',
    category: 'analytics',
    automationRelevant: false,
    signatures: ['analytics.tiktok.com', 'ttq.load'],
  },
  {
    name: 'LinkedIn Insight',
    category: 'analytics',
    automationRelevant: false,
    signatures: ['snap.licdn.com/li.lms-analytics', '_linkedin_data_partner_ids'],
  },
  {
    name: 'Pinterest Tag',
    category: 'analytics',
    automationRelevant: false,
    signatures: ['s.pinimg.com/ct/core.js', 'pintrk('],
  },

  // ── CMS ────────────────────────────────────────────────────────
  {
    name: 'WordPress',
    category: 'cms',
    automationRelevant: false,
    signatures: ['wp-content/', 'wp-includes/', 'wp-json/'],
  },
  {
    name: 'Webflow',
    category: 'cms',
    automationRelevant: false,
    signatures: ['webflow.com', 'website-files.com'],
  },
  {
    name: 'Squarespace',
    category: 'cms',
    automationRelevant: false,
    signatures: ['squarespace.com', 'static1.squarespace.com'],
  },
  {
    name: 'Wix',
    category: 'cms',
    automationRelevant: false,
    signatures: ['static.wixstatic.com', 'parastorage.com'],
  },
  {
    name: 'Framer',
    category: 'cms',
    automationRelevant: false,
    signatures: ['framerusercontent.com', 'framer.app'],
  },
  {
    name: 'Ghost',
    category: 'cms',
    automationRelevant: false,
    signatures: ['ghost.io', 'ghost.org'],
  },
]

export type TechSignaturesResult = {
  tools: DetectedTool[]
  byCategory: Record<DetectedTool['category'], string[]>
  detectedAt: string
}

export function detectTechSignatures(html: string | null | undefined): TechSignaturesResult {
  const empty: TechSignaturesResult = {
    tools: [],
    byCategory: {} as Record<DetectedTool['category'], string[]>,
    detectedAt: new Date().toISOString(),
  }
  if (!html) return empty
  const haystack = html.toLowerCase()

  const tools: DetectedTool[] = []
  for (const entry of SIGNATURES) {
    const hit = entry.signatures.some((sig) =>
      typeof sig === 'string' ? haystack.includes(sig.toLowerCase()) : sig.test(haystack),
    )
    if (hit) {
      tools.push({
        name: entry.name,
        category: entry.category,
        automationRelevant: entry.automationRelevant,
      })
    }
  }

  const byCategory: Record<DetectedTool['category'], string[]> = {
    crm: [],
    marketing: [],
    analytics: [],
    liveChat: [],
    scheduling: [],
    forms: [],
    cms: [],
    ecommerce: [],
    payment: [],
    support: [],
    ats: [],
    automation: [],
  }
  for (const t of tools) byCategory[t.category].push(t.name)

  return {
    tools,
    byCategory,
    detectedAt: new Date().toISOString(),
  }
}
