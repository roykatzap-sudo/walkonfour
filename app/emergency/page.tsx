import { EMERGENCY_CASES } from '@/lib/emergencyCases'
import type { Metadata } from 'next'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { JsonLd, breadcrumbSchema } from '@/components/seo/JsonLd'
import { ogImageUrl } from '@/lib/seo'
import { getGuide } from '@/lib/guides'
import { GroupLink } from '@/components/shared/GroupLink'
import { OfflineSave } from '@/components/emergency/OfflineSave'

const TITLE = 'כלב במצב חירום: מה עושים עכשיו'
const DESC =
  'תשובות קצרות למצבי חירום עם כלב בישראל: כלב שאבד, הכשת נחש, חשש לכלבת, רעל, שוקולד, פרכוס, מכת חום ואזעקות. לכל מצב תשובה של כמה שורות וקישור למדריך המלא.'
const OG = ogImageUrl({ title: 'כלב במצב חירום', subtitle: 'מה עושים עכשיו, בכמה שורות', tag: 'חירום' })

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/emergency' },
  openGraph: { title: TITLE, description: DESC, url: '/emergency', type: 'website', locale: 'he_IL', images: [{ url: OG, width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESC, images: [OG] },
}

const CASES = EMERGENCY_CASES

/** חיפוש במפות של הטלפון. אנחנו לא מחזיקים רשימת מרפאות ולא ממליצים על אחת. */
const CLINIC_SEARCH = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('מרפאת חירום וטרינרית')}`

/** בלחץ קשה לסרוק 24 שורות. מצב שלא משויך לאף קבוצה מופיע בקבוצה הריקה. */
const GROUPS: { name: string; slugs: string[] }[] = [
  { name: 'אכל משהו', slugs: ['dog-ate-chocolate', 'dog-ate-grapes', 'rat-poison', 'xylitol', 'human-medicines', 'onion-garlic'] },
  { name: 'מרגיש לא טוב', slugs: [] },
  { name: 'נפגע, ננשך או נעקץ', slugs: ['dog-first-aid', 'dog-snake-bite-viper', 'rabies-israel-2026', 'summer-heat', 'bee-sting', 'processionary-caterpillar-dogs', 'dog-ticks-ehrlichiosis', 'dog-limping'] },
  { name: 'אבד, נמצא או נבהל', slugs: ['lost-dog-first-24-hours', 'found-dog-what-to-do', 'dog-sirens-safe-room'] },
]

export default function EmergencyPage() {
  const items = CASES.map((c) => ({ ...c, guide: getGuide(c.slug) })).filter((c) => c.guide?.quickAnswer)
  const placed = new Set(GROUPS.flatMap((g) => g.slugs))
  const groups = GROUPS.map((g) => ({
    name: g.name,
    items: [...g.slugs.flatMap((s) => items.filter((c) => c.slug === s)), ...(g.slugs.length === 0 ? items.filter((c) => !placed.has(c.slug)) : [])],
  })).filter((g) => g.items.length > 0)

  return (
    <main className="page page-narrow" style={{ maxWidth: 860 }}>
      <JsonLd data={[breadcrumbSchema([{ name: 'דף הבית', path: '/' }, { name: 'מצבי חירום', path: '/emergency' }])]} />
      <span className="section-tag">מצבי חירום</span>
      <h1 className="page-title" style={{ fontSize: 'clamp(30px,4.6vw,44px)' }}>כלב במצב חירום: מה עושים עכשיו</h1>
      <p className="page-sub" style={{ maxWidth: 660 }}>
        לכל מצב יש כאן תשובה של כמה שורות, וקישור למדריך המלא עם המקורות. <a href="#offline" className="link kv-tap">אפשר לשמור את העמוד גם לשימוש בלי קליטה</a>
      </p>

      <div
        role="note"
        style={{ background: '#fff4f2', border: '1px solid rgba(198,40,40,.35)', borderInlineStart: '5px solid #c62828', borderRadius: 14, padding: '16px 20px', margin: '0 0 26px' }}
      >
        <p style={{ margin: 0, fontSize: 17, lineHeight: 1.75, color: '#3a1a16', fontWeight: 700 }}>
          במצב חירום רפואי מתקשרים קודם כול לווטרינר או למרפאת חירום וטרינרית. העמוד הזה הוא מידע כללי, והוא לא מחליף אותם.
        </p>
      </div>

      <p style={{ margin: '0 0 26px' }}>
        <a
          href={CLINIC_SEARCH}
          target="_blank"
          rel="noopener noreferrer"
          className="btn"
          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 52, padding: '0 26px', borderRadius: 999, background: '#b3261e', color: '#fff', fontWeight: 800, fontSize: 17.5, textDecoration: 'none' }}
        >
          מרפאת חירום קרובה, במפות
        </a>
        <span style={{ display: 'block', marginTop: 8, fontSize: 16, lineHeight: 1.6, color: '#5a4d3f' }}>
          נפתח חיפוש בגוגל מפות. התוצאות הן של גוגל, ולא המלצה שלנו. מתקשרים לפני שנוסעים, כדי לוודא שפתוח.
        </span>
      </p>

      <nav aria-label="קפיצה למצב" style={{ margin: '0 0 34px' }}>
        {groups.map((g) => (
          <div key={g.name} style={{ marginBottom: 18 }}>
            <h2 style={{ fontSize: 19, fontWeight: 900, color: '#2a2018', margin: '0 0 8px' }}>{g.name}</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {g.items.map((c) => (
          <a
            key={c.slug}
            href={`#${c.slug}`}
            style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '8px 16px', borderRadius: 999, background: '#fff', border: '1.5px solid rgba(201,154,91,.45)', color: '#5a4d3c', fontWeight: 700, fontSize: 15, textDecoration: 'none' }}
          >
            {c.q.split('.')[0]}
          </a>
        ))}
            </div>
          </div>
        ))}
      </nav>

      {items.map((c) => (
        <section key={c.slug} id={c.slug} style={{ marginBottom: 26, scrollMarginTop: 96 }}>
          <h2 style={{ fontSize: 24, fontWeight: 900, color: '#2a2018', margin: '0 0 8px' }}>{c.q}</h2>
          <p style={{ margin: '0 0 8px', fontSize: 17, lineHeight: 1.85, color: '#3a3128' }}>{c.guide!.quickAnswer!.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')}</p>
          <Link href={`/guides/${c.slug}`} className="link kv-tap" style={{ fontWeight: 800, fontSize: 16 }}>
            למדריך המלא: {c.guide!.title}
          </Link>
          {(c.slug === 'lost-dog-first-24-hours' || c.slug === 'found-dog-what-to-do') && (
            <p style={{ margin: '4px 0 0' }}>
              <GroupLink
                src={c.slug.startsWith('lost') ? 'emergency-lost' : 'emergency-found'}
                style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, fontWeight: 800, fontSize: 16, color: '#0f5fcc', textDecoration: 'underline', textUnderlineOffset: 4 }}
              >
                לפרסם גם בקבוצת הפייסבוק, עם תמונה, אזור ושעה
              </GroupLink>
            </p>
          )}
        </section>
      ))}

      <section style={{ marginTop: 34, background: '#fdf6e9', border: '1px solid rgba(201,154,91,.3)', borderRadius: 18, padding: '22px 24px' }}>
        <h2 style={{ fontSize: 22, fontWeight: 900, color: '#2a2018', margin: '0 0 8px' }}>הכלב אבד? מודעה מוכנה בדקה</h2>
        <p style={{ margin: '0 0 12px', fontSize: 16.5, lineHeight: 1.8, color: '#3a3128' }}>
          מחולל המודעות שלנו מכין מודעת &quot;כלב אבד&quot; להדפסה ותמונה לשיתוף בוואטסאפ ובקבוצות פייסבוק.
        </p>
        <Link href="/tools/lost-dog-poster" className="link kv-tap" style={{ fontWeight: 800, fontSize: 16.5 }}>להכנת מודעה</Link>
      </section>

      <div id="offline" style={{ marginTop: 26, scrollMarginTop: 96 }}>
        <OfflineSave />
      </div>
    </main>
  )
}
