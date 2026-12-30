import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import { readSessionEdge, COMMUNITY_COOKIE } from '@/lib/community/sessionEdge'

/**
 * שער השקה: בשלב הראשון רק תוכן וכלים פתוחים. כל החלקים האינטראקטיביים
 * חסומים ומפנים ל"/soon" - חוץ מ-/community שזו הקהילה הסגורה בהקמה
 * (דורש OTP login + הסכמה).
 */
const GATED_PREFIXES = [
  '/auth', '/profile', '/saved', '/start',
  '/communities',
  '/forum', '/events', '/groups', '/wall', '/lost-found', '/leaderboard',
  '/market', '/petsitting', '/adopt', '/digest',
  '/health-tracker', '/premium',
]

/** /community/* פתוח כפלטפורמה, אבל דורש session - חוץ מ-login/onboarding */
const COMMUNITY_PUBLIC = ['/community/login', '/community/onboarding']

/**
 * הכתובת כמו שהנתב של Next מבין אותה. בלי זה, אות אחת מקודדת (%77all) או לוכסן
 * מקודד בסוף (wall%2F) עקפו את השער. מפענחים שוב ושוב, כי אפשר לקודד פעמיים.
 */
function normalizePath(raw: string): string | null {
  let p = raw
  try {
    for (let i = 0; i < 5; i++) {
      const next = decodeURIComponent(p)
      if (next === p) break
      p = next
    }
  } catch {
    return null
  }
  p = p.replace(/\\/g, '/').replace(/\/{2,}/g, '/').toLowerCase()
  return p.length > 1 ? p.replace(/\/+$/, '') || '/' : p
}

/**
 * משווים רק את החלק הראשון של הכתובת, בלי סיומת. כך גם /forum.rsc, /forum.html
 * ו-/forum/a.png נחשבים /forum. אין באתר עמוד פתוח ששמו הוא שם חסום עם נקודה.
 */
function isGated(pathname: string): boolean {
  const first = '/' + pathname.split('/')[1].split('.')[0]
  return GATED_PREFIXES.includes(first)
}

function isCommunityProtected(pathname: string): boolean {
  if (!pathname.startsWith('/community')) return false
  return !COMMUNITY_PUBLIC.some((p) => pathname === p || pathname.startsWith(p + '/'))
}

export async function middleware(request: NextRequest) {
  const pathname = normalizePath(request.nextUrl.pathname)
  if (pathname === null) return new NextResponse('Bad Request', { status: 400 })
  if (isGated(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = '/soon'
    url.search = ''
    return NextResponse.redirect(url)
  }
  if (isCommunityProtected(pathname)) {
    const token = request.cookies.get(COMMUNITY_COOKIE)?.value
    const session = await readSessionEdge(token)
    if (!session || session.userId === -1) {
      const url = request.nextUrl.clone()
      url.pathname = '/community/login'
      url.search = ''
      return NextResponse.redirect(url)
    }
  }
  return await updateSession(request)
}

/**
 * כל הפעלה של הקוד הזה עולה זמן שרת ותעבורה ב-Vercel, והמכסה החינמית משותפת לשני האתרים
 * (ב-30.12.2026 היא נגמרה ושניהם ירדו). לכן השער לא רץ על המדורים הפתוחים שרשומים כאן:
 * העמודים שלהם מוכנים מראש, או שאין בהם מה לחסום.
 * הרשימה היא של מה שמותר לדלג עליו. כל כתובת אחרת, גם מקודדת או לא מוכרת, עוברת בשער.
 * לא להוסיף לכאן שם שמופיע ב-GATED_PREFIXES, ולא את community, auth או admin.
 * סיומת של קובץ לא מספיקה כדי לדלג: /events/d1.png עקפה פעם את השער.
 * כתובת עם שתי נקודות או לוכסן הפוך (/guides/../forum) תמיד עוברת בשער.
 * Next דורש שהרשימה תהיה כתובה כאן כטקסט קבוע, ולא משתנה.
 */
export const config = {
  matcher: [
    '/((?!$|(?!.*(?:\\.\\.|%2[eE]|%5[cC]))(?:_next/static|art|cards|breeds-wc|film|wof|api|og|p|go|data|embed|ru|accessibility|articles|breeds|businesses|calculator|canaan-dog|checklists|cities|city|compare|contact|cookies|credits|dog-age|dog-food-prices|dog-friendly|dog-parks|emergency|facebook|faq|food|food-calculator|for-sites|glossary|guides|health|how-we-check|laws|map|match|names|near-me|polls|post-kit|prices|privacy|questions|quiz|rabies-map|search|soon|terms|tools|unsubscribe|vet|waitlist|walks|welcome|whats-new)(?:/|$)|(?:_next/image|favicon\\.ico|icon\\.png|icon-96\\.png|badge\\.svg|robots\\.txt|sitemap\\.xml|llms\\.txt|search-index\\.json|search-parks\\.json|hero-opener(?:-640|-780)?\\.(?:png|webp))$).*)',
  ],
}
