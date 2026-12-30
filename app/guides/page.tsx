import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { guides } from '@/lib/guides'
import { GuidesBrowser, type GuideCard } from '@/components/guides/GuidesBrowser'
import { JsonLd, breadcrumbSchema } from '@/components/seo/JsonLd'
import { SITE_URL } from '@/lib/seo'
import { breedArticles } from '@/lib/articles'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { CostCalculatorBox as CostCalculator } from '@/components/tools/CostCalculatorBox'
import { PageArt } from '@/components/shared/PageArt'

export const metadata = buildMetadata({
  title: 'מדריכים לבעלי כלבים: בריאות, אילוף, בטיחות ועלויות',
  description:
    `${guides.length} מדריכים קצרים בעברית לבעלי כלבים בישראל, עם מקורות: מה עושים כשהכלב חולה, איך מאלפים, כמה זה עולה ומה החוק אומר.`,
  path: '/guides',
  image: ogImageUrl({ title: 'מדריכים לבעלי כלבים', subtitle: 'אילוף, בריאות, עלויות וחוק, עם מקורות', tag: 'מדריכים' }),
})

/** המדריכים החדשים, אלה שנכתבו עם מקורות, מוצגים ראשונים. הסדר בתוך כל קבוצה נשמר. */
const ordered = [...guides.filter((g) => g.sources?.length), ...guides.filter((g) => !g.sources?.length)]

const card = (g: (typeof guides)[number]): GuideCard => ({ slug: g.slug, title: g.title, excerpt: g.excerpt, category: g.category, readMinutes: g.readMinutes, photo: g.photo })

/** נושאים שבחדשות, בסדר שנקבע ב-lib/guidesNews. */
const NOW = ['rabies-puppy-hod-hasharon', 'rabies-north-december-2026', 'dog-lick-rabies', 'stray-dogs-2026', 'retired-service-dogs-law-2026', 'rabies-israel-2026']
const now = NOW.map((slug) => guides.find((g) => g.slug === slug)).filter((g): g is (typeof guides)[number] => !!g)

const listSchema = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'מדריכים לבעלי כלבים',
  url: `${SITE_URL}/guides`,
  inLanguage: 'he-IL',
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: ordered.length,
    itemListElement: ordered.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/guides/${g.slug}`, name: g.title })),
  },
}

export default function GuidesPage() {
  return (
    <main className="page" style={{ maxWidth: 1180 }}>
      <JsonLd data={[breadcrumbSchema([{ name: 'דף הבית', path: '/' }, { name: 'מדריכים', path: '/guides' }]), listSchema]} />
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 28,
          padding: 'clamp(18px,3vw,34px) clamp(18px,3vw,28px)',
          marginBottom: 22,
          background:
            'radial-gradient(560px 280px at 50% 0%, rgba(232,200,135,.22), transparent 70%), linear-gradient(160deg, #fdf6e9, #fbf7ef)',
          border: '1px solid rgba(201,154,91,.14)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <FloatingShapes />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <PageArt name="03-guide-book" size="sm" />
                    <h1 className="page-title" style={{ fontSize: 'clamp(32px,4.6vw,46px)' }}>
            מדריכים לבעלי כלבים
          </h1>
          <p className="page-sub" style={{ maxWidth: 600 }}>
            {guides.length} מדריכים קצרים. כותבים מה קורה עם הכלב, או בוחרים נושא. בכל מדריך התשובה מופיעה כבר בהתחלה.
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
            כלב שאבד, רעל, שוקולד, פרכוס, הכשת נחש, חשש לכלבת ומכת חום. תשובה של כמה שורות לכל מצב.
          </span>
        </span>
        <span style={{ fontWeight: 800, fontSize: 16, color: '#c62828', whiteSpace: 'nowrap' }}>לעמוד החירום ←</span>
      </Link>

      <GuidesBrowser guides={ordered.map(card)} now={now.map(card)} />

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
          <Link href="/prices" className="link kv-tap">כל המחירים בעמוד אחד ←</Link>{' '}
          <Link href="/calculator" className="link kv-tap">לעמוד המחשבון המלא ←</Link>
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
