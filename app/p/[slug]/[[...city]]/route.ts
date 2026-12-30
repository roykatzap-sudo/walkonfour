import { NextResponse } from 'next/server'
import { getPoll } from '@/lib/polls'
import { resolvePollCity } from '@/lib/pollCities'

export const dynamic = 'force-dynamic'

const SHARE_SOURCE = new Map([['wa', 'wa_share'], ['fb', 'fb_share'], ['link', 'link_share']])

/**
 * הכתובת הקצרה לפוסטים: walkonfour.org/p/beach/netanya
 * מפנה לסקר עם העיר מסומנת מראש ועם תיוג, כדי לדעת איזה פוסט הביא אנשים.
 * פייסבוק עוקב אחרי ההפניה וקורא את הכותרת והתמונה מעמוד הסקר עצמו.
 */
export async function GET(
  req: Request,
  props: { params: Promise<{ slug: string; city?: string[] }> }
) {
  const params = await props.params;
  const poll = getPoll(params.slug.toLowerCase())
  const to = new URL(poll ? `/polls/${poll.slug}` : '/polls', req.url)
  if (poll) {
    const city = resolvePollCity(params.city?.[0])?.slug
    if (city) to.searchParams.set('city', city)
    // ?s= מגיע מכפתורי השיתוף שאחרי ההצבעה. בלעדיו זה קישור מפוסט בקבוצה, כמו קודם.
    const shared = SHARE_SOURCE.get(new URL(req.url).searchParams.get('s') ?? '')
    to.searchParams.set('utm_source', shared ?? 'fb_post')
    to.searchParams.set('utm_campaign', ['poll', poll.slug, city].filter(Boolean).join('-'))
  }
  return NextResponse.redirect(to, { status: 302, headers: { 'Cache-Control': 'public, max-age=0, s-maxage=86400', 'X-Robots-Tag': 'noindex, nofollow' } })
}
