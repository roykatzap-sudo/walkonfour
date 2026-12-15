import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'

/**
 * הנחיות סריקה לרובוטים (Next.js 14 native) - /robots.txt.
 *
 * מאפשר סריקה של כל התוכן הציבורי, חוסם אזורים פרטיים/פעולתיים
 * (התחברות, הרשמה, פרופיל, יצירת אירוע/פוסט), ומפנה למפת האתר.
 *
 * עמודים עם תג noindex (/post-kit, /businesses/apply) לא נחסמים כאן: סורק שחסום
 * לא רואה את התג, והכתובת עלולה להופיע בתוצאות בלי תוכן.
 *
 * אין כלל נפרד לסורקי בינה מלאכותית, ולכן כולם מורשים לפי הכלל הכללי: גם סורקי
 * חיפוש (OAI-SearchBot, PerplexityBot, Claude-SearchBot, bingbot) וגם סורקי אימון
 * (GPTBot, ClaudeBot, Google-Extended). חסימת אימון היא החלטה של בעל האתר. אם תתקבל,
 * חוסמים רק את סורקי האימון. נבדק מול התיעוד הרשמי ב-16.12.2026.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/auth/',
          '/profile',
          '/forum/new',
          '/events/create',
          '/saved',
          '/market/post-ad',
          '/go/',
          '/og/post',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
