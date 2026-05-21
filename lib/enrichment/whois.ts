import type { WhoisData } from '../supabase'

// WhoisXML API
// Docs: https://main.whoisxmlapi.com/documentation/making-requests

export async function fetchWhois(domain: string): Promise<WhoisData | null> {
  const key = process.env.WHOIS_API_KEY
  if (!key) {
    console.warn('[whois] WHOIS_API_KEY not set — skipping domain age')
    return null
  }
  const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '').split('/')[0]

  try {
    const url = new URL('https://www.whoisxmlapi.com/whoisserver/WhoisService')
    url.searchParams.set('domainName', cleanDomain)
    url.searchParams.set('apiKey', key)
    url.searchParams.set('outputFormat', 'JSON')

    const res = await fetch(url.toString())
    if (!res.ok) throw new Error(`WhoisXML ${res.status}`)
    const data = await res.json()
    const record = data.WhoisRecord

    if (!record) return null

    const createdRaw = record.createdDate || record.registryData?.createdDate
    const expiresRaw = record.expiresDate || record.registryData?.expiresDate
    const registrar = record.registrarName || record.registryData?.registrarName

    let domainAge: number | undefined
    if (createdRaw) {
      const created = new Date(createdRaw)
      if (!isNaN(created.getTime())) {
        domainAge = Math.floor((Date.now() - created.getTime()) / (1000 * 60 * 60 * 24))
      }
    }

    return {
      domainAge,
      registeredAt: createdRaw,
      expiresAt: expiresRaw,
      registrar,
    }
  } catch (err) {
    console.error('[whois] error:', err)
    throw err
  }
}
