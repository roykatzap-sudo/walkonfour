import { NextResponse } from 'next/server'
import { getPoll } from '@/lib/polls'
import { communities } from '@/lib/communities'

export const dynamic = 'force-dynamic'

/**
 * הכתובת הקצרה לפוסטים: walkonfour.org/p/beach/netanya
 * מפנה לסקר עם העיר מסומנת מראש ועם תיוג, כדי לדעת איזה פוסט הביא אנשים.
 * פייסבוק עוקב אחרי ההפניה וקורא את הכותרת והתמונה מעמוד הסקר עצמו.
 */
export function GET(req: Request, { params }: { params: { slug: string; city?: string[] } }) {
  const poll = getPoll(params.slug.toLowerCase())
  const to = new URL(poll ? `/polls/${poll.slug}` : '/polls', req.url)
  if (poll) {
    const wanted = params.city?.[0]?.toLowerCase()
    const city = communities.find((c) => c.slug === wanted)?.slug
    if (city) to.searchParams.set('city', city)
    to.searchParams.set('utm_source', 'fb_post')
    to.searchParams.set('utm_campaign', ['poll', poll.slug, city].filter(Boolean).join('-'))
  }
  return NextResponse.redirect(to, { status: 302, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } })
}
