import type { Metadata } from 'next'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { EmbedPicker } from '@/components/embed/EmbedPicker'
import { JsonLd, breadcrumbSchema } from '@/components/seo/JsonLd'
import { embedCities } from '@/lib/embedParks'
import { ogImageUrl, SITE_URL } from '@/lib/seo'

const TITLE = 'רשימת גינות הכלבים של העיר, באתר שלכם'
const DESC = 'לווטרינרים, למאלפים, לוועדי שכונות ולאתרים עירוניים: מעתיקים שורת קוד אחת, ורשימת גינות הכלבים של היישוב מופיעה באתר שלכם עם ניווט.'
const OG = ogImageUrl({ title: 'גינות הכלבים, באתר שלכם', subtitle: 'שורת קוד אחת, וניווט לכל גינה', tag: 'לאתרים' })

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/for-sites' },
  openGraph: { title: TITLE, description: DESC, url: '/for-sites', type: 'website', locale: 'he_IL', images: [{ url: OG, width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESC, images: [OG] },
}

const p = { fontSize: 17, lineHeight: 1.85, color: '#3a3128', margin: '0 0 12px' } as const
const h2 = { fontSize: 24, fontWeight: 900, color: '#2a2018', margin: '30px 0 10px' } as const

export default function ForSitesPage() {
  return (
    <main className="page" style={{ maxWidth: 860 }}>
      <JsonLd data={[breadcrumbSchema([{ name: 'דף הבית', path: '/' }, { name: 'לאתרים', path: '/for-sites' }])]} />
      <span className="section-tag">לאתרים</span>
      <h1 className="page-title" style={{ fontSize: 'clamp(28px,4.6vw,42px)' }}>{TITLE}</h1>
      <p className="page-sub">
        יש לכם אתר של מרפאה, מאלף, דוגווקר, ועד שכונה או רשות מקומית? אפשר להציג בו את גינות הכלבים של היישוב, עם כפתורי ניווט. הרשימה מתעדכנת אצלכם כשאנחנו מעדכנים אותה.
      </p>

      <EmbedPicker cities={embedCities} site={SITE_URL} />

      <h2 style={h2}>איך מוסיפים את זה בוורדפרס, בוויקס או בכל אתר אחר?</h2>
      <p style={p}>בוורדפרס מוסיפים בלוק מסוג HTML מותאם אישית ומדביקים את הקוד. ברוב בוני האתרים יש רכיב להטמעת קוד. באתר שבנה לכם מתכנת, שולחים לו את השורה.</p>

      <h2 style={h2}>מה הרשימה עושה, ומה היא לא עושה</h2>
      <ul style={{ ...p, paddingInlineStart: 22 }}>
        <li>אין בה סקריפטים, עוגיות או מדידה של הגולשים שלכם.</li>
        <li>אין בה פרסומות.</li>
        <li>בתחתית מופיעים שם האתר שלנו והקרדיט ל-OpenStreetMap. הקרדיט למפה הוא תנאי של הרישיון, ולכן משאירים אותו.</li>
        <li>הרשימה כוללת רק גינות שמצאנו במפה הפתוחה או ברשימה של עירייה. ייתכן שחסרה גינה, ואפשר <Link href="/map" className="link">לדווח עליה במפה</Link>.</li>
      </ul>

      <h2 style={h2}>רוצים את הנתונים עצמם?</h2>
      <p style={p}>
        בעמוד <Link href="/dog-parks" className="link">גינות כלבים לפי עיר</Link> יש קובץ פתוח להורדה. היישוב שלכם לא מופיע כאן? ברשימה נכללים יישובים שמיפינו בהם שלוש גינות ומעלה.
      </p>
    </main>
  )
}
