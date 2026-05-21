import { Audit } from '@/lib/supabase'

export default function EnrichmentStatus({ audit }: { audit: Audit }) {
  const errors = audit.enrichment?.errors
  const errorCount = errors ? Object.keys(errors).length : 0

  if (audit.status === 'enriching') {
    return (
      <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-4 flex items-center gap-3">
        <span className="inline-block w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
        <span className="text-sm text-indigo-200">
          Enrichment in progress... refresh in a moment to see updates.
        </span>
      </div>
    )
  }

  if (audit.status === 'error') {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-300">
        Enrichment failed: {audit.error_message || 'unknown error'}
      </div>
    )
  }

  if (errorCount > 0) {
    return (
      <details className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200">
        <summary className="cursor-pointer">
          {errorCount} data source{errorCount === 1 ? '' : 's'} unavailable. Click for details.
        </summary>
        <pre className="mt-3 text-xs text-amber-300/80 overflow-auto whitespace-pre-wrap">
          {JSON.stringify(errors, null, 2)}
        </pre>
      </details>
    )
  }

  return null
}
