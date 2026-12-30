import { breedAliases } from '@/lib/breedAliases'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { breeds, getBreed } from '@/lib/breeds'
import { getBreedDetail } from '@/lib/breedDetails'
import { getBreedSeo, deriveBreedFaq } from '@/lib/breedSeo'
import { RESTRICTED_BREEDS, getBreedSources } from '@/lib/breedSources'
import { ShareResult } from '@/components/shared/ShareResult'
import { BreedProfile } from '@/components/breeds/BreedProfile'
import { BreedSeoBlock } from '@/components/breeds/BreedSeoBlock'
import { BreedSources } from '@/components/breeds/BreedSources'
import { RelatedBreedsBlock } from '@/components/breeds/RelatedBreedsBlock'
import { JoinCommunityCard } from '@/components/fx/JoinCommunityCard'
import { comparisons } from '@/lib/comparisons'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { RuLink } from '@/components/shared/RuLink'
import {
  JsonLd,
  articleSchema,
  breadcrumbSchema,
  breedThingSchema,
  faqSchema,
} from '@/components/seo/JsonLd'
import { absoluteUrl, clampDescription, ogImageUrl } from '@/lib/seo'

/** הגזעים באתר שמופיעים בתוספת לחוק להסדרת הפיקוח על כלבים (שמונה גזעים בסך הכול). */
const DANGEROUS_SLUGS = RESTRICTED_BREEDS

export function generateStaticParams() {
  return breeds.map((b) => ({ slug: b.slug }))
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const b = getBreed(params.slug)
  if (!b) return { title: 'גזע לא נמצא · קהילה על ארבע' }

  // כותרת+תיאור עם מילות החיפוש הנפוצות: "[גזע]", "אופי", "מתאים לדירה/לילדים", "מחיר", "טיפוח", "אילוף".
  const apt = b.size === 'קטן' ? 'מתאים לדירה' : b.size === 'ענק' ? 'דורש מרחב' : 'מתאים לבית ולדירה'
  const kids = b.goodWithKids ? 'איך הוא עם ילדים' : 'פחות מתאים לילדים קטנים'
  // השם באנגלית בכותרת: רבים מחפשים אותו כך (chow chow הוא החיפוש הנפוץ ביותר שמציג אותנו בלי לחיצה)
  const title = `${b.name} (${b.en}): אופי, גודל והתאמה לבית`
  const also = breedAliases(b.slug)[0]
  const description = clampDescription(
    `כל המידע על ${b.name}${also ? `, או ${also}` : ''} (${b.en}): אופי ומזג, ${apt}, ${kids}, גודל ${b.size}, ` +
      `בריאות, טיפוח, מחיר ומקורות. תוחלת חיים ${b.lifespan} שנים.`,
  )
  const url = absoluteUrl(`/breeds/${b.slug}`)
  const ogImage = absoluteUrl(ogImageUrl({ title: b.name, subtitle: `${b.en} · אופי, התאמה ומדריך הגזע`, tag: 'גזע' }))
  return {
    title,
    description,
    keywords: [b.name, b.en, ...breedAliases(b.slug), `${b.name} אופי`, `${b.name} גזע`, `${b.name} מתאים לדירה`, 'גזעי כלבים'],
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'article', locale: 'he_IL', images: [{ url: ogImage, width: 1200, height: 630, alt: title }] },
    twitter: { card: 'summary_large_image', title, description, images: [ogImage] },
  }
}

