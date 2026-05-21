import { promises as dns } from 'node:dns'
import type { EmailInfraData } from '../supabase'

// Known cold email + email infrastructure signatures found in SPF/MX records.
// Pattern: substring match on the lowercase TXT/MX value.
const COLD_EMAIL_TOOLS: Array<{ tool: string; patterns: string[] }> = [
  { tool: 'Smartlead', patterns: ['_spf.smartlead.ai', 'spf.smartlead.ai', 'smartlead.ai'] },
  { tool: 'Instantly', patterns: ['spf.instantly.ai', '_spf.instantly.ai', 'instantly.ai'] },
  { tool: 'Lemlist', patterns: ['lemlist.com'] },
  { tool: 'Apollo', patterns: ['spf.apollo.io', '_spf.apollo.io'] },
  { tool: 'Snov.io', patterns: ['_spf.snov.io', 'spf.snov.io'] },
  { tool: 'Woodpecker', patterns: ['woodpecker.co'] },
  { tool: 'Mailshake', patterns: ['spf.mailshake.com', '_spf.mailshake.com'] },
  { tool: 'Mixmax', patterns: ['_spf.mixmax.com', 'spf.mixmax.com'] },
  { tool: 'Reply.io', patterns: ['_spf.reply.io', 'spf.reply.io'] },
  { tool: 'Outreach.io', patterns: ['spf.outreach.io', 'outreach.io'] },
  { tool: 'QuickMail', patterns: ['_spf.quickmail.io', 'quickmail.io'] },
  { tool: 'Saleshandy', patterns: ['spf.saleshandy.com'] },
  { tool: 'Klenty', patterns: ['spf.klenty.com', 'klenty.com'] },
  { tool: 'Hunter Campaigns', patterns: ['hunter.io'] },
  { tool: 'GMass', patterns: ['gmass.co'] },
  { tool: 'Lusha', patterns: ['lusha.com'] },
  { tool: 'Mailrush', patterns: ['mailrush.io'] },
  { tool: 'Salesloft', patterns: ['salesloft.com', 'spf.salesloft.com'] },
  { tool: 'HubSpot', patterns: ['_spf.hubspotemail.net', 'hubspotemail.net'] },
  { tool: 'Mailchimp', patterns: ['servers.mcsv.net', '_spf.mcsv.net'] },
  { tool: 'ActiveCampaign', patterns: ['_spf.activehosted.com', 'activehosted.com'] },
  { tool: 'SendGrid', patterns: ['sendgrid.net', 'spf.sendgrid.net'] },
  { tool: 'Mailgun', patterns: ['mailgun.org', 'mailgun.com'] },
  { tool: 'Amazon SES', patterns: ['amazonses.com'] },
  { tool: 'Postmark', patterns: ['spf.mtasv.net'] },
  { tool: 'Klaviyo', patterns: ['_spf.klaviyo.com', 'klaviyo.com'] },
]

const EMAIL_HOSTS: Array<{ provider: string; mxPatterns: string[] }> = [
  { provider: 'Google Workspace', mxPatterns: ['google.com', 'googlemail.com', 'aspmx.l.google.com'] },
  { provider: 'Microsoft 365', mxPatterns: ['outlook.com', 'mail.protection.outlook.com'] },
  { provider: 'Zoho Mail', mxPatterns: ['zoho.com', 'zohomail.com'] },
  { provider: 'Fastmail', mxPatterns: ['messagingengine.com'] },
  { provider: 'Yahoo / AOL', mxPatterns: ['yahoodns.net', 'am0.yahoodns.net'] },
  { provider: 'iCloud', mxPatterns: ['icloud.com'] },
  { provider: 'ProtonMail', mxPatterns: ['protonmail.ch', 'mail.protonmail.ch'] },
  { provider: 'Hostinger', mxPatterns: ['hostinger.com'] },
  { provider: 'GoDaddy', mxPatterns: ['secureserver.net'] },
]

export async function fetchEmailInfra(domain: string): Promise<EmailInfraData | null> {
  const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '').split('/')[0]

  try {
    // TXT records (SPF lives here) + MX records — fire in parallel
    const [txtResult, mxResult] = await Promise.allSettled([
      dns.resolveTxt(cleanDomain),
      dns.resolveMx(cleanDomain),
    ])

    // Flatten TXT records to lowercase strings for pattern matching
    let txtText = ''
    if (txtResult.status === 'fulfilled') {
      txtText = txtResult.value
        .map((parts) => parts.join(''))
        .join(' ')
        .toLowerCase()
    }

    let mxText = ''
    if (mxResult.status === 'fulfilled') {
      mxText = mxResult.value
        .map((mx) => mx.exchange)
        .join(' ')
        .toLowerCase()
    }

    // Detect cold email tools (mostly from SPF in TXT, but check MX too)
    const haystack = `${txtText} ${mxText}`
    const detectedTools = COLD_EMAIL_TOOLS
      .filter((t) => t.patterns.some((p) => haystack.includes(p.toLowerCase())))
      .map((t) => t.tool)

    // Detect email host (from MX preferentially)
    let emailProvider: string | null = null
    for (const h of EMAIL_HOSTS) {
      if (h.mxPatterns.some((p) => mxText.includes(p.toLowerCase()))) {
        emailProvider = h.provider
        break
      }
    }

    // Cold email tools we want to highlight as "outbound at scale"
    const outboundTools = ['Smartlead', 'Instantly', 'Lemlist', 'Apollo', 'Woodpecker', 'Mailshake', 'Reply.io', 'Outreach.io', 'Salesloft', 'QuickMail', 'Saleshandy', 'Klenty', 'Snov.io', 'GMass', 'Mailrush']
    const isRunningColdEmail = detectedTools.some((t) => outboundTools.includes(t))

    // Marketing email tools (transactional/newsletter, not cold outbound)
    const marketingTools = detectedTools.filter((t) =>
      ['HubSpot', 'Mailchimp', 'ActiveCampaign', 'Klaviyo', 'SendGrid', 'Mailgun', 'Amazon SES', 'Postmark'].includes(t),
    )

    return {
      emailProvider,
      detectedTools,
      coldEmailTools: detectedTools.filter((t) => outboundTools.includes(t)),
      marketingEmailTools: marketingTools,
      isRunningColdEmail,
      hasSpf: txtText.includes('v=spf1'),
      hasDmarc: txtText.includes('v=dmarc1') || txtText.toLowerCase().includes('dmarc'),
      checkedAt: new Date().toISOString(),
    }
  } catch (err) {
    console.error('[email-infra] DNS lookup failed:', err)
    return null
  }
}
