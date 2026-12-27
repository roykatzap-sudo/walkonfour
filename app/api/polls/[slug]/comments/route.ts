import { alertPendingComment } from '@/lib/pollAlerts'
import { addComment, deleteOwnComment, listComments } from '@/lib/pollComments'
import { cleanText } from '@/lib/pollModeration'
import { isVoterKey, optionCount } from '@/lib/pollVotes'
import { guardWrite, pollFail, pollOk } from '@/lib/pollGuard'
import { COMMENT_MAX, NICK_MAX } from '@/lib/polls'

export const dynamic = 'force-dynamic'

/** ציבורי: התגובות המוצגות, מהחדשה לישנה. */
export async function GET(_req: Request, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  if (!optionCount(params.slug)) return pollFail('poll', 404)
  const comments = await listComments(params.slug)
  return comments ? pollOk({ comments }, 'public, max-age=0, s-maxage=5, stale-while-revalidate=10') : pollFail('unavailable', 503)
}

/** ציבורי: תגובה חדשה. עולה מיד אם עברה את הסינון, אחרת מחכה לבדיקה. */
export async function POST(req: Request, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const bad = guardWrite(req, params.slug, 4000, [['poll-comment', 3, 60_000], ['poll-comment-h', 15, 3_600_000]])
  if (bad) return bad

  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null
  // שדה שאדם לא רואה. מי שמילא אותו הוא בוט: עונים כרגיל ולא שומרים.
  if (b?.website) return pollOk({ status: 'pending' })
  if (!isVoterKey(b?.voter)) return pollFail('voter', 400)
  if (typeof b.body === 'string' && Array.from(b.body.trim()).length > COMMENT_MAX) return pollFail('long', 400)
  const body = cleanText(b.body, COMMENT_MAX)
  if (Array.from(body).length < 2) return pollFail('short', 400)

  const done = await addComment({ poll: params.slug, voter: b.voter, body, nick: cleanText(b.nick, NICK_MAX, true) || null, showCity: b.showCity === true })
  if (!done) return pollFail('unavailable', 503)
  if (done === 'novote') return pollFail('novote', 403)
  if (done === 'limit') return pollFail('limit', 429)
  // מחכים לשליחה: בשרת של Vercel פעולה שנשארת ברקע אחרי התשובה עלולה להיקטע.
  if (done.status === 'pending') await alertPendingComment()
  return pollOk(done)
}

/** ציבורי: מחיקה של תגובה על ידי מי שכתב אותה. */
export async function DELETE(req: Request, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const bad = guardWrite(req, params.slug, 500, [['poll-comment-del', 10, 60_000]])
  if (bad) return bad
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null
  const id = b?.id
  if (!isVoterKey(b?.voter) || typeof id !== 'number' || !Number.isSafeInteger(id)) return pollFail('input', 400)
  const done = await deleteOwnComment(params.slug, id, b.voter)
  return done === null ? pollFail('unavailable', 503) : done ? pollOk({}) : pollFail('gone', 404)
}
