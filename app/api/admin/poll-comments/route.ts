import { NextResponse } from 'next/server'
import { adminActOnComment, adminListComments, purgeRemovedPoll, removedPollsData, type CommentStatus } from '@/lib/pollComments'
import { pollsConfigured } from '@/lib/pollDb'
import { adminMailConfigured } from '@/lib/adminMail'
import { adminTokenSet, isAdminRequest } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'

function guard(req: Request): NextResponse | null {
  if (!adminTokenSet()) return NextResponse.json({ ok: false, configured: false, error: 'admin_unconfigured' }, { status: 503 })
  if (!isAdminRequest(req)) return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 })
  return null
}

const STATUSES: CommentStatus[] = ['pending', 'live', 'hidden']

export async function GET(req: Request) {
  const bad = guard(req)
  if (bad) return bad
  const want = new URL(req.url).searchParams.get('status') as CommentStatus | null
  const data = await adminListComments(want && STATUSES.includes(want) ? want : 'pending')
  if (!data) return NextResponse.json({ ok: false, configured: pollsConfigured(), error: 'unavailable' }, { status: 503 })
  return NextResponse.json({ ok: true, ...data, mail: adminMailConfigured(), removed: (await removedPollsData()) ?? [] })
}

export async function POST(req: Request) {
  const bad = guard(req)
  if (bad) return bad
  const body = await req.json().catch(() => ({}))
  if (body?.action === 'purge') {
    if (typeof body.poll !== 'string' || !body.poll) return NextResponse.json({ ok: false, error: 'input' }, { status: 400 })
    return NextResponse.json({ ok: await purgeRemovedPoll(body.poll) })
  }
  const id = body?.id
  const action = body?.action
  if (!Number.isSafeInteger(id) || (action !== 'approve' && action !== 'hide' && action !== 'delete')) {
    return NextResponse.json({ ok: false, error: 'input' }, { status: 400 })
  }
  return NextResponse.json({ ok: await adminActOnComment(id, action) })
}
