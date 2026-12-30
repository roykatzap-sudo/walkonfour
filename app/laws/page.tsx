import { QuietLink as Link } from '@/components/shared/QuietLink'
import { RuLink } from '@/components/shared/RuLink'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { JsonLd, articleSchema, breadcrumbSchema, faqSchema } from '@/components/seo/JsonLd'
import { lawsContent, lawsPublished, lawsSources, lawsUpdated } from '@/lib/lawsContent'
import { lawSpokes } from '@/lib/lawSpokes'
import { ReadingProgress } from '@/components/articles/ReadingProgress'
import { JoinCommunityCard } from '@/components/fx/JoinCommunityCard'
import { RelatedContentBlock } from '@/components/shared/RelatedContentBlock'
import {
  LawStyles, LegalNote, QuickAnswer, LawSectionView, LawCommunityAsk, LawFaq, LawUnchecked, LawSources,
} from '@/components/laws/LawParts'

/** שורת הסבר קצרה לכל דף ממוקד. דף בלי שורה כאן פשוט יוצג בלי תיאור. */
const SPOKE_HINT: Record<string, string> = {
  'dog-fines': 'טבלה אחת עם כל הסכומים',
  'leash-fine': '500 ש"ח, ואיך מערערים',
  'dog-license': 'מי חייב, כמה עולה ומה במעבר דירה',
  'dangerous-breeds': 'שמונה גזעים ותנאי ההחזקה',
  'dog-bite': 'לנפגע ולבעל הכלב',
  'poop-fine': 'ומה קורה עם מאגרי הדנ"א',
  'tied-dog': 'מתי מותר ומה חייב להיות לכלב',
  'dog-in-rental': 'מה החוזה קובע',
  'dog-in-building': 'מה ועד הבית יכול לאסור',
}

export function generateMetadata() {
  return buildMetadata({
    title: lawsContent.title,
    description: lawsContent.description,
    path: '/laws',
    image: ogImageUrl({ title: 'חוקים על כלבים בישראל', subtitle: 'רישיון, רצועה, קנסות ושכנים, עם מספרי סעיפים', tag: 'חוק' }),
    type: 'article',
    article: { section: 'חוקים על כלבים', publishedTime: lawsPublished, modifiedTime: lawsUpdated },
  })
}

export default function LawsPage() {
  const schemas: Record<string, unknown>[] = [
    {
      ...articleSchema({
        title: lawsContent.title,
        description: lawsContent.description,
        path: '/laws',
        section: 'חוקים על כלבים',
        datePublished: lawsPublished,
        dateModified: lawsUpdated,
      }),
      citation: lawsSources.map((x) => ({ '@type': 'CreativeWork', name: x.label, url: x.url })),
    },
    breadcrumbSchema([
      { name: 'בית', path: '/' },
      { name: 'חוקים על כלבים בישראל', path: '/laws' },
    ]),
    faqSchema(lawsContent.faq),
  ]

  return (
    <main className="page" style={{ maxWidth: 860 }}>
      <JsonLd data={schemas} />
      <ReadingProgress />
      <LawStyles />

      <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 28, padding: '6px 4px 18px', marginBottom: 8 }}>
        <FloatingShapes />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <span className="section-tag">המדריך החוקי</span>
          <h1 className="page-title" style={{ fontSize: 40, lineHeight: 1.2 }}>{lawsContent.h1}</h1>
          <p className="page-sub" style={{ maxWidth: 620, fontSize: 17, color: '#5b4d3c', lineHeight: 1.7 }}>
            רישיון, רצועה, קנסות, גזעים מסוכנים, נשיכות, שכנים ושכירות. כל טענה עם מספר הסעיף שלה.
          </p>
        </div>
      </div>

      <QuickAnswer text={lawsContent.quickAnswer} updated={lawsUpdated} />
      <RuLink path="/laws" />

      {/* הדפים הממוקדים - גבוה בעמוד, כי רוב המבקרים מגיעים עם שאלה אחת */}
      <section style={{ marginTop: 28 }}>
        <h2 style={{ fontSize: 21, fontWeight: 900, color: 'var(--ink)', margin: '0 0 12px' }}>מה אתם צריכים לדעת?</h2>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fill, minmax(min(240px, 100%), 1fr))' }}>
          {lawSpokes.map((s) => (
            <Link key={s.slug} href={`/laws/${s.slug}`} className="law-spoke">
              <span style={{ fontWeight: 800, fontSize: 16.5, lineHeight: 1.4 }}>{s.label}</span>
              {SPOKE_HINT[s.slug] && <span style={{ fontSize: 14.5, color: '#6b5d4a', lineHeight: 1.5 }}>{SPOKE_HINT[s.slug]}</span>}
            </Link>
          ))}
        </div>
      </section>

      <div style={{ marginTop: 24 }}>
        <LawCommunityAsk text="נתקלתם בכלל או בקנס שלא ברור לכם? כתבו בקבוצת הפייסבוק באיזו עיר זה קרה ומה נאמר לכם." />
      </div>

      <article style={{ marginTop: 12 }}>
        {lawsContent.sections.map((s, i) => (
          <div key={i}>
            <LawSectionView section={s} id={`sec-${i}`} />
          </div>
        ))}
      </article>

      <div className="kv-paw-divider" aria-hidden="true" style={{ marginTop: 20 }} />

      <LawFaq items={lawsContent.faq} />

      <JoinCommunityCard tone="guides" src="laws" title="קיבלתם קנס, או הסתבכתם עם רישיון?" sub="ספרו בקבוצת הפייסבוק מה קרה ואיך זה נגמר, בלי שמות וכתובות. תשובה מחייבת נותנת רק הרשות." />

      <RelatedContentBlock
        heading="עוד בנושא"
        items={[
          { href: '/quiz', label: 'חידון חוקי הכלבים', reason: 'עשר שאלות עם הסבר ומקור לכל תשובה' },
          { href: '/guides/dog-license-fee', label: 'כמה עולה רישיון לכלב', reason: 'האגרה לכלב מעוקר ולכלב שאינו מעוקר' },
          { href: '/dog-friendly', label: 'איפה מותר להיכנס עם כלב', reason: 'חופים, תחבורה, בתי קפה ומלונות' },
          { href: '/glossary', label: 'מילון לבעלי כלבים', reason: 'שבב, מרכז הרישום, מאורת בידוד ועוד' },
        ]}
      />

      <LawUnchecked items={lawsContent.unchecked} />
      <LawSources items={lawsSources} />
      <div style={{ marginTop: 16 }}>
        <LegalNote />
      </div>
    </main>
  )
}
