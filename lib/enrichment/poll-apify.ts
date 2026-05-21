import {
  fetchApifyRunResults,
  parseLinkedInResults,
  parseLinkedInJobsResults,
  parseFacebookAdsResults,
  parseFacebookPageResults,
  parseGoogleAdsResults,
  parseTikTokResults,
  parseInstagramResults,
  parseXResults,
  type ApifyResultKey,
} from './apify'
import type { EnrichmentData } from '../supabase'

const APIFY_BASE = 'https://api.apify.com/v2'

interface PendingRun {
  runId: string
  resultKey: ApifyResultKey
}

/**
 * Stateless inline poller — waits for a set of Apify runs to finish or until
 * `maxWaitMs` elapses, whichever comes first. Returns parsed results merged
 * into the provided enrichment object (mutated for convenience).
 */
export async function pollApifyRunsInline(
  enrichment: EnrichmentData,
  runs: PendingRun[],
  maxWaitMs = 90_000,
  intervalMs = 4_000,
): Promise<void> {
  const token = process.env.APIFY_TOKEN
  if (!token || runs.length === 0) return

  const deadline = Date.now() + maxWaitMs
  const pending = new Map(runs.map((r) => [r.runId, r] as const))

  while (pending.size > 0 && Date.now() < deadline) {
    const checks = Array.from(pending.values()).map(async (run) => {
      try {
        const statusRes = await fetch(
          `${APIFY_BASE}/actor-runs/${run.runId}?token=${token}`,
          { cache: 'no-store' },
        )
        if (!statusRes.ok) return
        const statusData = await statusRes.json()
        const runStatus: string = statusData.data?.status

        if (runStatus === 'SUCCEEDED') {
          const items = await fetchApifyRunResults(run.runId)
          if (items) mergeParsedResult(enrichment, run.resultKey, items)
          pending.delete(run.runId)
        } else if (
          runStatus === 'FAILED' ||
          runStatus === 'ABORTED' ||
          runStatus === 'TIMED-OUT'
        ) {
          pending.delete(run.runId)
          enrichment.errors = {
            ...(enrichment.errors || {}),
            [`apify_${run.resultKey}`]: `run ${runStatus.toLowerCase()}`,
          }
        }
      } catch (err) {
        // Network blip — leave pending, retry next tick
        console.error(`[poll-apify] error polling ${run.runId}`, err)
      }
    })

    await Promise.allSettled(checks)
    if (pending.size === 0) break
    await new Promise((r) => setTimeout(r, intervalMs))
  }

  // Anything still pending hit the timeout — flag it so the UI knows
  for (const run of pending.values()) {
    enrichment.errors = {
      ...(enrichment.errors || {}),
      [`apify_${run.resultKey}`]: 'timed out waiting for run',
    }
  }
}

function mergeParsedResult(
  enrichment: EnrichmentData,
  key: ApifyResultKey,
  items: unknown[],
): void {
  switch (key) {
    case 'linkedin':     (enrichment as Record<string, unknown>).linkedin = parseLinkedInResults(items); break
    case 'linkedinJobs': (enrichment as Record<string, unknown>).linkedinJobs = parseLinkedInJobsResults(items); break
    case 'fbAds':        (enrichment as Record<string, unknown>).fbAds = parseFacebookAdsResults(items); break
    case 'fbPage':       (enrichment as Record<string, unknown>).fbPage = parseFacebookPageResults(items); break
    case 'googleAds':    (enrichment as Record<string, unknown>).googleAds = parseGoogleAdsResults(items); break
    case 'tiktok':       (enrichment as Record<string, unknown>).tiktok = parseTikTokResults(items); break
    case 'instagram':    (enrichment as Record<string, unknown>).instagram = parseInstagramResults(items); break
    case 'x':            (enrichment as Record<string, unknown>).x = parseXResults(items); break
  }
}
