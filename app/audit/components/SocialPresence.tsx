import { Audit } from '@/lib/supabase'
import PlatformIcon from './PlatformIcon'
import BarChart from './BarChart'
import SectionShell from './SectionShell'
import SectionStatusBadge from './SectionStatusBadge'
import { diagnoseAllSystems } from '@/lib/systems/diagnose'
import { computeActivity, type ActivityStatus } from '@/lib/activity'

const PLATFORMS = ['YouTube', 'LinkedIn', 'Instagram', 'TikTok', 'X', 'Facebook'] as const

export default function SocialPresence({ audit }: { audit: Audit }) {
  const e = audit.enrichment || {}
  const socials = e.socialHandles || {}
  const tiktok = e.tiktok
  const instagram = e.instagram
  const x = e.x
  const youtube = e.youtube
  const linkedin = e.linkedin
  const fbPage = e.fbPage

  const activity = computeActivity(audit)
  const platformKey: Record<typeof PLATFORMS[number], keyof typeof activity> = {
    YouTube: 'youtube',
    LinkedIn: 'linkedin',
    Instagram: 'instagram',
    TikTok: 'tiktok',
    X: 'x',
    Facebook: 'facebook',
  }
  const cards = PLATFORMS.map((name) => buildCard(name, { socials, youtube, linkedin, instagram, tiktok, x, fbPage }))
  const status = diagnoseAllSystems(e).social_media.status

  // Summary aggregates — one row above the grid for at-a-glance context.
  const platformsWithAudience: Array<{ name: string; followers: number; posts?: number }> = []
  if (youtube?.subscriberCount) platformsWithAudience.push({ name: 'YouTube', followers: youtube.subscriberCount, posts: youtube.videoCount })
  if (linkedin?.followerCount) platformsWithAudience.push({ name: 'LinkedIn', followers: linkedin.followerCount })
  if (instagram?.followerCount) platformsWithAudience.push({ name: 'Instagram', followers: instagram.followerCount, posts: instagram.postCount })
  if (tiktok?.followerCount) platformsWithAudience.push({ name: 'TikTok', followers: tiktok.followerCount, posts: tiktok.videoCount })
  if (x?.followerCount) platformsWithAudience.push({ name: 'X', followers: x.followerCount })
  if (fbPage?.followerCount) platformsWithAudience.push({ name: 'Facebook', followers: fbPage.followerCount })

  const totalReach = platformsWithAudience.reduce((sum, p) => sum + p.followers, 0)
  const platformCount = platformsWithAudience.length
  const mostActive = [...platformsWithAudience]
    .filter((p) => typeof p.posts === 'number')
    .sort((a, b) => (b.posts || 0) - (a.posts || 0))[0]

  return (
    <SectionShell
      number="03"
      accent="pink"
      title="Social presence"
      description="Where they're active, audience size, and posting cadence."
      headerRight={<SectionStatusBadge status={status} />}
    >
      {/* Summary row — aggregate context above the platform grid */}
      {platformCount > 0 && (
        <div className="mb-4 rounded-xl bg-slate-800/40 border border-slate-700/40 px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <span className="text-slate-300">
            Active on <span className="font-semibold text-white">{platformCount}</span> platform{platformCount === 1 ? '' : 's'}
          </span>
          <span className="text-slate-700">·</span>
          <span className="text-slate-300">
            <span className="font-semibold text-white tabular-nums">{totalReach.toLocaleString()}</span> total followers
          </span>
          {mostActive && (
            <>
              <span className="text-slate-700">·</span>
              <span className="text-slate-300">
                Most active: <span className="font-semibold text-white">{mostActive.name}</span>
                <span className="text-slate-500"> ({mostActive.posts} posts)</span>
              </span>
            </>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {cards.map((c) => {
          const act = activity[platformKey[c.name]]
          return (
            <div key={c.name} className="rounded-xl bg-slate-800/30 border border-slate-700/30 p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <PlatformIcon platform={c.name} size={20} />
                  <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                    {c.name}
                  </div>
                </div>
                <ActivityBadge status={act.status} />
              </div>
              <div className="text-xs text-slate-400 mb-2">{act.label}</div>
              {c.handle && (
                <div className="text-xs text-indigo-400 truncate mb-2">
                  @{c.handle.replace(/^@/, '')}
                </div>
              )}
              {c.primary && (
                <>
                  <div className="text-base font-semibold text-slate-200">{c.primary}</div>
                  {c.secondary && <div className="text-xs text-slate-500 mt-0.5">{c.secondary}</div>}
                </>
              )}
            </div>
          )
        })}
      </div>

      {/* Recent video performance charts — render below cards if data is in */}
      {youtube?.recentVideos && youtube.recentVideos.length > 0 && activity.youtube.status !== 'inactive' && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <PlatformIcon platform="YouTube" size={16} />
            <h3 className="text-sm font-semibold text-slate-300">Recent YouTube views</h3>
          </div>
          <BarChart
            color="rose"
            data={youtube.recentVideos.slice(0, 5).map((v) => ({
              label: v.title,
              value: v.views,
              sublabel: formatRelativeDate(v.publishedAt),
            }))}
          />
        </div>
      )}

      {tiktok?.recentVideos && tiktok.recentVideos.length > 0 && activity.tiktok.status !== 'inactive' && (
        <div className="mb-2">
          <div className="flex items-center gap-2 mb-3">
            <PlatformIcon platform="TikTok" size={16} />
            <h3 className="text-sm font-semibold text-slate-300">Recent TikTok views</h3>
          </div>
          <BarChart
            color="indigo"
            data={tiktok.recentVideos.slice(0, 5).map((v) => ({
              label: v.title,
              value: v.views,
              sublabel: formatRelativeDate(v.postedAt),
            }))}
          />
        </div>
      )}
    </SectionShell>
  )
}

function ActivityBadge({ status }: { status: ActivityStatus }) {
  const cfg: Record<ActivityStatus, { label: string; cls: string }> = {
    'active':     { label: 'Active',    cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
    'stale':      { label: 'Slowing',   cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
    'inactive':   { label: 'Inactive',  cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
    'no-account': { label: 'No account', cls: 'bg-slate-700/40 text-slate-500 border-slate-600/30' },
    'unknown':    { label: 'Unknown',   cls: 'bg-slate-700/40 text-slate-400 border-slate-600/30' },
  }
  const c = cfg[status]
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold border ${c.cls}`}>
      {c.label}
    </span>
  )
}

function formatRelativeDate(s: string): string {
  if (!s) return ''
  const d = new Date(s)
  if (isNaN(d.getTime())) return ''
  const days = Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24))
  if (days < 1) return 'today'
  if (days < 7) return `${days}d ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  if (days < 365) return `${Math.floor(days / 30)}mo ago`
  return `${Math.floor(days / 365)}y ago`
}

type CardData = {
  name: typeof PLATFORMS[number]
  handle?: string | null
  primary?: string
  secondary?: string
  noScrape?: boolean
}

function buildCard(
  name: typeof PLATFORMS[number],
  data: {
    socials: NonNullable<NonNullable<Audit['enrichment']>['socialHandles']>
    youtube?: NonNullable<Audit['enrichment']>['youtube']
    linkedin?: NonNullable<Audit['enrichment']>['linkedin']
    instagram?: NonNullable<Audit['enrichment']>['instagram']
    tiktok?: NonNullable<Audit['enrichment']>['tiktok']
    x?: NonNullable<Audit['enrichment']>['x']
    fbPage?: NonNullable<Audit['enrichment']>['fbPage']
  },
): CardData {
  const { socials, youtube, linkedin, instagram, tiktok, x, fbPage } = data
  switch (name) {
    case 'YouTube':
      return {
        name,
        handle: socials.youtube,
        primary: youtube?.subscriberCount !== undefined
          ? `${formatBig(youtube.subscriberCount)} subs`
          : undefined,
        secondary: youtube?.videoCount ? `${formatBig(youtube.videoCount)} videos` : undefined,
      }
    case 'LinkedIn': {
      // Guard against legacy data where industry was saved as an object
      const ind = linkedin?.industry
      const indStr = typeof ind === 'string' ? ind : (ind && typeof ind === 'object' && 'name' in ind ? (ind as { name?: string }).name : undefined)
      return {
        name,
        handle: socials.linkedin || socials.linkedinPersonal,
        primary: linkedin?.followerCount !== undefined
          ? `${formatBig(linkedin.followerCount)} followers`
          : undefined,
        secondary: linkedin?.employeeCount
          ? `${formatBig(linkedin.employeeCount)} employees`
          : socials.linkedinPersonal && !socials.linkedin
            ? 'Personal profile only'
            : indStr,
      }
    }
    case 'Instagram':
      return {
        name,
        handle: socials.instagram,
        primary: instagram?.followerCount !== undefined
          ? `${formatBig(instagram.followerCount)} followers`
          : undefined,
        secondary: instagram?.postCount ? `${formatBig(instagram.postCount)} posts` : undefined,
      }
    case 'TikTok':
      return {
        name,
        handle: socials.tiktok,
        primary: tiktok?.followerCount !== undefined
          ? `${formatBig(tiktok.followerCount)} followers`
          : undefined,
        secondary: tiktok?.videoCount ? `${formatBig(tiktok.videoCount)} videos` : undefined,
      }
    case 'X':
      return {
        name,
        handle: socials.x,
        primary: x?.followerCount !== undefined ? `${formatBig(x.followerCount)} followers` : undefined,
      }
    case 'Facebook':
      return {
        name,
        handle: socials.facebook,
        primary: fbPage?.followerCount !== undefined
          ? `${formatBig(fbPage.followerCount)} followers`
          : fbPage?.likeCount !== undefined
            ? `${formatBig(fbPage.likeCount)} likes`
            : undefined,
        secondary: fbPage?.category,
      }
  }
}

function formatBig(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}
