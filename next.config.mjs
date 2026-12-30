import { readFileSync } from 'node:fs'

// הפניות של עמודי הגינות (ערים וכפילויות). נוצר ונבדק ע"י scripts/check-park-pages.ts
const parkRedirects = JSON.parse(readFileSync(new URL('./lib/parkRedirects.json', import.meta.url), 'utf8'))

/** @type {import('next').NextConfig} */

// CSP מאוזן: מגן מפני clickjacking/הזרקת base/חטיפת טפסים/אובייקטים,
// ומאפשר את המשאבים שהאתר באמת צריך (סגנונות inline, תמונות unsplash,
// אריחי מפה, supabase, אנליטיקה). unsafe-inline נדרש בגלל ה-inline styles
// וה-hydration של Next; img/connect פתוחים ל-https כי המפה/הגיאוקודינג
// מושכים מכמה דומיינים. unsafe-eval רק בפיתוח: next dev צריך אותו, האתר הבנוי לא.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https:",
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), payment=(), usb=(), geolocation=(self)' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
]

const embedHeaders = [
  { key: 'Content-Security-Policy', value: "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors *" },
  { key: 'X-Robots-Tag', value: 'noindex' },
  ...securityHeaders.filter((h) => !['Content-Security-Policy', 'X-Frame-Options'].includes(h.key)),
]

const nextConfig = {
  poweredByHeader: false, // לא לחשוף X-Powered-By: Next.js
  // בלי זה, Next 15 שולח את <title> ותגי השיתוף של עמודים דינמיים (סקרים) בתוך ה-body, אחרי התוכן.
  htmlLimitedBots: /.*/,
  // האתר לא משתמש ב-next/image. unoptimized סוגר את /_next/image, שאחרת כל אחד יכול להקטין דרכו תמונות של אחרים.
  images: { unoptimized: true },
  async headers() {
    // /embed/* הוא הדבר היחיד שמותר להציג בתוך אתר אחר: רשימת גינות סטטית, בלי סקריפטים, עוגיות או טפסים.
    // כל שאר האתר נשאר חסום להטמעה.
    return [
      { source: '/', headers: securityHeaders },
      { source: '/:path((?!embed/).*)', headers: securityHeaders },
      { source: '/embed/:path*', headers: embedHeaders },
      // תמונות וסרטון: הדפדפן שומר שבוע ולא שואל שוב בכל דף. מחליפים תמונה? שם חדש או ?v= חדש.
      { source: '/:dir(wof|breeds-wc|film|cards)/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }] },
      { source: '/hero-opener:rest(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }] },
    ]
  },
  async rewrites() {
    return {
      // סקר עם עיר בקישור: אותו דף, עם תמונת השיתוף של העיר. כך אין צורך לבנות את דף הסקר בכל כניסה.
      beforeFiles: [
        { source: '/polls/:slug', has: [{ type: 'query', key: 'city', value: '(?<city>[a-z-]{2,30})' }], destination: '/polls/:slug/in/:city' },
      ],
      afterFiles: [],
      fallback: [],
    }
  },
  async redirects() {
    return [
      ...parkRedirects.map((r) => ({ ...r, permanent: true })),
      // עמוד האודות הוסר. העמוד שעונה היום על "מי כותב כאן ואיך בודקים" הוא /how-we-check.
      // לעמודי /food/<מזון> אין אינדקס משלהם: הרשימה המלאה היא במדריך.
      { source: '/food', destination: '/guides/what-dogs-can-eat', permanent: true },
      { source: '/about', destination: '/how-we-check', permanent: true },
    ]
  },
}

export default nextConfig
