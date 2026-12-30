import type { Metadata } from 'next'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { JsonLd, breadcrumbSchema } from '@/components/seo/JsonLd'
import { ogImageUrl } from '@/lib/seo'
import { SitterSheet } from '@/components/tools/SitterSheet'
import { GroupLink } from '@/components/shared/GroupLink'
import { PageArt } from '@/components/shared/PageArt'

const TITLE = 'דף הוראות לדוגיסיטר: ממלאים, שולחים או מדפיסים'
const DESC =
  'דף אחד למי ששומר על הכלב: אוכל ושעות, תרופות, טיולים, ממה הוא מפחד, טלפונים, וטרינר ללילה ומתי מתקשרים מיד. שולחים כתמונה, מדפיסים, או ממלאים ביד.'
const OG = ogImageUrl({ title: 'דף למי ששומר על הכלב', subtitle: 'אוכל, תרופות, טלפונים וחירום בדף אחד', tag: 'כלי' })

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/tools/sitter-sheet' },
  openGraph: { title: TITLE, description: DESC, url: '/tools/sitter-sheet', type: 'website', locale: 'he_IL', images: [{ url: OG, width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESC, images: [OG] },
}

const TALK: { h: string; p: string }[] = [
  { h: 'כסף לטיפול', p: 'מסכימים מראש עד איזה סכום אפשר לאשר טיפול בלי להשיג אתכם, ואיך משלמים. בלילה, עם כלב כואב, זו לא השיחה שרוצים להתחיל.' },
  { h: 'תרופות', p: 'מראים פעם אחת איך נותנים, ולא רק כותבים. משאירים כמות לעוד כמה ימים, למקרה שהחזרה מתעכבת.' },
  { h: 'רצועה', p: 'מחליטים אם מותר לשחרר אותו ואיפה. כלב שמחזיק אצלכם יפה לא תמיד חוזר למי שהוא מכיר יומיים.' },
]

export default function SitterSheetPage() {
  return (
    <main className="page" style={{ maxWidth: 1100 }}>
      <JsonLd data={[breadcrumbSchema([{ name: 'דף הבית', path: '/' }, { name: 'כלים', path: '/tools' }, { name: 'דף למי ששומר על הכלב', path: '/tools/sitter-sheet' }])]} />
      <div className="no-print">
        <PageArt name="10-checklist" />
        <span className="section-tag">כלי</span>
        <h1 className="page-title" style={{ fontSize: 'clamp(30px,4.6vw,44px)' }}>דף למי ששומר על הכלב</h1>
        <p className="page-sub" style={{ maxWidth: 680 }}>
          נוסעים ומשאירים אותו אצל דוגיסיטר, שכן או סבתא? ממלאים מה שצריך, ושולחים כתמונה או תולים על המקרר.
        </p>
        <p style={{ fontSize: 16.5, lineHeight: 1.8, color: '#3a3128', maxWidth: 680, margin: '0 0 26px' }}>
          לא חייבים למלא הכול. מעדיפים לכתוב ביד? מדפיסים את הדף ריק. את תמונת הכלב ומספר השבב אפשר לצרף ב
          <Link href="/tools/dog-id-card" className="link">תעודת הזהות לכלב</Link>.
        </p>
      </div>

      <SitterSheet />

      <section className="no-print" style={{ marginTop: 44 }}>
        <h2 style={{ fontSize: 26, fontWeight: 900, color: '#2a2018', margin: '0 0 14px' }}>על מה מדברים, ולא רק כותבים?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(240px, 100%), 1fr))', gap: 14 }}>
          {TALK.map((s) => (
            <div key={s.h} style={{ background: '#fff', border: '1px solid rgba(201,154,91,.25)', borderRadius: 16, padding: '16px 18px' }}>
              <h3 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 900, color: '#2a2018' }}>{s.h}</h3>
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: '#3a3128' }}>{s.p}</p>
            </div>
          ))}
        </div>
        <p style={{ margin: '18px 0 0', fontSize: 16.5, lineHeight: 1.8 }}>
          עוד לא בחרתם מי ישמור? <Link href="/guides/dog-sitter-cost" className="link" style={{ fontWeight: 800 }}>כמה עולה דוגיסיטר ומה שואלים לפני</Link>, ו
          <Link href="/guides/dog-boarding-cost" className="link" style={{ fontWeight: 800 }}>כמה עולה פנסיון</Link>. סימני החירום שבדף מוסברים ב
          <Link href="/health" className="link" style={{ fontWeight: 800 }}>עמוד הבריאות</Link>.
        </p>
      </section>

      <section className="no-print" style={{ marginTop: 30, background: '#eef4ff', border: '1px solid rgba(24,119,242,.28)', borderRadius: 18, padding: '22px 24px' }}>
        <h2 style={{ fontSize: 22, fontWeight: 900, color: '#1b2a44', margin: '0 0 8px' }}>מה עוד הייתם כותבים בדף?</h2>
        <p style={{ margin: '0 0 14px', fontSize: 16.5, lineHeight: 1.8, color: '#1b2a44', maxWidth: 640 }}>
          ספרו בקבוצת הפייסבוק שלנו מה תמיד שוכחים להגיד למי ששומר על הכלב. נוסיף לדף דברים טובים שתציעו.
        </p>
        <GroupLink
          src="sitter-sheet"
          className="kv-press"
          style={{ display: 'inline-flex', alignItems: 'center', minHeight: 50, padding: '12px 26px', borderRadius: 999, background: '#1565d8', color: '#fff', fontWeight: 800, fontSize: 16.5, textDecoration: 'none' }}
        >
          לקבוצת הפייסבוק
        </GroupLink>
      </section>
    </main>
  )
}
