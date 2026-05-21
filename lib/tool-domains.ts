// Map tool display names → primary domain. Used to fetch brand logos via
// Clearbit's free logo API (https://logo.clearbit.com/{domain}).

export const TOOL_DOMAINS: Record<string, string> = {
  // CRM
  'HubSpot': 'hubspot.com',
  'Salesforce': 'salesforce.com',
  'Pipedrive': 'pipedrive.com',
  'Zoho CRM': 'zoho.com',
  'ActiveCampaign': 'activecampaign.com',
  'Close.com': 'close.com',
  'GoHighLevel': 'gohighlevel.com',
  'ManyChat': 'manychat.com',

  // Marketing / email
  'Klaviyo': 'klaviyo.com',
  'Mailchimp': 'mailchimp.com',
  'ConvertKit': 'convertkit.com',
  'Beehiiv': 'beehiiv.com',
  'Substack': 'substack.com',
  'Customer.io': 'customer.io',

  // Live chat / support
  'Intercom': 'intercom.com',
  'Drift': 'drift.com',
  'Zendesk': 'zendesk.com',
  'Crisp': 'crisp.chat',
  'Tawk.to': 'tawk.to',
  'Tidio': 'tidio.com',
  'LiveChat': 'livechat.com',
  'Freshchat': 'freshchat.com',
  'Gist': 'getgist.com',
  'Help Scout': 'helpscout.com',

  // Scheduling
  'Calendly': 'calendly.com',
  'Cal.com': 'cal.com',
  'Acuity Scheduling': 'acuityscheduling.com',
  'SavvyCal': 'savvycal.com',
  'Chili Piper': 'chilipiper.com',

  // Forms
  'Typeform': 'typeform.com',
  'Tally': 'tally.so',
  'Jotform': 'jotform.com',

  // Ecommerce / payment
  'Shopify': 'shopify.com',
  'WooCommerce': 'woocommerce.com',
  'Stripe': 'stripe.com',
  'PayPal': 'paypal.com',

  // ATS / recruiting
  'Greenhouse': 'greenhouse.io',
  'Lever': 'lever.co',
  'Workable': 'workable.com',
  'Ashby': 'ashbyhq.com',
  'Recruitee': 'recruitee.com',
  'BambooHR': 'bamboohr.com',
  'Indeed': 'indeed.com',
  'LinkedIn': 'linkedin.com',
  'Google': 'google.com',
  'WHOIS': 'icann.org',
  'SmartRecruiters': 'smartrecruiters.com',

  // Automation
  'Zapier': 'zapier.com',
  'Make.com': 'make.com',
  'n8n': 'n8n.io',

  // Analytics
  'Google Analytics': 'google.com',
  'Segment': 'segment.com',
  'Mixpanel': 'mixpanel.com',
  'Hotjar': 'hotjar.com',
  'Meta Pixel': 'meta.com',
  'PostHog': 'posthog.com',
  'Plausible': 'plausible.io',
  'Fathom': 'usefathom.com',
  'Amplitude': 'amplitude.com',
  'Heap': 'heap.io',
  'Google Search Console': 'google.com',
  'Bing Webmaster': 'bing.com',
  'TikTok Pixel': 'tiktok.com',
  'LinkedIn Insight': 'linkedin.com',
  'Pinterest Tag': 'pinterest.com',
  // Ad platforms (used by Paid Ads tile detected-tools row)
  'Meta Ads': 'meta.com',
  'Google Ads': 'ads.google.com',
  // Organic search (used by SEO tile detected-tools row)
  'Google Search': 'google.com',

  // CMS
  'WordPress': 'wordpress.org',
  'Webflow': 'webflow.com',
  'Squarespace': 'squarespace.com',
  'Wix': 'wix.com',
  'Framer': 'framer.com',
  'Ghost': 'ghost.org',

  // WordPress / WooCommerce ecosystem (commonly detected by Claude HTML analyzer)
  'Elementor': 'elementor.com',
  'Flatsome': 'uxthemes.com',
  'Flatsome Theme': 'uxthemes.com',
  'WooLentor': 'woolentor.com',
  'GTM4WP': 'wordpress.org',
  'Google Tag Manager': 'tagmanager.google.com',
  'Taggrs.io': 'taggrs.io',
  'Yoast': 'yoast.com',
  'Yoast SEO': 'yoast.com',
  'Rank Math': 'rankmath.com',
  'Divi': 'elegantthemes.com',
  'Bricks': 'bricksbuilder.io',
  'Oxygen': 'oxygenbuilder.com',
  'Beaver Builder': 'wpbeaverbuilder.com',
  'Astra': 'wpastra.com',
  'GeneratePress': 'generatepress.com',
  'Cloudflare': 'cloudflare.com',
  'Vercel': 'vercel.com',
  'Netlify': 'netlify.com',
  'AWS': 'aws.amazon.com',
  'Squarespace Commerce': 'squarespace.com',
  'BigCommerce': 'bigcommerce.com',
  'Magento': 'magento.com',
  'Shopify Plus': 'shopify.com',

  // ── Additional common detections ─────────────────────────────
  // Payments
  'Square': 'squareup.com',
  'Klarna': 'klarna.com',
  'Afterpay': 'afterpay.com',
  'Affirm': 'affirm.com',
  'Paddle': 'paddle.com',
  'LemonSqueezy': 'lemonsqueezy.com',
  'Apple Pay': 'apple.com',
  'Google Pay': 'pay.google.com',

  // Marketing email
  'Drip': 'drip.com',
  'Constant Contact': 'constantcontact.com',
  'AWeber': 'aweber.com',
  'Brevo': 'brevo.com',
  'Sendinblue': 'brevo.com',
  'GetResponse': 'getresponse.com',
  'Omnisend': 'omnisend.com',
  'Iterable': 'iterable.com',
  'Sendgrid': 'sendgrid.com',
  'SendGrid': 'sendgrid.com',
  'Mailgun': 'mailgun.com',
  'Postmark': 'postmarkapp.com',
  'Twilio': 'twilio.com',

  // CRM
  'Capsule': 'capsulecrm.com',
  'Insightly': 'insightly.com',
  'Copper': 'copper.com',
  'Less Annoying CRM': 'lessannoyingcrm.com',
  'Freshsales': 'freshworks.com',

  // Forms / capture
  'Wufoo': 'wufoo.com',
  'Formstack': 'formstack.com',
  'Paperform': 'paperform.co',
  'Gravity Forms': 'gravityforms.com',
  'Ninja Forms': 'ninjaforms.com',
  'WPForms': 'wpforms.com',
  'Contact Form 7': 'contactform7.com',
  'HubSpot Forms': 'hubspot.com',
  'Google Forms': 'docs.google.com',

  // Live chat / support
  'Olark': 'olark.com',
  'Front': 'front.com',
  'Kustomer': 'kustomer.com',
  'Hiver': 'hiverhq.com',

  // Scheduling
  'YouCanBookMe': 'youcanbookme.com',
  'Doodle': 'doodle.com',
  'Microsoft Bookings': 'microsoft.com',

  // Page builders / no-code
  'Bubble': 'bubble.io',
  'Softr': 'softr.io',
  'Glide': 'glideapps.com',
  'Carrd': 'carrd.co',
  'WP Rocket': 'wp-rocket.me',
  'AIOSEO': 'aioseo.com',
  'WPBakery': 'wpbakery.com',
  'Visual Composer': 'visualcomposer.com',

  // Pixels / ad networks
  'X Pixel': 'x.com',
  'Twitter Pixel': 'x.com',
  'Reddit Pixel': 'reddit.com',
  'Quora Pixel': 'quora.com',
  'Snap Pixel': 'snapchat.com',

  // Analytics extras
  'FullStory': 'fullstory.com',
  'Mouseflow': 'mouseflow.com',
  'LogRocket': 'logrocket.com',
  'Sentry': 'sentry.io',

  // Hosting / infra
  'Heroku': 'heroku.com',
  'Railway': 'railway.app',
  'Fly.io': 'fly.io',
  'DigitalOcean': 'digitalocean.com',
  'Render': 'render.com',
  'GitHub Pages': 'github.com',

  // Video / media
  'YouTube': 'youtube.com',
  'Vimeo': 'vimeo.com',
  'Wistia': 'wistia.com',
  'Loom': 'loom.com',
  'Mux': 'mux.com',

  // Productivity / data
  'Notion': 'notion.so',
  'Airtable': 'airtable.com',
  'ClickUp': 'clickup.com',
  'Asana': 'asana.com',
  'Trello': 'trello.com',
  'Monday.com': 'monday.com',
  'Linear': 'linear.app',
  'Slack': 'slack.com',
  'Discord': 'discord.com',
  'Microsoft Teams': 'microsoft.com',
}

// Case-insensitive lookup so LLM-detected names like "Wordpress" or
// "google analytics" still match. Built once at module load.
const LOWER_KEY_INDEX: Record<string, string> = (() => {
  const idx: Record<string, string> = {}
  for (const [name, domain] of Object.entries(TOOL_DOMAINS)) {
    idx[name.toLowerCase().trim()] = domain
  }
  return idx
})()

export function domainForTool(name: string): string | undefined {
  if (!name) return undefined
  return TOOL_DOMAINS[name] || LOWER_KEY_INDEX[name.toLowerCase().trim()]
}
