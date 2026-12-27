import { alertPendingComment } from '@/lib/pollAlerts'
import { markComment } from '@/lib/pollComments'
import { QA_POLL, isVoterKey } from '@/lib/pollVotes'
import { guardWrite, pollFail, pollOk } from '@/lib/pollGuard'

export const dynamic = 'force-dynamic'

/** ציבורי: אהבתי, ביטול אהבתי, או דיווח על תגובה. */
export async function POST(req: Request, props: { params: Promise<{ slug: string; id: string }> }) {
  const params = await props.params;
  const id = Number(params.id)
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2_147_483_647) return pollFail('id', 400)
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null
  const action = b?.action
  if (action !== 'like' && action !== 'unlike' && action !== 'report') return pollFail('action', 400)

  // דיווח אחד לתגובה מאותה רשת בשעה, כדי שאדם אחד לא יסתיר תגובות של אחרים.
  const bad = guardWrite(req, params.slug, 500, action === 'report'
    ? [['poll-report', 5, 60_000], [`poll-report:${id}`, params.slug === QA_POLL ? 5 : 1, 3_600_000]]
    : [['poll-like', 40, 60_000]])
  if (bad) return bad
  if (!isVoterKey(b?.voter)) return pollFail('voter', 400)

  const done = await markComment({ poll: params.slug, id, voter: b.voter, kind: action === 'report' ? 'report' : 'like', on: action !== 'unlike' })
  if (!done) return pollFail('unavailable', 503)
  if (done === 'gone') return pollFail('gone', 404)
  if (done.hidden) await alertPendingComment()
  return pollOk(done)
}
