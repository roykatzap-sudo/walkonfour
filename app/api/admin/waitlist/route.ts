import { NextResponse } from 'next/server'
import { waitlistDelete, waitlistList } from '@/lib/waitlist'
import { adminTokenSet, isAdminRequest } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  if (!adminTokenSet()) {
    return NextResponse.json({ ok: false, configured: false, error: 'admin_unconfigured' }, { status: 503 })
  }
  if (!isAdminRequest(req)) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 })
  }
  const rows = await waitlistList()
  return NextResponse.json({ ok: true, configured: true, count: rows.length, rows })
}

/** אדמין: מחיקה לתמיד, לבקשת האדם שהפרטים שלו. */
export async function DELETE(req: Request) {
  if (!adminTokenSet()) return NextResponse.json({ ok: false, error: 'admin_unconfigured' }, { status: 503 })
  if (!isAdminRequest(req)) return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  const id = Number(body?.id)
  if (!Number.isSafeInteger(id) || id <= 0) return NextResponse.json({ ok: false, error: 'input' }, { status: 400 })
  return NextResponse.json({ ok: await waitlistDelete(id) })
}