export default async function BreedPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const b = getBreed(params.slug)
  if (!b) notFound()

  const detail = getBreedDetail(b.slug)
  const seo = getBreedSeo(b.slug)
  const desc = `מדריך הגזע ${b.name} (${b.en}): אופי, התאמה, בריאות וטיפוח. אורך חיים ${b.lifespan} שנים.`

  // ── Schema graph: Article + Thing(Breed) + FAQPage + BreadcrumbList ──
  const schemas: Record<string, unknown>[] = [
    breadcrumbSchema([
      { name: 'בית', path: '/' },
      { name: 'גזעי כלבים', path: '/breeds' },
      { name: b.name, path: `/breeds/${b.slug}` },
    ]),
    articleSchema({
      title: `${b.name} - מדריך גזע מלא`,
      description: desc,
      path: `/breeds/${b.slug}`,
      // תמונת OG 1200x630 (דרישת גוגל ≥1200px; תמונות הגזע הסטטיות הן 408px).
      image: absoluteUrl(ogImageUrl({ title: b.name, subtitle: `${b.en} · אופי, התאמה ומדריך הגזע`, tag: 'גזע' })),
      section: 'מדריכי גזעים',
    }),
    breedThingSchema({
      slug: b.slug,
      name: b.name,
      alternateNames: [b.en, ...breedAliases(b.slug)],
      description: b.blurb,
      wikipediaHeSlug: seo?.wikipediaSlug,
      wikipediaEnSlug: seo?.wikipediaEnSlug,
      wikidataId: seo?.wikidataId,
    }),
  ]
  // FAQ ידני אם קיים; אחרת שאלות שנגזרות מנתוני הגזע (מוצגות בעמוד וגם בסכמה).
  const faq = seo?.faq && seo.faq.length > 0 ? seo.faq : deriveBreedFaq(b)
  schemas.push(faqSchema(faq))

  return (
    <main>
      <JsonLd data={schemas} />
      {/* בלוק SEO חדש - מוצג מעל ה-BreedProfile הוויזואלי המלא */}
      {(seo || detail) && (
        <div className="page" style={{ paddingTop: 84, paddingBottom: 0 }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(30px, 5vw, 46px)', fontWeight: 900, lineHeight: 1.15, color: 'var(--ink)' }}>{b.name}</h1>
          <BreedSeoBlock breed={b} detail={detail} seo={seo} faq={faq} />
        </div>
      )}
      <RuLink path={`/breeds/${b.slug}`} />
      <BreedProfile breed={b} titleAs={seo || detail ? 'h2' : 'h1'} />
      <div className="page" style={{ paddingTop: 0, paddingBottom: 60, maxWidth: 860 }}>
        {/* קישור לדף החוק: לגזעים שברשימה לתנאי ההחזקה, ולכל השאר לחובות הכלליות */}
        <section style={{ marginTop: 28, padding: '18px 22px', background: '#fdf6e9', border: '1px solid rgba(201,154,91,.3)', borderRadius: 16 }}>
          <h2 style={{ margin: '0 0 6px', fontSize: 19, fontWeight: 900, color: 'var(--ink)' }}>מה החוק אומר?</h2>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.75, color: '#3a2e22' }}>
            {DANGEROUS_SLUGS.has(b.slug) ? (
              <>
                {b.name} נמצא ברשימת שמונת הגזעים המסוכנים שבחוק. אסור למכור או למסור אותו בלי אישור של הווטרינר העירוני, ואסור לייבא אותו. מי שמחזיק בו חייב להיות מעל גיל 18, ונדרשים עיקור או סירוס, זמם ורצועה עד שני מטרים ברחוב וחצר נעולה. לפני שמביאים אותו הביתה, קראו את{' '}
                <Link href="/laws/dangerous-breeds" className="link" style={{ fontWeight: 800 }}>תנאי ההחזקה של כלב מסוכן</Link>.
              </>
            ) : b.slug === 'mixed' ? (
              <>
                כלב מעורב נחשב מסוכן לפי החוק רק אם הוא הכלאה של{' '}
                <Link href="/laws/dangerous-breeds" className="link" style={{ fontWeight: 800 }}>אחד משמונת הגזעים המסוכנים</Link>
                {' '}ודומה לו גם בהתנהגות וגם במראה. כמו כל כלב, הוא צריך{' '}
                <Link href="/laws/dog-license" className="link" style={{ fontWeight: 800 }}>רישיון שנתי</Link>, שבב, חיסון כלבת ורצועה מחוץ לבית.
              </>
            ) : (
              <>
                {b.name} לא נמצא ברשימת הגזעים המסוכנים. כמו כל כלב, הוא צריך{' '}
                <Link href="/laws/dog-license" className="link" style={{ fontWeight: 800 }}>רישיון שנתי</Link>, שבב, חיסון כלבת ורצועה מחוץ לבית.
              </>
            )}
            {b.slug === 'canaan' && (
              <>
                {' '}ויש לנו גם עמוד על <Link href="/canaan-dog" className="link" style={{ fontWeight: 800 }}>הסיפור של הכלב הכנעני</Link>.
              </>
            )}
          </p>
        </section>
        {/* קישורים להשוואות הרלוונטיות שמערבות את הגזע */}
        {(() => {
          const related = comparisons.filter((c) => c.breedA === b.slug || c.breedB === b.slug)
          if (related.length === 0) return null
          return (
            <section style={{ marginTop: 28, padding: '20px 22px', background: '#fff', border: '1px solid rgba(201,154,91,.22)', borderRadius: 16 }}>
              <h2 style={{ margin: '0 0 10px', fontSize: 20, fontWeight: 900, color: 'var(--ink)' }}>
                השוואות שמערבות את {b.name}
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {related.map((c) => (
                  <Link key={c.slug} href={`/compare/${c.slug}`} className="chip3d" style={{ textDecoration: 'none', fontSize: 14 }}>
                    {c.title.split(' - ')[0]} →
                  </Link>
                ))}
              </div>
            </section>
          )
        })()}
        <RelatedBreedsBlock currentSlug={b.slug} />
        <div style={{ marginTop: 28 }}>
          <ShareResult
            text={`${b.name} (${b.en}) - אופי, התאמה למשפחה, בריאות ועלות גידול, במדריך הגזעים של קהילה על ארבע`}
            url={`${absoluteUrl(`/breeds/${b.slug}`)}?utm_source=share`}
            label="מכירים מישהו ששוקל את הגזע? שתפו"
          />
        </div>
        <JoinCommunityCard
          tone="guides"
          src="breed-end"
          cta="לספר בקבוצת הפייסבוק"
          title={b.slug === 'mixed' ? 'יש לכם כלב מעורב? ספרו עליו' : `יש לכם ${b.name}? ספרו איך זה באמת`}
          sub="גם על החלקים הפחות נוחים. מי שמתלבט עכשיו אם לגדל אחד ירוויח מזה."
        />
        <BreedSources slug={b.slug} name={b.name} market={getBreedSources(b.slug, seo ?? undefined)} />
      </div>
    </main>
  )
}
