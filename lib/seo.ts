import shareCards from './shareCards.json'
import type { Metadata } from 'next'

/**
 * עוזרי SEO מרכזיים לקהילה על ארבע.
 *
 * אזור ה-SEO מספק כאן helpers וקבועים מרכזיים - עמודים קיימים
 * (וכאלה שייווצרו בעתיד) מייבאים אותם כדי לא לשכפל לוגיקה.
 * ה-layout הראשי כבר צורך מכאן את הקבועים (SITE_URL/SITE_NAME וכו')
 * ומגדיר metadataBase; buildMetadata זמין לאימוץ הדרגתי בשאר העמודים.
 *
 * הפונקציות כאן מחזירות URLs מוחלטים (https://walkonfour.org/...) כדי
 * ש-canonical ו-og:url יהיו תקינים גם כשנקראים מחוץ להקשר של metadataBase.
 */

/**
 * בסיס הכתובת של האתר. ללא סלאש בסוף.
 * ניתן להגדרה דרך NEXT_PUBLIC_SITE_URL (למשל כתובת staging/מנהרה),
 * כך ש-canonical, og:url ו-og:image יצביעו לכתובת שבאמת זמינה לסורקים.
 * ברירת מחדל: דומיין הפרודקשן.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://walkonfour.org').replace(/\/+$/, '')

/** שם המותג - לשימוש בכותרות ובסכמות. */
export const SITE_NAME = 'קהילה על ארבע'

/** סלוגן קצר לתיאורי ברירת מחדל - ספציפי וכן, בלי superlatives. */
export const SITE_TAGLINE = 'מדריכי גזעים, כלים ומפת גינות לבעלי כלבים בישראל'

/** שפה ולוקאל ל-Open Graph. */
export const SITE_LOCALE = 'he_IL'

/**
 * כרטיסי השיתוף מוכנים מראש כקבצים ב-public/cards (scripts/build-share-cards.mjs), כי ציור שלהם
 * בכל בקשה שרף את המכסה של Vercel (30.12.2026). כרטיס עם טקסט חדש שעוד לא נבנה מצויר ב-/og כמו קודם,
 * אז שום דבר לא נשבר אם שכחו להריץ את הסקריפט.
 */
const CARDS = new Set<string>(shareCards)

/** מזהה קצר לפי הטקסט של הכרטיס. אותה פונקציה בדיוק נמצאת בסקריפט. */
export function cardId(s: string): string {
  let a = 0xdeadbeef, b = 0x41c6ce57
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    a = Math.imul(a ^ c, 2654435761)
    b = Math.imul(b ^ c, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36)
}

/**
 * בונה כתובת לתמונת OG דינמית (מחולל /og) עם כותרת/תת-כותרת/תגית.
 * מחזיר נתיב יחסי - Next יהפוך אותו למוחלט לפי metadataBase.
 */
export function ogImageUrl(opts: { title?: string; subtitle?: string; tag?: string } = {}): string {
  const p = new URLSearchParams()
  if (opts.title) p.set('title', opts.title)
  if (opts.subtitle) p.set('subtitle', opts.subtitle)
  if (opts.tag) p.set('tag', opts.tag)
  // v = גרסת העיצוב של הכרטיס. מעלים אותה כשהכרטיס משתנה, כדי שפייסבוק וואטסאפ
  // לא ימשיכו להציג את התמונה הישנה מהמטמון. (v=2: יישור לימין ושם המותג בסדר הנכון.)
  p.set('v', '2')
  const id = cardId(p.toString())
  return CARDS.has(id) ? `/cards/${id}.jpg` : `/og?${p.toString()}`
}

/** תמונת שיתוף ברירת מחדל: כרטיס טקסט של האתר (1200x630).
 *  עד 12.2026 היה כאן קובר עם אנשים שנוצרו בבינה מלאכותית לצד שמות אזורים, כאילו הם חברי קהילה. לא מחזירים. */
export const DEFAULT_OG_IMAGE = ogImageUrl({ title: SITE_TAGLINE, subtitle: 'מסלולי טיול, מדריכי ערים וחוקים על כלבים' })

/**
 * בונה URL מוחלט ומנורמל מנתיב יחסי.
 * - מבטיח סלאש פותח יחיד.
 * - מסיר סלאש סוגר מיותר (פרט לשורש).
 */
