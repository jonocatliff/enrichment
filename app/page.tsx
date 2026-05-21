'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()
  const [website, setWebsite] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!website.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/enrich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          website: website.trim(),
          company: company.trim() || undefined,
          email: email.trim() || undefined,
          firstName: firstName.trim() || undefined,
          lastName: lastName.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.error || 'Enrichment failed')
      sessionStorage.setItem('audit', JSON.stringify(data.audit))
      router.push('/audit')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err))
      setLoading(false)
    }
  }

  return (
    <main className="max-w-2xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-black mb-2">Run an enrichment</h1>
      <p className="text-slate-400 mb-8 text-sm">
        Drop a website URL — we&apos;ll run the full pipeline (Firecrawl, DataForSEO,
        Google Places, PageSpeed, tech detection, Apify socials) and build a
        dashboard.
      </p>

      <form onSubmit={submit} className="space-y-4 bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
        <Field label="Website URL *" placeholder="https://example.com" value={website} onChange={setWebsite} />
        <Field label="Company name" placeholder="Example Inc." value={company} onChange={setCompany} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name" placeholder="John" value={firstName} onChange={setFirstName} />
          <Field label="Last name" placeholder="Smith" value={lastName} onChange={setLastName} />
        </div>
        <Field label="Email" placeholder="lead@example.com" value={email} onChange={setEmail} />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-lg font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Running enrichment…' : 'Run enrichment pipeline'}
        </button>
        {loading && (
          <div className="text-xs text-slate-400 text-center">
            ⏳ Scrapers in parallel + Apify social runs. Usually 60-180 seconds.
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-3 text-sm text-red-300">
            {error}
          </div>
        )}
      </form>
    </main>
  )
}

interface FieldProps {
  label: string
  placeholder: string
  value: string
  onChange: (v: string) => void
}

function Field({ label, placeholder, value, onChange }: FieldProps) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-300 mb-1.5">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg bg-slate-800/50 border border-slate-700 px-4 py-2.5 text-sm placeholder:text-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
      />
    </div>
  )
}
