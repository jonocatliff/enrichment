import type { YouTubeData } from '../supabase'

// YouTube Data API v3
// Docs: https://developers.google.com/youtube/v3/docs/search/list

type FetchYouTubeOptions = {
  handle?: string | null    // Preferred — exact match via forHandle. e.g. "@jonocatliff" or "jonocatliff"
  query?: string            // Fallback — search by name
}

export async function fetchYouTubeChannel(
  opts: string | FetchYouTubeOptions,
): Promise<YouTubeData | null> {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) {
    console.warn('[youtube] YOUTUBE_API_KEY not set — skipping channel data')
    return null
  }
  // Backward compat: if a string was passed, treat it as a query
  const options: FetchYouTubeOptions = typeof opts === 'string' ? { query: opts } : opts

  try {
    // Resolve channelId — prefer handle (exact match), fall back to search.
    let channelId: string | undefined
    let channelTitle: string | undefined

    if (options.handle) {
      const handle = options.handle.startsWith('@') ? options.handle : `@${options.handle}`
      const handleUrl = new URL('https://www.googleapis.com/youtube/v3/channels')
      handleUrl.searchParams.set('part', 'id,snippet')
      handleUrl.searchParams.set('forHandle', handle)
      handleUrl.searchParams.set('key', key)
      const r = await fetch(handleUrl.toString())
      if (r.ok) {
        const d = await r.json()
        channelId = d.items?.[0]?.id
        channelTitle = d.items?.[0]?.snippet?.title
      }
    }

    if (!channelId && options.query) {
      const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search')
      searchUrl.searchParams.set('part', 'snippet')
      searchUrl.searchParams.set('q', options.query)
      searchUrl.searchParams.set('type', 'channel')
      searchUrl.searchParams.set('maxResults', '1')
      searchUrl.searchParams.set('key', key)
      const searchRes = await fetch(searchUrl.toString())
      if (!searchRes.ok) throw new Error(`YouTube search ${searchRes.status}`)
      const searchData = await searchRes.json()
      channelId = searchData.items?.[0]?.id?.channelId
      channelTitle = searchData.items?.[0]?.snippet?.title
    }

    if (!channelId) return null

    // Get channel stats
    const channelUrl = new URL('https://www.googleapis.com/youtube/v3/channels')
    channelUrl.searchParams.set('part', 'statistics,snippet,contentDetails')
    channelUrl.searchParams.set('id', channelId)
    channelUrl.searchParams.set('key', key)

    const chRes = await fetch(channelUrl.toString())
    if (!chRes.ok) throw new Error(`YouTube channels ${chRes.status}`)
    const chData = await chRes.json()
    const channel = chData.items?.[0]
    if (!channel) return { channelId, channelTitle }

    // Get recent videos
    const uploadsId: string | undefined =
      channel.contentDetails?.relatedPlaylists?.uploads
    let recentVideos: YouTubeData['recentVideos'] = []
    if (uploadsId) {
      const playlistUrl = new URL(
        'https://www.googleapis.com/youtube/v3/playlistItems',
      )
      playlistUrl.searchParams.set('part', 'snippet,contentDetails')
      playlistUrl.searchParams.set('playlistId', uploadsId)
      playlistUrl.searchParams.set('maxResults', '5')
      playlistUrl.searchParams.set('key', key)
      const plRes = await fetch(playlistUrl.toString())
      if (plRes.ok) {
        const plData = await plRes.json()
        type Item = {
          contentDetails?: { videoId?: string; videoPublishedAt?: string }
          snippet?: { title?: string; publishedAt?: string }
        }
        const items: Item[] = plData.items || []
        const videoIds = items
          .map((it) => it.contentDetails?.videoId)
          .filter((v): v is string => Boolean(v))
        // Get view counts
        const statsUrl = new URL('https://www.googleapis.com/youtube/v3/videos')
        statsUrl.searchParams.set('part', 'statistics')
        statsUrl.searchParams.set('id', videoIds.join(','))
        statsUrl.searchParams.set('key', key)
        const stRes = await fetch(statsUrl.toString())
        const stData = stRes.ok ? await stRes.json() : { items: [] }
        const statsById: Record<string, number> = {}
        type StatItem = { id?: string; statistics?: { viewCount?: string } }
        for (const v of (stData.items as StatItem[]) || []) {
          if (v.id) statsById[v.id] = parseInt(v.statistics?.viewCount || '0', 10)
        }
        recentVideos = items.map((it) => ({
          title: it.snippet?.title || '',
          publishedAt: it.contentDetails?.videoPublishedAt || it.snippet?.publishedAt || '',
          views: statsById[it.contentDetails?.videoId || ''] || 0,
        }))
      }
    }

    return {
      channelId,
      channelTitle: channel.snippet?.title,
      subscriberCount: parseInt(channel.statistics?.subscriberCount || '0', 10),
      videoCount: parseInt(channel.statistics?.videoCount || '0', 10),
      viewCount: parseInt(channel.statistics?.viewCount || '0', 10),
      recentVideos,
    }
  } catch (err) {
    console.error('[youtube] error:', err)
    throw err
  }
}
