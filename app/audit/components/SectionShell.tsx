import React from 'react'

type AccentColor =
  | 'indigo' | 'slate' | 'emerald' | 'rose' | 'amber' | 'sky'
  | 'purple' | 'pink' | 'lime' | 'cyan' | 'orange'

type Props = {
  /** Two-digit section number, e.g. "01" */
  number?: string
  /** Section title */
  title: string
  /** Subtitle / description shown below the title */
  description?: string
  /** Brand accent color — drives the left stripe + number color */
  accent?: AccentColor
  /** Right-side header content (e.g., a status badge) */
  headerRight?: React.ReactNode
  /** Hide the left accent stripe (number/title still use the accent color) */
  hideStripe?: boolean
  children: React.ReactNode
}

const ACCENT_BG: Record<AccentColor, string> = {
  indigo:  'bg-indigo-500',
  slate:   'bg-slate-500',
  emerald: 'bg-emerald-500',
  rose:    'bg-rose-500',
  amber:   'bg-amber-500',
  sky:     'bg-sky-500',
  purple:  'bg-purple-500',
  pink:    'bg-pink-500',
  lime:    'bg-lime-500',
  cyan:    'bg-cyan-500',
  orange:  'bg-orange-500',
}

const ACCENT_TEXT: Record<AccentColor, string> = {
  indigo:  'text-indigo-400',
  slate:   'text-slate-400',
  emerald: 'text-emerald-400',
  rose:    'text-rose-400',
  amber:   'text-amber-400',
  sky:     'text-sky-400',
  purple:  'text-purple-400',
  pink:    'text-pink-400',
  lime:    'text-lime-400',
  cyan:    'text-cyan-400',
  orange:  'text-orange-400',
}

/**
 * Standard section shell with brand-colored left accent stripe + numbered
 * thematic header. Mirrors the kanban-card visual language so the whole
 * audit feels like one cohesive product.
 */
export default function SectionShell({
  number,
  title,
  description,
  accent = 'indigo',
  headerRight,
  hideStripe,
  children,
}: Props) {
  const accentBg = ACCENT_BG[accent]
  const accentText = ACCENT_TEXT[accent]

  return (
    <section
      className={`relative rounded-2xl bg-slate-900/40 border border-slate-800 ${
        hideStripe ? 'p-6 md:p-8' : 'pl-7 pr-6 py-6 md:pl-9 md:pr-8 md:py-8'
      } overflow-hidden`}
    >
      {/* Left brand accent stripe */}
      {!hideStripe && (
        <span className={`absolute left-0 top-0 bottom-0 w-1 ${accentBg}`} aria-hidden />
      )}

      {(title || number || headerRight) && (
        <div className="flex items-center justify-between gap-4 mb-2">
          <div className="flex items-center gap-3 min-w-0">
            {number && (
              <span className={`text-[11px] font-mono font-bold tracking-[0.15em] tabular-nums ${accentText}`}>
                {number}
              </span>
            )}
            {title && <h2 className="text-2xl md:text-3xl font-bold tracking-tight">{title}</h2>}
          </div>
          {headerRight}
        </div>
      )}
      {description && (
        <p className="text-slate-400 text-sm mb-6">{description}</p>
      )}

      {children}
    </section>
  )
}
