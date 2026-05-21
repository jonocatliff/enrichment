import type { GoogleReviews } from '../supabase'

// Uses Google Places API "Find Place" + "Place Details"
// Docs: https://developers.google.com/maps/documentation/places/web-service/

export async function fetchGoogleReviews(
  query: string,
): Promise<GoogleReviews | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY
  if (!key) {
    console.warn('[google-places] GOOGLE_PLACES_API_KEY not set — skipping reviews')
    return null
  }
  if (!query || query.trim() === '') return null

  try {
    // Step 1: Find the place
    const findUrl = new URL(
      'https://maps.googleapis.com/maps/api/place/findplacefromtext/json',
    )
    findUrl.searchParams.set('input', query)
    findUrl.searchParams.set('inputtype', 'textquery')
    findUrl.searchParams.set('fields', 'place_id,name,rating,user_ratings_total')
    findUrl.searchParams.set('key', key)

    const findRes = await fetch(findUrl.toString())
    if (!findRes.ok) throw new Error(`Find place ${findRes.status}`)
    const findData = await findRes.json()
    const candidate = findData.candidates?.[0]
    if (!candidate?.place_id) {
      return { totalReviews: 0 }
    }

    // Step 2: Place details for review themes
    const detailUrl = new URL(
      'https://maps.googleapis.com/maps/api/place/details/json',
    )
    detailUrl.searchParams.set('place_id', candidate.place_id)
    detailUrl.searchParams.set(
      'fields',
      'rating,user_ratings_total,reviews',
    )
    detailUrl.searchParams.set('key', key)

    const detailRes = await fetch(detailUrl.toString())
    if (!detailRes.ok) throw new Error(`Place details ${detailRes.status}`)
    const detailData = await detailRes.json()
    const result = detailData.result || {}
    const reviews: Array<{ text?: string; rating?: number }> = result.reviews || []

    // Quick sentiment classification based on average review rating
    const avgRating = result.rating ?? candidate.rating
    const sentiment =
      avgRating >= 4.5 ? 'overwhelmingly positive'
      : avgRating >= 4.0 ? 'positive'
      : avgRating >= 3.0 ? 'mixed'
      : 'negative'

    return {
      placeId: candidate.place_id,
      rating: avgRating,
      totalReviews: result.user_ratings_total ?? candidate.user_ratings_total ?? 0,
      recentSentiment: sentiment,
      topThemes: reviews.slice(0, 5).map((r) => (r.text || '').slice(0, 120)),
    }
  } catch (err) {
    console.error('[google-places] error:', err)
    throw err
  }
}
