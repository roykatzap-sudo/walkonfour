import { QA_POLL, castVote, isVoterKey, optionCount, pollResults, removeQaVote } from '@/lib/pollVotes'
import { guardWrite, pollFail, pollOk } from '@/lib/pollGuard'
import { getPollCity } from '@/lib/pollCities'

export const dynamic = 'force-dynamic'

/** ציבורי: התוצאות של סקר אחד. */
export async function GET(_req: Request, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  if (!optionCount(params.slug)) return pollFail('poll', 404)
  const results = await pollResults(params.slug)
  return results ? pollOk({ results }, 'public, max-age=0, s-maxage=3, stale-while-revalidate=5') : pollFail('unavailable', 503)
}

/** ציבורי: הצבעה, או שינוי של הצבעה קיימת עם אותו מפתח. */
export async function POST(req: Request, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const slug = params.slug
  // הסף גבוה יחסית כי ברשת סלולרית הרבה אנשים חולקים כתובת אחת.
  const bad = guardWrite(req, slug, 500, [['poll', 30, 60_000], [`poll:${slug}`, 60, 3_600_000]])
  if (bad) return bad

  const body = (await req.json().catch(() => null)) as { opt?: unknown; city?: unknown; voter?: unknown } | null
  const opt = body?.opt
  const city = body?.city
  if (typeof opt !== 'number' || !Number.isInteger(opt) || opt < 0 || opt >= optionCount(slug)) return pollFail('opt', 400)
  if (!isVoterKey(body?.voter)) return pollFail('voter', 400)
  if (city !== undefined && city !== null && !getPollCity(city)) return pollFail('city', 400)

  const results = await castVote({ slug, opt, city: city as string | null | undefined, voter: body.voter })
  return results ? pollOk({ results }) : pollFail('unavailable', 503)
}

/** ניקוי אחרי בדיקה, בסקר הבדיקה בלבד. */
export async function DELETE(req: Request, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  if (params.slug !== QA_POLL) return pollFail('poll', 404)
  const bad = guardWrite(req, params.slug, 500, [['poll-qa', 10, 60_000]])
  if (bad) return bad
  const body = (await req.json().catch(() => null)) as { voter?: unknown } | null
  if (!isVoterKey(body?.voter)) return pollFail('voter', 400)
  const done = await removeQaVote(body.voter)
  return done === null ? pollFail('unavailable', 503) : pollOk({ removed: done })
}
