import { NextResponse } from 'next/server'
import { polls } from '@/lib/polls'
import { pollTotals } from '@/lib/pollVotes'

export const dynamic = 'force-dynamic'

/** ציבורי: סך ההצבעות בכל סקר. */
export async function GET() {
  const all = await pollTotals()
  if (!all) return NextResponse.json({ ok: false, error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  const totals = Object.fromEntries(polls.map((p) => [p.slug, all[p.slug] ?? 0]))
  return NextResponse.json({ ok: true, totals }, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=10, stale-while-revalidate=20' } })
}
