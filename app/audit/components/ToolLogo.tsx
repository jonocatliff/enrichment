'use client'

import { useState } from 'react'
import { domainForTool } from '@/lib/tool-domains'

type Props = {
  name: string
  size?: number
  className?: string
}

/**
 * Brand logo for a detected tool. Uses Clearbit's free logo API
 * (https://logo.clearbit.com/{domain}) and falls back to a Google
 * favicon, then to a generic monogram tile.
 */
export default function ToolLogo({ name, size = 16, className = '' }: Props) {
  const domain = domainForTool(name)
  const [stage, setStage] = useState<'clearbit' | 'favicon' | 'fallback'>(
    domain ? 'clearbit' : 'fallback',
  )

  const dim = { width: size, height: size }

  if (stage === 'fallback' || !domain) {
    return (
      <span
        aria-hidden
        className={`inline-flex items-center justify-center rounded bg-slate-700/40 text-slate-300 text-[10px] font-bold ${className}`}
        style={{ ...dim }}
      >
        {name.slice(0, 1).toUpperCase()}
      </span>
    )
  }

  const src =
    stage === 'clearbit'
      ? `https://logo.clearbit.com/${domain}?size=${size * 2}`
      : `https://www.google.com/s2/favicons?domain=${domain}&sz=${size * 2}`

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      className={`rounded ${className}`}
      onError={() => setStage(stage === 'clearbit' ? 'favicon' : 'fallback')}
      style={{ objectFit: 'contain' }}
    />
  )
}
