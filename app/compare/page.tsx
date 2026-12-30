import { QuietLink as Link } from '@/components/shared/QuietLink'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { JsonLd, breadcrumbSchema } from '@/components/seo/JsonLd'
import { comparisons } from '@/lib/comparisons'
import { breeds } from '@/lib/breeds'

export const metadata = buildMetadata({
  title: 'השוואות גזעים - מי מתאים לכם יותר?',
  description:
    'השוואות צד-בצד בין גזעי הכלבים הפופולריים בישראל: לברדור מול גולדן, רוטוויילר מול דוברמן, האסקי מול מלינואה ועוד - טבלה, מחירים ופסק דין כן.',
  path: '/compare',
  image: ogImageUrl({ title: 'איזה גזע מתאים לכם יותר?', subtitle: 'השוואות צד בצד', tag: 'השוואת גזעים' }),
})

export default function CompareHubPage() {
  const schemas: Record<string, unknown>[] = [
    breadcrumbSchema([
      { name: 'בית', path: '/' },
      { name: 'גזעים', path: '/breeds' },
      { name: 'השוואות', path: '/compare' },
    ]),
  ]

  const nameOf = (slug: string) => breeds.find((b) => b.slug === slug)?.name ?? slug

  return (
    <main className="page" style={{ maxWidth: 860 }}>
      <JsonLd data={schemas} />
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .cmp-hub-card {
              display: block; padding: 20px 22px; background: #fff;
              border: 1px solid rgba(201,154,91,.22); border-radius: 18px;
              box-shadow: var(--shadow-xs);
              text-decoration: none; position: relative; overflow: hidden;
              transition: transform .2s cubic-bezier(.2,.7,.3,1), box-shadow .2s ease, border-color .2s ease;
            }
            .cmp-hub-card::before {
              content: ''; position: absolute; top: 0; inset-inline-start: 0;
              width: 4px; height: 100%; background: linear-gradient(180deg,#c99a5b,#e8c887);
              transform: scaleY(0); transform-origin: top; transition: transform .25s ease;
            }
            @media (hover: hover) and (pointer: fine) { .cmp-hub-card:hover {
              transform: translateY(-3px);
              box-shadow: var(--hover-shadow-md, 0 12px 30px rgba(42,32,24,.1));
              border-color: rgba(201,154,91,.45);
            } }
            @media (hover: hover) and (pointer: fine) { .cmp-hub-card:hover::before { transform: scaleY(1); } }
            .cmp-hub-card:focus-visible { outline: 3px solid #5c3d17; outline-offset: 3px; }
            .cmp-hub-arrow { transition: gap .2s ease; }
            @media (hover: hover) and (pointer: fine) { .cmp-hub-card:hover .cmp-hub-arrow { gap: 10px; } }
            @media (prefers-reduced-motion: reduce) {
              .cmp-hub-card, .cmp-hub-card::before, .cmp-hub-arrow { transition: none; }
              @media (hover: hover) and (pointer: fine) { .cmp-hub-card:hover { transform: none; } }
            }
          `,
        }}
      />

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
        <div className="kv-reveal" style={{ position: 'relative', zIndex: 2 }}>
          <span className="section-tag">השוואות גזעים</span>
          <h1 className="page-title" style={{ fontSize: 38 }}>איזה גזע מתאים לכם יותר?</h1>
          <p className="page-sub" style={{ maxWidth: 620, fontSize: 17, color: '#5b4d3c', lineHeight: 1.7 }}>
            השוואות כנות, צד-בצד: אופי, אנרגיה, מחיר, בריאות והתאמה לחיים בישראל - ובסוף פסק דין ברור.
          </p>
          <span className="kv-shimmer-line" aria-hidden="true" style={{ marginTop: 14 }} />
        </div>
      </div>

      <div style={{ display: 'grid', gap: 14, marginTop: 20 }} data-kv-stagger>
        {comparisons.map((c) => (
          <Link key={c.slug} href={`/compare/${c.slug}`} className="cmp-hub-card kv-reveal">
            <div style={{ fontWeight: 900, fontSize: 19, color: 'var(--ink)', marginBottom: 6 }}>
              {nameOf(c.breedA)} מול {nameOf(c.breedB)}
            </div>
            <p style={{ margin: 0, fontSize: 15, color: '#5b4d3c', lineHeight: 1.7 }}>{c.excerpt}</p>
            <span className="cmp-hub-arrow" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 12, fontWeight: 800, fontSize: 14, color: 'var(--brand-dark)' }}>
              להשוואה המלאה <span aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </div>

      <div style={{ marginTop: 32, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link href="/match" className="btn btn-primary">איזה כלב מתאים לכם? קבלו המלצה</Link>
        <Link href="/breeds" className="btn btn-ghost">לכל הגזעים</Link>
      </div>
    </main>
  )
}
