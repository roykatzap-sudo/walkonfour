import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd, breadcrumbSchema, faqSchema } from '@/components/seo/JsonLd'
import { ogImageUrl } from '@/lib/seo'
import { FB_GROUP_URL } from '@/lib/social'
import { GroupLink } from '@/components/shared/GroupLink'

const TITLE = 'קבוצת הפייסבוק של קהילה על ארבע - בעלי כלבים מכל הארץ'
const DESC =
  'קבוצת פייסבוק לבעלי כלבים בישראל: מקום לשאול, להמליץ לפי עיר, לפרסם כלב שאבד ולחפש חברים לטיול. כך מצטרפים.'
const OG = ogImageUrl({ title: 'הקהילה שלנו בפייסבוק', subtitle: 'בעלי כלבים מכל הארץ, במקום אחד', tag: 'קהילה' })

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/facebook' },
  openGraph: { title: TITLE, description: DESC, url: '/facebook', type: 'website', locale: 'he_IL', images: [{ url: OG, width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESC, images: [OG] },
}

const BENEFITS: { title: string; body: string }[] = [
  {
    title: 'לשאול בעלי כלבים אחרים',
    body: 'הגור לא מפסיק לנשוך? הכלב מושך ברצועה? כתבו מה קורה, בן כמה הכלב ומה כבר ניסיתם.',
  },
  {
    title: 'להמליץ לפי עיר',
    body: 'וטרינר, מאלף, גינה עם צל. ספרו על מה שעבד אצלכם, ושאלו על מה שחסר לכם.',
  },
  {
    title: 'להזהיר אחרים',
    body: 'חשד לרעל בגינה, גדר שבורה, זכוכיות בשביל. כתבו איפה ומתי ראיתם. בחשד להרעלה מתקשרים קודם לווטרינר.',
  },
  {
    title: 'כלב אבד או נמצא',
    body: 'מפרסמים תמונה, אזור ושעה. זה לא מחליף טלפון לווטרינר העירוני ולמוקד, אבל מוסיף עוד עיניים.',
  },
  {
    title: 'לחפש חברים לטיול',
    body: 'כותבים עיר, גודל הכלב ואיך הוא עם כלבים אחרים. שעה ומקום מדויק סוגרים ביניכם בהודעה פרטית.',
  },
  {
    title: 'להציע מה לבנות',
    body: 'חסר מדריך, כלי או גינה על המפה? כתבו בקבוצה, ונבדוק אם אפשר להוסיף לאתר.',
  },
]

const FAQ = [
  {
    q: 'מה ההבדל בין הקבוצה לאתר?',
    a: 'האתר נותן מידע מסודר: מדריכי גזעים, מחשבונים, מפת גינות ומדריכי ערים. הקבוצה היא מקום לדבר: לשאול, להמליץ ולהראות את הכלב. היא עוד קטנה, ולכן לא על כל שאלה תהיה תשובה מהר.',
  },
  {
    q: 'איך מצטרפים לקבוצה?',
    a: 'לוחצים על כפתור ההצטרפות בעמוד הזה, עוברים לפייסבוק ולוחצים שם על "הצטרפות לקבוצה". אחר כך כדאי לכתוב פוסט קצר שמציג את הכלב.',
  },
  {
    q: 'מי רואה מה שאני כותב?',
    a: 'הקבוצה ציבורית. כל אחד בפייסבוק יכול לראות מי חבר בה ומה נכתב בה. לכן לא כותבים בה כתובת, טלפון או שעות קבועות של טיולים.',
  },
  {
    q: 'אין לי פייסבוק. מה אפשר לעשות?',
    a: 'כל המדריכים והכלים באתר פתוחים לכולם. אפשר גם להשאיר מייל, ונעדכן אם ייפתח אזור קהילה באתר עצמו.',
  },
  {
    q: 'הקבוצה מחליפה וטרינר?',
    a: 'לא. הקבוצה היא מקום לניסיון של בעלי כלבים אחרים ולהמלצות. במצב רפואי, ובוודאי במצב חירום, פונים לווטרינר.',
  },
]

const STEPS: { h: string; p: string }[] = [
  { h: 'לוחצים על הכפתור', p: 'הוא פותח את הקבוצה בפייסבוק, באפליקציה או בדפדפן.' },
  { h: 'לוחצים "הצטרפות לקבוצה"', p: 'הקבוצה מיועדת לכל מי שמגדל כלב או חושב לאמץ.' },
  { h: 'מציגים את הכלב', p: 'שם, גיל, עיר ותמונה אחת. כתובת ושעות קבועות לא כותבים, כי הקבוצה ציבורית.' },
]

const TOPICS = ['גינות כלבים', 'וטרינרים לפי עיר', 'אילוף', 'כלב אבד או נמצא', 'טיולים בשבת', 'אוכל וציוד', 'גורים', 'אימוץ']

const fbBtn: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 12,
  minHeight: 60, padding: '16px 34px', borderRadius: 100,
  background: '#1565d8', color: '#fff', fontWeight: 800, fontSize: 20, textDecoration: 'none',
  boxShadow: '0 10px 30px rgba(24,119,242,.32)',
}

