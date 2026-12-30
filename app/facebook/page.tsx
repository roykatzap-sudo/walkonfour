import type { Metadata } from 'next'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { JsonLd, breadcrumbSchema, faqSchema } from '@/components/seo/JsonLd'
import { ogImageUrl } from '@/lib/seo'
import { GroupLink } from '@/components/shared/GroupLink'
import { DogOfWeek } from '@/components/shared/DogOfWeek'
import { JoinBar } from '@/components/facebook/JoinBar'
import { Icon, type IconName } from '@/components/shared/Icon'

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

/** שלושה שימושים, ולא רשימה ארוכה: מי שמגיע לכאן כבר מחליט אם להצטרף. */
const USES: { icon: IconName; title: string; body: string }[] = [
  { icon: 'chat', title: 'לשאול', body: 'הגור לא מפסיק לנשוך? הכלב מושך ברצועה? כתבו מה קורה ומה כבר ניסיתם.' },
  { icon: 'pin', title: 'לקבל המלצה בעיר שלכם', body: 'גינה עם צל, מאלף, וטרינר. כתבו את שם העיר ומה אתם מחפשים.' },
  { icon: 'megaphone', title: 'לעדכן אחרים', body: 'גדר שבורה בגינה, כלב שאבד או נמצא. כתבו איפה ומתי ראיתם. בחשד להרעלה מתקשרים קודם לווטרינר.' },
]

