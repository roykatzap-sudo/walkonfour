import { NextResponse } from 'next/server'
import { CITY_BOARD_MIN, polls } from '@/lib/polls'
import { pollOverview } from '@/lib/pollVotes'

export const dynamic = 'force-dynamic'

/** ציבורי: סך ההצבעות בכל סקר, וכמה הצביעו מכל עיר (רק ערים מ-CITY_BOARD_MIN הצבעות). */
export async function GET() {
  const all = await pollOverview()
  if (!all) return NextResponse.json({ ok: false, error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  const totals = Object.fromEntries(polls.map((p) => [p.slug, all.totals[p.slug] ?? 0]))
  const cities = Object.fromEntries(Object.entries(all.cities).filter(([, n]) => n >= CITY_BOARD_MIN))
  return NextResponse.json({ ok: true, totals, cities }, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=120' } })
}
