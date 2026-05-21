import Anthropic from '@anthropic-ai/sdk'
import type { TechStack, SocialHandles, NewsletterSignals } from '../supabase'

const SYSTEM_PROMPT = `You analyze the HTML of a business website and extract two things: their technology stack AND their social media handles.

Respond with ONLY a JSON object matching this schema, no prose, no markdown fencing:
{
  "techStack": {
    "hosting": [...],
    "ecommerce": [...],
    "analytics": [...],
    "marketing": [...],
    "crm": [...],
    "cms": [...],
    "payment": [...],
    "other": [...]
  },
  "socialHandles": {
    "tiktok": "...",
    "instagram": "...",
    "x": "...",
    "linkedin": "...",          // ONLY company slug from /company/<slug>, never /in/
    "linkedinPersonal": "...",  // Personal slug from /in/<slug>
    "youtube": "...",
    "facebook": "..."
  },
  "newsletter": {
    "hasSignupForm": true | false,
    "platform": "...",          // e.g. "Beehiiv", "Substack", "ConvertKit", "Mailchimp", "Klaviyo", "HubSpot", or null
    "leadMagnet": "...",        // Brief description of any free download / opt-in offer, or null
    "hasContactForm": true | false,
    "formIntegrations": ["..."], // CRM / automation tools the contact form sends to
    "customBackend": true | false  // True if forms POST to their own domain (no CRM detected)
  }
}

# Tech stack detection — be THOROUGH

Find every tool you can identify from script src, link href, meta tags, class names,
JS variable names, image domains, comments, asset URLs, iframe sources, and CSP headers.

Common signatures to ALWAYS catch:
- Google Tag Manager: "googletagmanager.com/gtm.js" or "GTM-XXXXX" → ["Google Tag Manager"]
- Google Analytics: "google-analytics.com" or "googletagmanager.com/gtag" or "G-XXXXX" or "UA-XXXXX" → ["Google Analytics"]
- PostHog: "posthog.com" or "us.i.posthog.com" or "i.posthog.com" or window.posthog → ["PostHog"]
- Hotjar: "hotjar.com" or "_hjSettings" → ["Hotjar"]
- Mixpanel: "mixpanel.com" → ["Mixpanel"]
- Segment: "cdn.segment.com" or "analytics.js" → ["Segment"]
- Meta Pixel / Facebook Pixel: "connect.facebook.net" or "fbq(" → ["Meta Pixel"]
- LinkedIn Insight: "snap.licdn.com/li.lms-analytics" → ["LinkedIn Insight Tag"]
- TikTok Pixel: "analytics.tiktok.com" → ["TikTok Pixel"]
- Stripe: "js.stripe.com" or "stripe.com/v3" → ["Stripe"]
- Shopify: "cdn.shopify.com" or "myshopify.com" → ["Shopify"]
- WooCommerce: "woocommerce" classes → ["WooCommerce"]
- WordPress: "wp-content" or "wp-includes" or generator meta tag → ["WordPress"]
- Webflow: "webflow.com" or wf-* classes → ["Webflow"]
- Next.js: "_next/static" or "__NEXT_DATA__" → ["Next.js"]
- React: "_react" or "data-reactroot" → ["React"]
- Vercel: x-vercel headers, "vercel.app" subdomains → ["Vercel"]
- Cloudflare: "cdnjs.cloudflare.com", cf-* cookies → ["Cloudflare"]
- HubSpot: "hubspot.com" or "_hsq" or "hs-scripts.com" → ["HubSpot"]
- GoHighLevel / LeadConnector: "leadconnectorhq.com" or "msgsndr.com" → ["GoHighLevel"]
- Klaviyo: "klaviyo.com" → ["Klaviyo"]
- Mailchimp: "mailchimp.com" or "list-manage.com" → ["Mailchimp"]
- ActiveCampaign: "activecampaign.com" or "activehosted.com" → ["ActiveCampaign"]
- Intercom: "intercom.io" → ["Intercom"]
- Drift: "driftt.com" → ["Drift"]
- Tidio: "tidio.com" → ["Tidio"]
- Calendly: "calendly.com" → ["Calendly"]
- Cal.com: "cal.com" → ["Cal.com"]
- Tailwind CSS: "tailwindcss" or utility class patterns → ["Tailwind CSS"]
- Framer: "framer.com" or "framerstatic.com" → ["Framer"]

If you see a signature, include it. Don't be conservative — if it's clearly there, list it.
You may include up to 8 tools per category.

# Social handles

- Look in: footer links, header links, social icon links, meta og: tags, schema.org markup
- Extract just the username/slug, not the full URL:
  - tiktok.com/@username → "username"
  - instagram.com/username → "username"
  - x.com/username or twitter.com/username → "username"
  - **linkedin.com/company/<slug>** → put in "linkedin" field (company page)
  - **linkedin.com/in/<slug>** → put in "linkedinPersonal" field (personal profile)
  - linkedin.com/company URLs and /in/ URLs are DIFFERENT. Don't put a personal slug in the "linkedin" field — it would route to the wrong place.
  - youtube.com/@handle → "@handle"
  - youtube.com/channel/UC... → "UC..."
  - facebook.com/pagename → "pagename"
- If a platform isn't found, set value to null.

# Newsletter / email capture detection

Look for:
- Email input fields with labels like "Subscribe", "Newsletter", "Get updates", "Join the list", "Free guide", "Download"
- Embedded forms from: Beehiiv, Substack, ConvertKit, Mailchimp, Klaviyo, HubSpot, Tally, Typeform, Sender, MailerLite, Brevo, Loops
- Platform signatures:
  - Beehiiv: "beehiiv.com" or "embed.beehiiv.com"
  - Substack: "substack.com" or "substackcdn.com"
  - ConvertKit: "convertkit.com" or "ck.page"
  - Mailchimp: "list-manage.com" forms
  - Klaviyo: "klaviyo.com" embed
  - HubSpot: "hsforms.com" or "hsforms.net"
  - MailerLite: "ml.subscribers.com"
  - Brevo (Sendinblue): "brevo.com"
  - Loops: "loops.so"
- Lead magnets: free PDFs, ebooks, guides, templates, courses offered in exchange for email
- If you find ANY signup form, set hasSignupForm: true. Set platform if you can identify it. Describe leadMagnet briefly if one is offered.

# Contact form / CRM integration detection

Look at <form> elements with action attributes, fetch() URLs in scripts, and embedded form widgets to detect where lead-capture forms POST data:

- GoHighLevel: "leadconnectorhq.com", "msgsndr.com", "gohighlevel.com" → ["GoHighLevel"]
- HubSpot Forms: "forms.hsforms.com", "forms.hubspot.com" → ["HubSpot Forms"]
- Salesforce Web-to-Lead: "webto.salesforce.com" → ["Salesforce"]
- Pipedrive: "webforms.pipedrive.com" → ["Pipedrive"]
- Mailchimp: "list-manage.com" → ["Mailchimp"]
- Klaviyo: "klaviyo.com" form action → ["Klaviyo"]
- Zapier webhook: "hooks.zapier.com" → ["Zapier"]
- Make webhook: "hook.us1.make.com", "hook.eu1.make.com" → ["Make"]
- Typeform embed: "typeform.com" → ["Typeform"]
- Tally: "tally.so" → ["Tally"]
- Formspree: "formspree.io" → ["Formspree"]
- Calendly (booking): "calendly.com" → ["Calendly"]
- n8n self-hosted: any "n8n" subdomain or webhook → ["n8n"]

If forms POST to their own domain (e.g., "/api/contact" or "https://samedomain.com/submit") with NO third-party tool detected, set customBackend: true and formIntegrations: ["Custom backend"].

If you see a contact form (any form with name/email fields meant for lead capture, NOT search/login/checkout), set hasContactForm: true.`

