import { QuietLink as Link } from '@/components/shared/QuietLink'
import { notFound } from 'next/navigation'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { JsonLd, articleSchema, breadcrumbSchema, faqSchema } from '@/components/seo/JsonLd'
import { lawSpokes, getLawSpoke } from '@/lib/lawSpokes'
import { ReadingProgress } from '@/components/articles/ReadingProgress'
import { JoinCommunityCard } from '@/components/fx/JoinCommunityCard'
import { RelatedContentBlock } from '@/components/shared/RelatedContentBlock'
import {
  LawStyles, LegalNote, QuickAnswer, LawSectionView, LawCommunityAsk, LawFaq, LawUnchecked, LawSources,
} from '@/components/laws/LawParts'

export function generateStaticParams() {
  return lawSpokes.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const s = getLawSpoke(params.slug)
  if (!s) return buildMetadata({ title: 'דף לא נמצא', path: `/laws/${params.slug}`, noindex: true })
  return buildMetadata({
    title: s.title,
    description: s.description,
    path: `/laws/${s.slug}`,
    image: ogImageUrl({ title: s.label, subtitle: 'מה החוק אומר, עם מספרי סעיפים', tag: 'חוק' }),
    type: 'article',
    article: { section: 'חוקים על כלבים', publishedTime: s.published, modifiedTime: s.updated },
  })
}

export default async function LawSpokePage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const s = getLawSpoke(params.slug)
  if (!s) notFound()

  const schemas: Record<string, unknown>[] = [
    {
      ...articleSchema({
        title: s.title,
        description: s.description,
        path: `/laws/${s.slug}`,
        section: 'חוקים על כלבים',
        datePublished: s.published,
        dateModified: s.updated,
      }),
      citation: s.sources.map((x) => ({ '@type': 'CreativeWork', name: x.label, url: x.url })),
    },
    breadcrumbSchema([
      { name: 'בית', path: '/' },
      { name: 'חוקים על כלבים', path: '/laws' },
      { name: s.label, path: `/laws/${s.slug}` },
    ]),
    faqSchema(s.faq),
  ]

  return (
    <main className="page" style={{ maxWidth: 860 }}>
      <JsonLd data={schemas} />
      <ReadingProgress />
      <LawStyles />

      <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 28, padding: '6px 4px 18px', marginBottom: 8 }}>
        <FloatingShapes />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <Link href="/laws" className="kv-tap" style={{ fontSize: 15.5, color: 'var(--brand-dark)', textDecoration: 'none', fontWeight: 700 }}>
            → כל החוקים על כלבים בישראל
          </Link>
          <h1 className="page-title" style={{ fontSize: 36, marginTop: 10, lineHeight: 1.25 }}>{s.title}</h1>
        </div>
      </div>

      <QuickAnswer text={s.quickAnswer} updated={s.updated} />

      <article style={{ marginTop: 32 }}>
        {s.sections.map((sec, i) => (
          <div key={i}>
            <LawSectionView section={sec} />
            {i === 0 && <LawCommunityAsk text={s.communityAsk} />}
          </div>
        ))}
      </article>

      <div className="kv-paw-divider" aria-hidden="true" style={{ marginTop: 20 }} />

      <LawFaq items={s.faq} />

      <JoinCommunityCard tone="guides" src={`law-${s.slug}`} title="קרה לכם משהו דומה?" sub="ספרו בקבוצת הפייסבוק מה קרה ואיך זה נגמר, בלי שמות וכתובות. תשובה מחייבת נותנת רק הרשות." />

      <RelatedContentBlock heading="עוד בנושא" items={s.related} />

      <LawUnchecked items={s.unchecked} />
      <LawSources items={s.sources} />
      <div style={{ marginTop: 16 }}>
        <LegalNote />
      </div>
    </main>
  )
}