const FAQ = [
  {
    q: 'מה ההבדל בין הקבוצה לאתר?',
    a: 'האתר נותן מידע מסודר: מדריכי גזעים, מחשבונים, מפת גינות ומדריכי ערים. הקבוצה היא מקום לדבר: לשאול, להמליץ ולעדכן. לא על כל שאלה תהיה שם תשובה מהר.',
  },
  {
    q: 'איך מצטרפים לקבוצה?',
    a: 'פותחים את הקבוצה מהכפתור שבעמוד הזה, ובפייסבוק לוחצים על "הצטרפות לקבוצה". הלחיצה כאן רק פותחת את הקבוצה, ולא מצרפת אתכם.',
  },
  {
    q: 'חייבים לכתוב פוסט או להעלות תמונה?',
    a: 'לא. אפשר להצטרף ורק לקרוא. מי שרוצה יכול לשאול שאלה, או להציג את הכלב.',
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
  { h: 'פותחים את הקבוצה', p: 'הכפתור פותח אותה בפייסבוק, באפליקציה או בדפדפן.' },
  { h: 'לוחצים "הצטרפות לקבוצה"', p: 'זה הכול. אפשר רק לקרוא, ואפשר לשאול כשיש שאלה.' },
]

function FbButton() {
  return (
    <GroupLink src="facebook-page" className="kv-press fbp-go">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="#fff" aria-hidden="true">
        <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.79 8.43-4.94 8.43-9.94z" />
      </svg>
      לקבוצה בפייסבוק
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

      <section className="fbp-hero">
        <h1 className="fbp-h1 display">יש שאלה על הכלב? <em>שואלים מי שמגדל אחד.</em></h1>
        <p className="fbp-lead">קבוצת הפייסבוק של קהילה על ארבע, לבעלי כלבים מכל הארץ. לא צריך להירשם לאתר.</p>
        <ol className="fbp-steps" aria-label="איך מצטרפים, בשני צעדים">
          {STEPS.map((st, i) => (
            <li key={st.h}>
              <span aria-hidden="true" className="fbp-n">{i + 1}</span>
              <div><b>{st.h}</b><p>{st.p}</p></div>
            </li>
          ))}
        </ol>
        <div id="fbp-join"><FbButton /></div>
        <p className="fbp-public">הקבוצה ציבורית: כל אחד יכול לראות מי חבר בה ומה נכתב בה.</p>
      </section>

      <DogOfWeek src="dog-week-facebook" />

      <section className="fbp-sec" aria-labelledby="fb-uses-h">
        <h2 id="fb-uses-h" className="section-title display">מידע יש באתר. <em>אנשים יש בקבוצה.</em></h2>
        <ul className="fbp-uses">
          {USES.map((b) => (
            <li key={b.title}>
              <Icon name={b.icon} size={28} />
              <h3>{b.title}</h3>
              <p>{b.body}</p>
            </li>
          ))}
        </ul>
        <p className="fbp-note">
          לא כותבים בקבוצה כתובת, טלפון או שעות קבועות של טיולים. במצב חירום לא מחכים לתשובה: <Link href="/emergency" className="link">מה עושים בחירום</Link>.
        </p>
      </section>

      {/* ── שאלות נפוצות ── */}
      <section style={{ marginBottom: 48 }}>
        <h2 className="section-title display" style={{ marginBottom: 18 }}>
          שאלות <em>נפוצות</em>
        </h2>
        <div style={{ display: 'grid', gap: 12 }}>
          {FAQ.map((f) => (
            <details key={f.q} className="card fb-faq" style={{ padding: '18px 22px' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 18, color: 'var(--ink)' }}>{f.q}</summary>
              <p style={{ margin: '12px 0 0', fontSize: 17, lineHeight: 1.75, color: '#5b4d3c' }}>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── המשך באתר ── */}
      <section style={{ marginBottom: 20 }}>
        <h2 style={{ margin: '0 0 14px', fontSize: 20, fontWeight: 900, color: 'var(--ink)' }}>ובינתיים, באתר</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Link href="/welcome" className="chip3d" style={{ textDecoration: 'none' }}>כבר הצטרפתם? להתחיל כאן</Link>
          <Link href="/near-me" className="chip3d" style={{ textDecoration: 'none' }}>הגינה הקרובה אליי</Link>
          <Link href="/cities" className="chip3d" style={{ textDecoration: 'none' }}>מדריכי ערים</Link>
          <Link href="/breeds" className="chip3d" style={{ textDecoration: 'none' }}>מדריך הגזעים</Link>
          <Link href="/tools" className="chip3d" style={{ textDecoration: 'none' }}>הכלים</Link>
          <Link href="/polls" className="chip3d" style={{ textDecoration: 'none' }}>השאלה של היום</Link>
        </div>
      </section>

      <JoinBar after="fbp-join" />
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .fbp-hero { border-radius: 28px; padding: 40px 28px 34px; margin-bottom: 40px; text-align: center; background: linear-gradient(160deg, #2a2018, #3a2c1d); color: #fff; box-shadow: var(--shadow-lg); }
            .fbp-h1 { margin: 0; font-weight: 900; font-size: clamp(30px, 5.4vw, 48px); line-height: 1.15; color: #fff; text-wrap: balance; }
            .fbp-h1 em { display: block; font-style: normal; color: #e8c887; }
            .fbp-lead { max-width: 600px; margin: 14px auto 22px; font-size: 18.5px; line-height: 1.6; color: rgba(255,255,255,.88); }
            .fbp-steps { list-style: none; margin: 0 auto 24px; padding: 0; max-width: 720px; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; text-align: start; }
            .fbp-steps li { display: flex; gap: 14px; align-items: flex-start; padding: 16px 18px; border-radius: 18px; background: rgba(255,255,255,.08); border: 1px solid rgba(232,200,135,.35); }
            .fbp-steps b { font-size: 19px; line-height: 1.35; }
            .fbp-steps p { margin: 4px 0 0; font-size: 16.5px; line-height: 1.55; color: rgba(255,255,255,.85); }
            .fbp-n { flex: none; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: #e8c887; color: #241a12; font-size: 20px; font-weight: 900; }
            .fbp-go { display: inline-flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; box-sizing: border-box; padding: 14px 34px; border-radius: 100px; background: #1565d8; color: #fff; font-weight: 800; font-size: 20px; text-decoration: none; }
            .fbp-go:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
            .fbp-public { margin: 16px 0 0; font-size: 16px; line-height: 1.6; color: rgba(255,255,255,.82); }
            .fbp-sec { margin-bottom: 44px; }
            .fbp-uses { list-style: none; margin: 20px 0 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr)); gap: 14px; }
            .fbp-uses li { padding: 22px; border-radius: 18px; background: #fff; border: 1px solid rgba(201,154,91,.3); color: #7a5a2e; }
            .fbp-uses h3 { margin: 10px 0 6px; font-size: 20px; font-weight: 900; color: var(--ink); }
            .fbp-uses p { margin: 0; font-size: 17px; line-height: 1.65; color: #4d4032; }
            .fbp-note { margin: 16px 0 0; font-size: 17px; line-height: 1.7; color: #4d4032; max-width: 66ch; }
            @media (max-width: 700px) {
              .fbp-hero { padding: 24px 16px 22px; margin-bottom: 32px; border-radius: 22px; }
              .fbp-lead { margin: 10px auto 16px; font-size: 17.5px; }
              .fbp-steps { grid-template-columns: 1fr; gap: 8px; margin-bottom: 16px; }
              .fbp-steps li { padding: 12px 14px; }
            }
            .fbp-bar { display: none; }
            @media (max-width: 700px) {
              .fbp-go { padding: 14px 20px; }
              .fbp-bar { display: block; visibility: hidden; transform: translateY(100%); transition: transform 200ms cubic-bezier(.23,1,.32,1), visibility 200ms; position: fixed; inset-inline: 0; bottom: 0; z-index: 800; background: rgba(251,247,239,.96); border-top: 1px solid rgba(201,154,91,.35); }
              [dir="rtl"] .fbp-bar { padding: 10px 12px 10px 76px; }
              .fbp-bar.on { visibility: visible; transform: none; }
              .fbp-bar-btn { display: flex; align-items: center; justify-content: center; min-height: 52px; border-radius: 14px; background: #1565d8; color: #fff; font-weight: 900; font-size: 17.5px; text-decoration: none; }
              .fbp-bar-btn:focus-visible { outline: 3px solid #241a12; outline-offset: 2px; }
            }
            @media (prefers-reduced-motion: reduce) { .fbp-bar { transition: none; } }
          `,
        }}
      />
    </main>
  )
}