export type HtmlAnalysis = {
  techStack: TechStack
  socialHandles: SocialHandles
  newsletter: NewsletterSignals
}

export async function analyzeHtml(html: string | undefined | null): Promise<HtmlAnalysis | null> {
  if (!html) {
    console.warn('[analyze-html] no HTML provided — skipping')
    return null
  }
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) {
    console.warn('[analyze-html] ANTHROPIC_API_KEY not set — skipping')
    return null
  }

  const trimmed = trimHtml(html, 80_000)

  try {
    const claude = new Anthropic({ apiKey: key })
    const response = await claude.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2500,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: `HTML:\n\n${trimmed}` }],
    })

    const text = response.content
      .filter((b) => b.type === 'text')
      .map((b) => (b as { type: 'text'; text: string }).text)
      .join('')

    const json = extractJson(text)
    if (!json) throw new Error('No JSON in Claude response')

    const techStackRaw = (json.techStack as Record<string, unknown>) || {}
    const socialHandlesRaw = (json.socialHandles as Record<string, unknown>) || {}
    const newsletterRaw = (json.newsletter as Record<string, unknown>) || {}

    return {
      techStack: {
        hosting: arr(techStackRaw.hosting),
        ecommerce: arr(techStackRaw.ecommerce),
        analytics: arr(techStackRaw.analytics),
        marketing: arr(techStackRaw.marketing),
        crm: arr(techStackRaw.crm),
        cms: arr(techStackRaw.cms),
        payment: arr(techStackRaw.payment),
        other: arr(techStackRaw.other),
        detectedAt: new Date().toISOString(),
      },
      socialHandles: {
        tiktok: nullable(socialHandlesRaw.tiktok),
        instagram: nullable(socialHandlesRaw.instagram),
        x: nullable(socialHandlesRaw.x),
        linkedin: nullable(socialHandlesRaw.linkedin),
        linkedinPersonal: nullable(socialHandlesRaw.linkedinPersonal),
        youtube: nullable(socialHandlesRaw.youtube),
        facebook: nullable(socialHandlesRaw.facebook),
      },
      newsletter: {
        hasSignupForm: typeof newsletterRaw.hasSignupForm === 'boolean'
          ? newsletterRaw.hasSignupForm
          : false,
        platform: nullable(newsletterRaw.platform),
        leadMagnet: nullable(newsletterRaw.leadMagnet),
        hasContactForm: typeof newsletterRaw.hasContactForm === 'boolean'
          ? newsletterRaw.hasContactForm
          : false,
        formIntegrations: arr(newsletterRaw.formIntegrations) || [],
        customBackend: typeof newsletterRaw.customBackend === 'boolean'
          ? newsletterRaw.customBackend
          : false,
      },
    }
  } catch (err) {
    console.error('[analyze-html] error:', err)
    throw err
  }
}

function arr(v: unknown): string[] | undefined {
  if (!Array.isArray(v)) return undefined
  return v.filter((x): x is string => typeof x === 'string').slice(0, 8)
}

function nullable(v: unknown): string | null {
  if (typeof v !== 'string') return null
  const trimmed = v.trim()
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return null
  return trimmed
}

function trimHtml(html: string, maxChars: number): string {
  if (html.length <= maxChars) return html
  const headMatch = html.match(/<head[^>]*>[\s\S]*?<\/head>/i)
  const head = headMatch ? headMatch[0] : ''
  const remaining = maxChars - head.length
  const bodyStart = html.indexOf('<body')
  const body = bodyStart >= 0 ? html.slice(bodyStart, bodyStart + remaining) : html.slice(0, remaining)
  return head + body
}

function extractJson(text: string): Record<string, unknown> | null {
  try {
    return JSON.parse(text)
  } catch {
    const match = text.match(/\{[\s\S]*\}/)
    if (!match) return null
    try {
      return JSON.parse(match[0])
    } catch {
      return null
    }
  }
}
