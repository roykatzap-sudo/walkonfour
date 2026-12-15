import { buildMetadata, ogImageUrl } from '@/lib/seo'
import Link from 'next/link'
import { guides, guideImg } from '@/lib/guides'
import { breedArticles } from '@/lib/articles'
import { Reveal3D } from '@/components/fx/Reveal3D'
import { Tilt3D } from '@/components/fx/Tilt3D'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { CostCalculatorBox as CostCalculator } from '@/components/tools/CostCalculatorBox'
import { PageArt } from '@/components/shared/PageArt'

export const metadata = buildMetadata({
  title: 'מדריכי טיפול ואילוף',
  description:
    'המדריכים שבאמת עוזרים: גמילה, משיכה ברצועה, חרדת נטישה, חום בקיץ הישראלי וזיקוקים. בלי תיאוריה מנופחת, רק מה שעובד.',
  path: '/guides',
  image: ogImageUrl({ title: 'מדריכים לבעלי כלבים', subtitle: 'אילוף, בריאות, עלויות וחוק, עם מקורות', tag: 'מדריכים' }),
})

/** גוון חם מובחן לכל קטגוריה - נגיעת צבע שקטה שעוזרת לזהות סוג מדריך במבט. */
const CATEGORY_ACCENT: Record<string, string> = {
  'אילוף': '#c99a5b',
  'בטיחות': '#c26b3e',
  'גור חדש': '#b58a3c',
  'התנהגות': '#a8763f',
}
const accentFor = (cat: string) => CATEGORY_ACCENT[cat] ?? '#c99a5b'

/** המדריכים החדשים, אלה שנכתבו עם מקורות, מוצגים ראשונים. הסדר בתוך כל קבוצה נשמר. */
const ordered = [...guides.filter((g) => g.sources?.length), ...guides.filter((g) => !g.sources?.length)]

export default function GuidesPage() {
  return (
    <main className="page" style={{ maxWidth: 1180 }}>
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 28,
          padding: '34px 28px',
          marginBottom: 22,
          background:
            'radial-gradient(560px 280px at 50% 0%, rgba(232,200,135,.22), transparent 70%), linear-gradient(160deg, #fdf6e9, #fbf7ef)',
          border: '1px solid rgba(201,154,91,.14)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <FloatingShapes />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <PageArt name="03-guide-book" />
          <span className="section-tag">מדריכי טיפול ואילוף</span>
          <h1 className="page-title" style={{ fontSize: 46 }}>
            הבעיות האמיתיות, בלי הרצאות
          </h1>
          <p className="page-sub" style={{ maxWidth: 600 }}>
            הכלב מושך, לא נגמל, מפחד מזיקוקים או נמס בחום של אוגוסט. את כל אלה כבר עברנו.
            ריכזנו את מה שעובד - קצר ולעניין.
          </p>
        </div>
      </div>

      {/* מצבי חירום - קישור בולט לעמוד התשובות הקצרות */}
      <Link
        href="/emergency"
        className="kv-press"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap',
          textDecoration: 'none', margin: '0 0 22px', padding: '18px 22px', borderRadius: 18,
          background: '#fff4f2', border: '1px solid rgba(198,40,40,.3)', borderInlineStart: '5px solid #c62828',
        }}
      >
        <span>
          <strong style={{ display: 'block', fontSize: 19, fontWeight: 900, color: '#3a1a16' }}>כלב במצב חירום: מה עושים עכשיו</strong>
          <span style={{ fontSize: 15.5, color: '#5a3a35', lineHeight: 1.6 }}>
            כלב שאבד, הכשת נחש, חשש לכלבת, שוקולד, מכת חום ואזעקות. תשובה של כמה שורות לכל מצב.
          </span>
        </span>
        <span style={{ fontWeight: 800, fontSize: 16, color: '#c62828', whiteSpace: 'nowrap' }}>לעמוד החירום ←</span>
      </Link>

      <ul
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: 16,
        }}
      >
        {ordered.map((g, i) => (
          <Reveal3D key={g.slug} as="li" delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
            <Link
              href={`/guides/${g.slug}`}
              aria-label={`${g.title} - קריאה של ${g.readMinutes} דקות`}
              style={{ textDecoration: 'none', color: 'inherit', display: 'block', borderRadius: 20 }}
            >
              <Tilt3D className="sweep" max={7} glare>
                <article
                  style={{
                    background: '#fff',
                    borderRadius: 20,
                    overflow: 'hidden',
                    border: '1px solid rgba(42,32,24,.08)',
                    borderTop: `3px solid ${accentFor(g.category)}`,
                    boxShadow: 'var(--shadow-sm)',
                    height: '100%',
                  }}
                >
                  <div style={{ position: 'relative', height: 168 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      loading="lazy"
                      decoding="async"
                      src={guideImg(g.photo, 600)}
                      alt={g.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <span
                      className="chip3d-dark"
                      style={{ position: 'absolute', top: 12, insetInlineStart: 12, backdropFilter: 'blur(6px)', background: 'rgba(42,32,24,.62)', color: '#fff', border: '1px solid rgba(255,255,255,.3)' }}
                    >
                      {g.category}
                    </span>
                  </div>
                  <div className="lift-3d-sm" style={{ padding: 18 }}>
                    <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, lineHeight: 1.35 }}>{g.title}</h2>
                    <p style={{ margin: '8px 0 14px', fontSize: 15, color: '#5f574c', lineHeight: 1.7 }}>{g.excerpt}</p>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13.5, fontWeight: 700, color: accentFor(g.category) }}>
                      קריאה של {g.readMinutes} דקות <span aria-hidden="true">←</span>
                    </span>
                  </div>
                </article>
              </Tilt3D>
            </Link>
          </Reveal3D>
        ))}
      </ul>

      {/* ===== מחשבון עלויות מוטמע - לפי גזע ספציפי, משקל ושנים ===== */}
      <section style={{ marginTop: 48 }} aria-labelledby="cost-calc-heading">
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <span className="section-tag">לפני שמאמצים</span>
          <h2 id="cost-calc-heading" className="page-title" style={{ fontSize: 38 }}>
            כמה יעלה לגדל <span className="grad-text">דווקא את הכלב שלכם?</span>
          </h2>
          <p className="page-sub" style={{ maxWidth: 640, margin: '0 auto' }}>
            בחרו גזע ספציפי (הגודל והמשקל ייקבעו אוטומטית), ולכמה שנים - וקבלו הערכת עלות כוללת
            עם גרף שמראה את ההוצאה המצטברת לאורך חיי הכלב, כולל ההוצאות הגדולות של השנה הראשונה.
          </p>
        </div>
        <CostCalculator />
        <div style={{ textAlign: 'center', marginTop: 18 }}>
          <Link href="/calculator" className="link">לעמוד המחשבון המלא ←</Link>
        </div>
      </section>

      {/* קישור צולב למדריכי הגזעים */}
      <div className="card" style={{ marginTop: 24, textAlign: 'center', padding: 28 }}>
        <h3 style={{ fontSize: 21, fontWeight: 900, marginBottom: 6 }}>מחפשים מידע על גזע מסוים?</h3>
        <p className="muted" style={{ marginBottom: 18 }}>יש לנו מדריך מלא לכל אחד מ-{breedArticles.length} הגזעים הנפוצים בארץ.</p>
        <Link href="/articles" className="btn btn-primary">למדריכי הגזעים</Link>
      </div>
    </main>
  )
}