export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//i.test(path)) return path
  const clean = `/${path}`.replace(/\/{2,}/g, '/')
  const trimmed = clean.length > 1 ? clean.replace(/\/+$/, '') : clean
  return `${SITE_URL}${trimmed}`
}

/** קיצוץ תיאור לאורך ידידותי למנועי חיפוש (≈160 תווים), בלי לחתוך מילה. */
export function clampDescription(text: string, max = 160): string {
  const normalized = text.replace(/\s+/g, ' ').trim()
  if (normalized.length <= max) return normalized
  const cut = normalized.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim()}…`
}

export type PageMetaInput = {
  /** כותרת העמוד (בלי שם המותג - הוא יתווסף לפי הצורך). */
  title: string
  /** תיאור העמוד. ייחתך ל-160 תווים. */
  description?: string
  /** נתיב יחסי של העמוד, לצורך canonical ו-og:url. */
  path?: string
  /** תמונת שיתוף (יחסית או מוחלטת). ברירת מחדל: תמונת המותג. */
  image?: string
  /** סוג ה-Open Graph. ברירת מחדל: website. */
  type?: 'website' | 'article' | 'profile'
  /** אם true - לא להוסיף את שם המותג לכותרת (כשהוא כבר מוכל בה). */
  rawTitle?: boolean
  /** מניעת אינדוקס (לעמודים פרטיים/טפסים). */
  noindex?: boolean
  /** מטא-דאטה של מאמר (לעמודי תוכן). */
  article?: {
    publishedTime?: string
    modifiedTime?: string
    authors?: string[]
    section?: string
  }
}

/**
 * בונה אובייקט Metadata עשיר ועקבי (title, description, canonical,
 * Open Graph, Twitter, robots) מתוך קלט מינימלי.
 *
 * שימוש לדוגמה בעמוד:
 *   export const metadata = buildMetadata({
 *     title: 'פורום הקהילה',
 *     description: '...',
 *     path: '/forum',
 *   })
 */
/** מוסיף את שם האתר לכותרת רק כשזה נכנס. גוגל חותך כותרות ארוכות (~65 תווים בעברית),
 *  ועדיף שיראו את הנושא המלא מאשר "· קהילה על ארבע" חתוך. */
export const TITLE_MAX = 65
export function withSiteName(title: string): string {
  const full = `${title} · ${SITE_NAME}`
  return full.length <= TITLE_MAX ? full : title
}

export function buildMetadata(input: PageMetaInput): Metadata {
  const {
    title,
    description,
    path = '/',
    image,
    type = 'website',
    rawTitle = false,
    noindex = false,
    article,
  } = input

  const fullTitle = rawTitle || title.includes(SITE_NAME) ? title : withSiteName(title)
  const desc = clampDescription(description ?? SITE_TAGLINE)
  const url = absoluteUrl(path)
  // אם לא סופקה תמונה ספציפית - משתמשים בכרטיס ברירת המחדל.
  // תמונת Unsplash: חותכים ל-1200x630 ומצהירים על המידות, אחרת פייסבוק מציג את השיתוף
  // הראשון של קישור חדש בלי תמונה (ראינו את זה במדריך האימוץ, 7.12.2026).
  let imageUrl = image
  const isUnsplash = !!imageUrl && imageUrl.includes('images.unsplash.com')
  if (isUnsplash && imageUrl) {
    const u = new URL(imageUrl)
    u.searchParams.set('w', '1200')
    u.searchParams.set('h', '630')
    u.searchParams.set('fit', 'crop')
    imageUrl = u.toString()
  }
  const ogImage = absoluteUrl(imageUrl ?? DEFAULT_OG_IMAGE)
  // מידות התמונה: בלעדיהן פייסבוק לא מציג תמונה בשיתוף הראשון של קישור חדש
  // (הוא מוריד אותה ברקע, והתצוגה המקדימה יוצאת בלי תמונה).
  const ogDims = /\/(og(\/duel)?(\?|$)|cards\/)/.test(ogImage) || isUnsplash
    ? { width: 1200, height: 630 }
    : {}

  const meta: Metadata = {
    title: fullTitle,
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle,
      description: desc,
      url,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      type,
      images: [{ url: ogImage, alt: fullTitle, ...ogDims }],
      ...(article
        ? {
            publishedTime: article.publishedTime,
            modifiedTime: article.modifiedTime,
            authors: article.authors,
            section: article.section,
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: desc,
      images: [ogImage],
    },
  }

  if (noindex) {
    meta.robots = { index: false, follow: false }
  }

  return meta
}