function FbButton({ label = 'להצטרפות לקבוצה בפייסבוק' }: { label?: string }) {
  return (
    <GroupLink src="facebook-page" className="kv-press" style={fbBtn}>
      <svg viewBox="0 0 24 24" width="26" height="26" fill="#fff" aria-hidden="true">
        <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.79 8.43-4.94 8.43-9.94z" />
      </svg>
      {label}
    </GroupLink>
  )
}

export default function FacebookCommunityPage() {
  return (
    <main className="page" style={{ maxWidth: 980 }}>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: 'בית', path: '/' },
            { name: 'הקהילה בפייסבוק', path: '/facebook' },
          ]),
          faqSchema(FAQ),
        ]}
      />

      {/* ── פתיח ── */}
      <section
        style={{
          borderRadius: 28, padding: '56px 28px', marginBottom: 44, textAlign: 'center',
          background: 'linear-gradient(160deg, #2a2018, #3a2c1d)', color: '#fff',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <span className="section-tag" style={{ color: '#e8c887' }}>הקהילה שלנו</span>
        <h1 className="page-title" style={{ marginTop: 10, color: '#fff' }}>
          לכלב שלכם מגיעה קהילה. <span style={{ color: '#e8c887' }}>היא מחכה בפייסבוק.</span>
        </h1>
        <p style={{ maxWidth: 640, margin: '14px auto 28px', fontSize: 18, lineHeight: 1.65, color: 'rgba(255,255,255,.82)' }}>
          קבוצה אחת לבעלי כלבים מכל הארץ: לשאול, להמליץ, להזהיר ולחפש חברים לטיול.
          לא צריך להירשם לאתר כדי להיכנס אליה.
        </p>
        <FbButton />
        <p style={{ margin: '16px 0 0', fontSize: 16, color: 'rgba(255,255,255,.78)' }}>
          הקבוצה עוד קטנה, והיא ציבורית: כל אחד יכול לראות מי חבר בה ומה נכתב בה.
        </p>
      </section>

      {/* ── איך מצטרפים: שלושה צעדים ── */}
      <section style={{ marginBottom: 44 }} aria-labelledby="fb-steps-h">
        <h2 id="fb-steps-h" className="section-title display" style={{ marginBottom: 18 }}>
          מצטרפים <em>בשלושה צעדים</em>
        </h2>
        <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 14 }}>
          {STEPS.map((st, i) => (
            <li key={st.h} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', background: '#fff', border: '1px solid rgba(201,154,91,.3)', borderRadius: 18, padding: '18px 20px' }}>
              <span aria-hidden="true" style={{ flexShrink: 0, width: 44, height: 44, borderRadius: '50%', background: '#1565d8', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 20, fontWeight: 900 }}>{i + 1}</span>
              <div>
                <h3 style={{ margin: 0, fontSize: 19, fontWeight: 900, color: 'var(--ink)' }}>{st.h}</h3>
                <p style={{ margin: '4px 0 0', fontSize: 16.5, lineHeight: 1.7, color: '#5b4d3c' }}>{st.p}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ── למה קבוצה ── */}
      <section style={{ marginBottom: 44 }}>
        <span className="section-tag">למה זה חשוב</span>
        <h2 className="section-title display" style={{ marginTop: 8 }}>
          מידע יש באתר. <em>אנשים יש בקבוצה.</em>
        </h2>
        <p style={{ maxWidth: 720, fontSize: 17, lineHeight: 1.75, color: '#5b4d3c', margin: '14px 0 0' }}>
          מדריך יכול להסביר איך מאלפים גור. איזו גינה בעיר שלכם שקטה בערב, ידעו רק מי שהולכים אליה.
          לכן יש קבוצה: כל אחד כותב מהניסיון שלו ומהעיר שלו. במצב חירום לא מחכים לתשובה בקבוצה, מתקשרים לווטרינר.
        </p>
      </section>

      {/* ── היתרונות ── */}
      <section style={{ marginBottom: 48 }}>
        <h2 className="section-title display" style={{ marginBottom: 22 }}>
          מה אפשר לעשות <em>בקבוצה</em>
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: 16 }}>
          {BENEFITS.map((b, i) => (
            <div key={b.title} className="card" style={{ padding: 24 }}>
              <div
                aria-hidden="true"
                style={{
                  width: 42, height: 42, borderRadius: 12, display: 'grid', placeItems: 'center', marginBottom: 14,
                  background: 'linear-gradient(180deg, #f2d89e, #c99a5b)', color: '#241a12', fontWeight: 900, fontSize: 18,
                }}
              >
                {i + 1}
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: 19, fontWeight: 800, color: 'var(--ink)' }}>{b.title}</h3>
              <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.7, color: '#5b4d3c' }}>{b.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── על מה מדברים ── */}
      <section style={{ marginBottom: 44 }} aria-labelledby="fb-topics-h">
        <h2 id="fb-topics-h" className="section-title display" style={{ marginBottom: 14 }}>
          על מה <em>אפשר לכתוב שם</em>
        </h2>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {TOPICS.map((t) => (
            <li key={t} style={{ fontSize: 17, fontWeight: 700, color: '#1b2a44', background: '#eef4ff', border: '1px solid rgba(24,119,242,.28)', borderRadius: 999, padding: '9px 18px' }}>{t}</li>
          ))}
        </ul>
        <p style={{ margin: '14px 0 0', fontSize: 16.5, lineHeight: 1.75, color: '#5b4d3c', maxWidth: 720 }}>
          כבר הצטרפתם? <Link href="/welcome" className="link" style={{ fontWeight: 800 }}>חמישה דברים באתר ששווה להכיר</Link>.
        </p>
      </section>

      {/* ── קריאה לפעולה ── */}
      <section
        style={{
          borderRadius: 24, padding: '40px 26px', marginBottom: 48, textAlign: 'center',
          background: '#fdf6e9', border: '1px solid rgba(201,154,91,.25)',
        }}
      >
        <h2 style={{ margin: '0 0 10px', fontSize: 26, fontWeight: 900, color: 'var(--ink)' }}>שאלה אחת מספיקה כדי להתחיל</h2>
        <p style={{ maxWidth: 560, margin: '0 auto 24px', fontSize: 16.5, lineHeight: 1.65, color: '#5b4d3c' }}>
          הצטרפו, הציגו את הכלב שלכם, ושאלו את מה שתמיד רציתם לדעת.
        </p>
        <FbButton label="להצטרפות לקבוצה" />
      </section>

      {/* ── שאלות נפוצות ── */}
      <section style={{ marginBottom: 48 }}>
        <h2 className="section-title display" style={{ marginBottom: 18 }}>
          שאלות <em>נפוצות</em>
        </h2>
        <div style={{ display: 'grid', gap: 12 }}>
          {FAQ.map((f) => (
            <details key={f.q} className="card" style={{ padding: '18px 22px' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, color: 'var(--ink)', minHeight: 32 }}>{f.q}</summary>
              <p style={{ margin: '12px 0 0', fontSize: 17, lineHeight: 1.75, color: '#5b4d3c' }}>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── המשך באתר ── */}
      <section style={{ marginBottom: 20 }}>
        <h2 style={{ margin: '0 0 14px', fontSize: 20, fontWeight: 900, color: 'var(--ink)' }}>ובינתיים, באתר</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Link href="/emergency" className="chip3d" style={{ textDecoration: 'none' }}>מצבי חירום</Link>
          <Link href="/near-me" className="chip3d" style={{ textDecoration: 'none' }}>הגינה הקרובה אליי</Link>
          <Link href="/cities" className="chip3d" style={{ textDecoration: 'none' }}>מדריכי ערים</Link>
          <Link href="/breeds" className="chip3d" style={{ textDecoration: 'none' }}>מדריך הגזעים</Link>
          <Link href="/tools" className="chip3d" style={{ textDecoration: 'none' }}>הכלים</Link>
          <Link href="/polls" className="chip3d" style={{ textDecoration: 'none' }}>השאלה של היום</Link>
        </div>
      </section>

      {/* פס הצטרפות קבוע בנייד - הכפתור תמיד בהישג יד, בלי לגלול חזרה למעלה */}
      <div className="fbp-bar no-print">
        <GroupLink src="facebook-page-bar" className="fbp-bar-btn">
          להצטרפות לקבוצה בפייסבוק
        </GroupLink>
      </div>
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .fbp-bar { display: none; }
            @media (max-width: 700px) {
              .fbp-bar { display: block; position: fixed; inset-inline: 0; bottom: 0; z-index: 800; padding: 10px 76px 10px 12px; background: rgba(251,247,239,.96); border-top: 1px solid rgba(201,154,91,.35); backdrop-filter: blur(6px); }
              [dir="rtl"] .fbp-bar { padding: 10px 12px 10px 76px; }
              .fbp-bar-btn { display: flex; align-items: center; justify-content: center; min-height: 52px; border-radius: 14px; background: #1565d8; color: #fff; font-weight: 900; font-size: 17.5px; text-decoration: none; }
              .fbp-bar-btn:focus-visible { outline: 3px solid #241a12; outline-offset: 2px; }
              main.page { padding-bottom: 150px; }
            }
          `,
        }}
      />
    </main>
  )
}
