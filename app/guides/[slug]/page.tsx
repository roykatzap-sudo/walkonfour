import { EMERGENCY_CASES } from '@/lib/emergencyCases'
import { Fragment } from 'react'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import dynamic from 'next/dynamic'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { guides, getGuide, guideImg, type GuideTable } from '@/lib/guides'
import { Reveal3D } from '@/components/fx/Reveal3D'
import { JoinCommunityCard } from '@/components/fx/JoinCommunityCard'
import { GroupAsk } from '@/components/shared/GroupAsk'
import { RuLink } from '@/components/shared/RuLink'
import { GuideShare } from '@/components/guides/GuideShare'
import { GuideFeedback } from '@/components/guides/GuideFeedback'
import { JsonLd, articleSchema, breadcrumbSchema, faqSchema, howToSchema } from '@/components/seo/JsonLd'
import { ReadingProgress } from '@/components/articles/ReadingProgress'
import { buildMetadata } from '@/lib/seo'
import { HowWeCheckLink } from '@/components/trust/HowWeCheckLink'
import { getRelatedForGuide, getBreedsForGuide } from '@/lib/relatedContent'
import { relatedByContent } from '@/lib/guideGraph'
import { RelatedContentBlock } from '@/components/shared/RelatedContentBlock'
import { CostCalculatorBox as CostCalculator } from '@/components/tools/CostCalculatorBox'
import { ScrollRegion } from '@/components/shared/ScrollRegion'
import { PageArt, GUIDE_ART } from '@/components/shared/PageArt'

/** טבלת המאכלים נטענת רק במדריך המזון, כדי לא להכביד על שאר המדריכים. */
const FoodChecker = dynamic(() => import('@/components/guides/FoodChecker').then((m) => m.FoodChecker))

/** מדריכים שמופיעים בעמוד /emergency - מקבלים קישור חזרה אליו. */
const EMERGENCY_SLUGS = new Set(EMERGENCY_CASES.map((c) => c.slug))
/** בכלב אבד או נמצא הפרסום הוא חלק ממה שעושים עכשיו, ולכן רק שם יש הזמנה. */
const NO_ASK = new Set([...EMERGENCY_CASES.map((c) => c.slug).filter((s) => !/^(lost|found)-/.test(s)), 'dog-died-what-to-do'])

import { BoardingEstimate } from '@/components/guides/BoardingEstimate'

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }))
}

/** טווח מספרים כמו 95-150. הדפדפן שובר שורה אחרי המקף, ואז המחיר נקרא לא נכון. */
const NUM_RANGE = /(\d[\d,.]*-\d(?:[\d,.]*\d)?(?: ₪)?)/g
function keepRanges(text: string) {
  return text.split(NUM_RANGE).map((part, i) =>
    i % 2 ? <span key={i} style={{ whiteSpace: 'nowrap' }}>{part}</span> : part,
  )
}

/** מרנדר הדגשות markdown (**טקסט**), קישורים פנימיים ([טקסט](/נתיב)) וטלפונים ([03-1234567](tel:031234567)). התוכן שלנו, לא קלט משתמש. */
function renderBold(text: string) {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\((?:\/|tel:)[^)]*\))/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>
    const tel = part.match(/^\[([^\]]+)\]\((tel:\d+)\)$/)
    if (tel) return <a key={i} href={tel[2]} className="link" dir="ltr" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, whiteSpace: 'nowrap' }}>{tel[1]}</a>
    const link = part.match(/^\[([^\]]+)\]\((\/[^)]*)\)$/)
    if (link) return <Link key={i} href={link[2]!} className="link">{link[1]}</Link>
    return <Fragment key={i}>{keepRanges(part)}</Fragment>
  });
}

/** אותו טקסט בלי סימוני markdown, לנתונים המובנים. */
const plainText = (text: string) => text.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')

/** טבלה במדריך: בטלפון כל שורה מוצגת ככרטיס. */
function GuideTableView({ table }: { table: GuideTable }) {
  return (
    <figure style={{ margin: '0 0 34px' }}>
      <figcaption style={{ fontSize: 20, fontWeight: 900, color: '#2a2018', marginBottom: 10 }}>{table.caption}</figcaption>
      <ScrollRegion className="guide-table-wrap" label={table.caption}>
        {/* role-ים מפורשים: בטלפון השורות מוצגות ככרטיסים (display:block), וספארי מוחק אז את סמנטיקת הטבלה */}
        <table className={table.compact ? 'guide-table guide-table-c' : 'guide-table'} role="table">
          <thead role="rowgroup">
            <tr role="row">{table.head.map((h) => <th key={h} scope="col" role="columnheader">{h ? keepRanges(h) : <span className="kv-sr-only">נושא</span>}</th>)}</tr>
          </thead>
          <tbody role="rowgroup">
            {table.rows.map((row, r) => (
              <tr key={r} role="row">
                {row.map((c, k) =>
                  k === 0 ? (
                    <th key={k} scope="row" role="rowheader">{keepRanges(c)}</th>
                  ) : (
                    <td key={k} role="cell" data-label={table.head[k]}>{renderBold(c)}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
      {table.note && <p className="muted" style={{ fontSize: 14, lineHeight: 1.7, margin: '8px 0 0' }}>{keepRanges(table.note)}</p>}
    </figure>
  )
}

/** תאריך ISO -> "יוני 2026". התאריך הגלוי חייב להתאים לתאריך שבסכמה. */
function hebrewMonthYear(iso: string): string | null {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return new Intl.DateTimeFormat('he-IL', { year: 'numeric', month: 'long' }).format(d)
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const g = getGuide(params.slug)
  if (!g) return buildMetadata({ title: 'מדריך לא נמצא', path: `/guides/${params.slug}`, noindex: true })
  return buildMetadata({
    title: g.title,
    description: g.metaDescription ?? g.excerpt,
    path: `/guides/${g.slug}`,
    image: guideImg(g.photo, 1200),
    type: 'article',
    // הכותרות של מדריכי המחירון ארוכות ממילא; סיומת המותג דוחפת את "מחירון 2026"
    // אל מעבר לגבול החיתוך של גוגל, ולכן לא מוסיפים אותה כאן.
    rawTitle: true,
    article: { section: g.category, publishedTime: g.datePublished, modifiedTime: g.dateModified },
  })
}

export default async function GuidePage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const guide = getGuide(params.slug)
  if (!guide) notFound()

  // קישורים שמופו ידנית קודם, ואחריהם קישורים לפי התוכן עצמו (lib/guideGraph).
  const mapped = getRelatedForGuide(guide.slug)
  const related = [...mapped, ...relatedByContent(guide.slug).filter((r) => !mapped.some((m) => m.href === r.href))].slice(0, 6)

  const updatedLabel = guide.dateModified ? hebrewMonthYear(guide.dateModified) : null

  const structuredData = [
    breadcrumbSchema([
      { name: 'דף הבית', path: '/' },
      { name: 'מדריכים', path: '/guides' },
      { name: guide.title, path: `/guides/${guide.slug}` },
    ]),
    articleSchema({
      title: guide.title,
      description: guide.metaDescription ?? guide.excerpt,
      path: `/guides/${guide.slug}`,
      image: guideImg(guide.photo, 1200),
      section: guide.category,
      datePublished: guide.datePublished,
      dateModified: guide.dateModified ?? guide.datePublished,
      citation: guide.sources?.map((x) => x.url),
    }),
    ...(guide.faq?.length ? [faqSchema(guide.faq.map((f) => ({ q: f.q, a: plainText(f.a) })))] : []),
    // HowTo רק למדריכים שהם באמת רצף פעולות. במדריכי מחירון זו הצהרה שגויה.
    ...(guide.howTo
      ? [
          howToSchema({
            name: guide.title,
            description: guide.excerpt,
            path: `/guides/${guide.slug}`,
            image: guideImg(guide.photo, 1200),
            steps: guide.sections.map((s) => ({
              name: s.heading,
              text: plainText([...s.paragraphs, ...(s.bullets ?? [])].join(' ')),
            })),
          }),
        ]
      : []),
  ]

  return (
    <main>
      <JsonLd data={structuredData} />
      <ReadingProgress />
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .guide-section-h { position: relative; padding-top: 20px; }
            .guide-section-h::before {
              content: ''; position: absolute; top: 0; inset-inline-start: 0;
              width: 52px; height: 3px; border-radius: 2px;
              background: linear-gradient(90deg,#c99a5b,#e8c887);
            }
            .guide-toc { background: #fff; border: 1px solid rgba(201,154,91,.28); border-radius: 16px; padding: 16px 20px; margin: 0 0 34px; }
            .guide-toc strong { display: block; font-size: 17px; font-weight: 900; color: #2a2018; margin-bottom: 4px; }
            .guide-toc ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(260px, 100%), 1fr)); column-gap: 20px; }
            .guide-toc a { display: flex; align-items: center; min-height: 44px; font-size: 16px; line-height: 1.45; font-weight: 700; color: #7a5226; text-decoration: none; border-bottom: 1px solid rgba(201,154,91,.18); }
            .guide-toc a:active { opacity: .65; }
            .guide-toc a:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; }
            @media (hover: hover) and (pointer: fine) { .guide-toc a:hover { text-decoration: underline; } }
            .guide-faq {
              background: #fff; border: 1px solid rgba(201,154,91,.22);
              border-radius: 14px; padding: 14px 18px;
              box-shadow: var(--shadow-xs);
              transition: box-shadow var(--kv-dur-2,.34s) var(--kv-ease-warm,ease);
            }
            .guide-faq[open] { box-shadow: var(--hover-shadow-sm, 0 6px 20px rgba(42,32,24,.08)); }
            .guide-faq:focus-within { outline: 3px solid #5c3d17; outline-offset: 2px; }
            .guide-faq summary { list-style: none; }
            .guide-faq summary::-webkit-details-marker { display: none; }
            .guide-table-wrap { overflow-x: auto; border: 1px solid rgba(201,154,91,.3); border-radius: 14px; background: #fff; }
            .guide-table { width: 100%; border-collapse: collapse; font-size: 15.5px; line-height: 1.6; min-width: 520px; }
            .guide-table th, .guide-table td { padding: 12px 14px; text-align: start; vertical-align: top; border-bottom: 1px solid rgba(201,154,91,.2); color: #3a3128; }
            .guide-table thead th { background: #fdf6e9; font-weight: 800; color: #2a2018; }
            .guide-table tbody th { font-weight: 800; color: #2a2018; white-space: nowrap; }
            .guide-table tbody tr:last-child th, .guide-table tbody tr:last-child td { border-bottom: none; }
            @media (max-width: 600px) {
              .guide-table { min-width: 0; }
              .guide-table:not(.guide-table-c) thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
              .guide-table:not(.guide-table-c) tr { display: block; padding: 12px 0; border-bottom: 1px solid rgba(201,154,91,.25); }
              .guide-table:not(.guide-table-c) tbody tr:last-child { border-bottom: none; }
              .guide-table:not(.guide-table-c) th, .guide-table:not(.guide-table-c) td { display: block; border-bottom: none; padding: 3px 16px; }
              .guide-table:not(.guide-table-c) tbody th { white-space: normal; font-size: 16.5px; padding-bottom: 6px; }
              .guide-table:not(.guide-table-c) td::before { content: attr(data-label); display: block; font-size: 13.5px; font-weight: 800; color: #8a6431; }
              .guide-table:not(.guide-table-c) td:empty { display: none; }
              .guide-table:not(.guide-table-c) td + td { margin-top: 6px; }
              .guide-table-c { font-size: 15px; }
              .guide-table-c th, .guide-table-c td { padding: 9px 8px; }
              .guide-table-c tbody th { white-space: normal; }
            }
            @media (prefers-reduced-motion: reduce) { .guide-faq { transition: none; } }
          `,
        }}
      />

      {/* HERO */}
      <section style={{ position: 'relative', minHeight: 420, display: 'flex', alignItems: 'flex-end', overflow: 'hidden' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          loading="eager"
          fetchPriority="high"
          decoding="async"
          src={guideImg(guide.photo, 1080)}
          srcSet={[480, 780, 1080, 1400, 1900].map((w) => `${guideImg(guide.photo, w)} ${w}w`).join(', ')}
          sizes="100vw"
          alt={guide.title}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(42,32,24,.94), rgba(42,32,24,.45) 55%, rgba(42,32,24,.25))' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 860, margin: '0 auto', width: '100%', padding: '120px 24px 40px', color: '#fff' }}>
          <Link href="/guides" style={{ color: '#f0d49a', fontWeight: 700, fontSize: 15, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 44 }}>
            <span aria-hidden="true">→</span> חזרה לכל המדריכים
          </Link>
          <div style={{ marginTop: 14, marginBottom: 6 }}>
            <span className="chip3d-dark">{guide.category}</span>
          </div>
          <h1 className="display" style={{ fontSize: 'clamp(28px,4.4vw,46px)', fontWeight: 900, lineHeight: 1.18, margin: '6px 0 10px' }}>
            {keepRanges(guide.title)}
          </h1>
          <p style={{ fontSize: 17.5, color: 'rgba(255,255,255,.9)', maxWidth: 620, lineHeight: 1.65 }}>{guide.excerpt}</p>
          <span className="kv-shimmer-line" data-kv-reveal="in" aria-hidden="true" style={{ marginTop: 14 }} />
          <p style={{ marginTop: 12, fontSize: 14.5, color: 'rgba(255,255,255,.78)', fontWeight: 600 }}>
            {updatedLabel ? `עודכן: ${updatedLabel} · ` : ''}זמן קריאה משוער: {guide.readMinutes} דקות
          </p>
        </div>
      </section>

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '40px 24px 80px' }}>
        {/* תשובה קצרה בראש המדריך - מי שבא עם שאלה מקבל תשובה מיד */}
        {guide.quickAnswer && (
          <div
            style={{
              background: '#fdf6e9', border: '1px solid rgba(201,154,91,.3)', borderInlineStart: '5px solid var(--brand)',
              borderRadius: 16, padding: '20px 22px', marginBottom: 34,
            }}
          >
            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--brand-dark, #a97c46)', marginBottom: 6 }}>בקצרה</div>
            <p style={{ margin: 0, fontSize: 17.5, lineHeight: 1.75, color: '#2a2018', fontWeight: 600 }}>{renderBold(guide.quickAnswer)}</p>
            {guide.sources && guide.sources.length > 0 && (
              <p style={{ margin: '8px 0 0', fontSize: 15 }}>
                <a href="#sources" className="link" style={{ display: 'inline-block', padding: '10px 0' }}>{guide.sources.length === 1 ? 'המקור לתשובה' : `${guide.sources.length} מקורות למדריך`}</a>
              </p>
            )}
          </div>
        )}

        <RuLink path={`/guides/${guide.slug}`} />

        {guide.slug === 'what-dogs-can-eat' && <FoodChecker />}

        {/* טבלת סיכום - עובדות בשליש הראשון של העמוד, בפורמט שקל לסרוק */}
        {guide.table && <GuideTableView table={guide.table} />}
        {guide.category === 'עלויות' && (
          <p style={{ margin: '0 0 18px' }}><Link href="/prices" className="link" style={{ display: 'inline-block', padding: '10px 0', fontWeight: 700 }}>כמה עולה כל דבר לכלב, בעמוד אחד ←</Link></p>
        )}

        {/* תוכן עניינים: רק כשיש מספיק פרקים כדי שיחסוך גלילה */}
        {guide.sections.length >= 5 && (
          <nav className="guide-toc no-print" aria-label="תוכן המדריך">
            <strong>במדריך הזה</strong>
            <ul>
              {guide.sections.map((s, i) => (
                <li key={i}><a href={`#s${i + 1}`}>{s.heading}</a></li>
              ))}
              {guide.faq && guide.faq.length > 0 && <li><a href="#faq">שאלות נפוצות</a></li>}
            </ul>
          </nav>
        )}

        {/* SECTIONS */}
        <article>
          {guide.sections.map((s, i) => (
            <Reveal3D key={i} as="section">
              <div style={{ marginBottom: 34 }}>
                <h2 id={`s${i + 1}`} className="guide-section-h" style={{ scrollMarginTop: 96, fontSize: 25, fontWeight: 900, marginBottom: 12, color: '#2a2018' }}>{s.heading}</h2>
                {s.paragraphs.map((p, j) => (
                  <p key={j} style={{ fontSize: 16.5, lineHeight: 1.9, color: '#3a3128', marginBottom: 14, maxWidth: '66ch' }}>{renderBold(p)}</p>
                ))}
                {s.bullets && (
                  <ul style={{ margin: '0 0 14px', paddingInlineStart: 24, maxWidth: '66ch' }}>
                    {s.bullets.map((b, j) => (
                      <li key={j} style={{ fontSize: 16.5, lineHeight: 1.8, color: '#3a3128', marginBottom: 8 }}>{renderBold(b)}</li>
                    ))}
                  </ul>
                )}
                {s.table && <GuideTableView table={s.table} />}
              </div>
              {i === 0 && guide.slug === 'dog-boarding-cost' && <BoardingEstimate />}
              {/* שאלה לקהילה לפי הנושא, אחרי התשובה הראשונה. במדריכי חירום ובאבל אין הזמנות בכלל */}
              {i === 0 && guide.communityAsk && !NO_ASK.has(guide.slug) && (
                <GroupAsk q={guide.communityAsk} src="guide-inline" art={GUIDE_ART[guide.slug] ? <PageArt name={GUIDE_ART[guide.slug]!} size="sm" lazy /> : undefined} />
              )}
            </Reveal3D>
          ))}
        </article>

        {/* כלי משלים למדריך: מחולל המודעות למדריך "כלב אבד", ועמוד החירום למדריכי הבטיחות */}
        {guide.slug === 'lost-dog-first-24-hours' && (
          <aside className="no-print" style={{ background: '#fdf6e9', border: '1px solid rgba(201,154,91,.3)', borderRadius: 16, padding: '18px 22px', margin: '0 0 30px' }}>
            <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.8, color: '#2a2018' }}>
              <strong>צריכים מודעה עכשיו?</strong> המחולל שלנו מכין מודעת &quot;כלב אבד&quot; להדפסה ותמונה לשיתוף בוואטסאפ ובקבוצות פייסבוק.{' '}
              <Link href="/tools/lost-dog-poster" className="link" style={{ fontWeight: 800 }}>להכנת מודעה</Link>
            </p>
          </aside>
        )}
        {guide.slug === 'found-dog-what-to-do' && (
          <aside className="no-print" style={{ background: '#fdf6e9', border: '1px solid rgba(201,154,91,.3)', borderRadius: 16, padding: '18px 22px', margin: '0 0 30px' }}>
            <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.8, color: '#2a2018' }}>
              <strong>מחפשים את הבעלים?</strong> המחולל שלנו מכין מודעת &quot;נמצא כלב&quot; להדפסה ותמונה לשיתוף בוואטסאפ ובקבוצות פייסבוק.{' '}
              <Link href="/tools/lost-dog-poster?mode=found" className="link" style={{ fontWeight: 800 }}>להכנת מודעה</Link>
            </p>
          </aside>
        )}
        {EMERGENCY_SLUGS.has(guide.slug) && (
          <p className="no-print" style={{ margin: '0 0 30px', fontSize: 15.5, lineHeight: 1.7 }}>
            <Link href={`/emergency#${guide.slug}`} className="link" style={{ fontWeight: 800 }}>כל מצבי החירום בעמוד אחד</Link>
            {' '}· כדאי לשמור בטלפון.
          </p>
        )}

        {/* מחשבון מוטמע - רק במדריכי עלויות. מי שמחפש "כמה עולה" רוצה לחשב,
            לא רק לקרוא. מעלה זמן שהייה ונותן רגע שיתוף בתוך הדף המדורג. */}
        {guide.category === 'עלויות' && (
          <section className="kv-reveal" style={{ marginTop: 28, marginBottom: 8 }} aria-labelledby="guide-calc-h">
            <div style={{ textAlign: 'center', marginBottom: 12 }}>
              <span className="section-tag">אל תנחשו</span>
              <h2 id="guide-calc-h" style={{ fontSize: 26, fontWeight: 900, color: 'var(--ink)', margin: '8px 0 6px' }}>
                חשבו כמה זה יוצא אצלכם
              </h2>
              <p style={{ fontSize: 15.5, color: '#5f574c', lineHeight: 1.7, maxWidth: 560, margin: '0 auto' }}>
                בחרו גזע וגודל וקבלו הערכת עלות חודשית ושנתית, כולל ההוצאות הגדולות של השנה הראשונה.
              </p>
            </div>
            <CostCalculator />
          </section>
        )}

        {/* TIPS - כרטיס כהה עם חשיפה מדורגת חתומה */}
        <div className="kv-reveal" style={{ background: 'var(--ink)', borderRadius: 20, padding: '26px 28px', color: '#fff', marginTop: 12 }}>
          <h2 style={{ margin: '0 0 14px', fontSize: 20, fontWeight: 900, color: '#e8c887' }}>נקודות מהירות</h2>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }} data-kv-stagger>
            {guide.tips.map((t, i) => (
              <li key={i} className="kv-reveal kv-reveal-start" style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 15.5, lineHeight: 1.6, color: 'rgba(255,255,255,.9)' }}>
                <span aria-hidden="true" style={{ color: '#e8c887', fontWeight: 900, flexShrink: 0 }}>✓</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* שיתוף - אחרי הקריאה, לא לפני התוכן */}
        <div style={{ marginTop: 26 }}>
          <GuideShare title={guide.title} quickAnswer={guide.quickAnswer} path={`/guides/${guide.slug}`} />
          <GuideFeedback slug={guide.slug} />
        </div>

        {/* FAQ - גלוי בעמוד. גוגל מכבד רק נתונים מובנים שגם נראים למשתמש. */}
        {guide.faq && guide.faq.length > 0 && (
          <section id="faq" className="kv-reveal" style={{ marginTop: 40, scrollMarginTop: 96 }}>
            <h2 style={{ fontSize: 25, fontWeight: 900, color: '#2a2018', margin: '0 0 14px' }}>שאלות נפוצות</h2>
            <div style={{ display: 'grid', gap: 10 }}>
              {guide.faq.map((f, i) => (
                <details key={i} id={`faq-${i}`} className="guide-faq">
                  <summary className="kv-press" style={{ cursor: 'pointer', fontWeight: 800, fontSize: 16.5, color: '#2a2018', lineHeight: 1.5 }}>
                    {f.q}
                  </summary>
                  <p style={{ margin: '10px 0 0', fontSize: 16.5, lineHeight: 1.9, color: '#3a3128' }}>{renderBold(f.a)}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* מקורות - קישורים חיצוניים שעליהם נשען המדריך */}
        {guide.sources && guide.sources.length > 0 && (
          <section id="sources" style={{ marginTop: 36, scrollMarginTop: 96 }}>
            <h2 style={{ fontSize: 20, fontWeight: 900, color: '#2a2018', margin: '0 0 10px' }}>מקורות</h2>
            <ul style={{ margin: 0, paddingInlineStart: 20, display: 'grid', gap: 6 }}>
              {guide.sources.map((src) => (
                <li key={src.url} style={{ fontSize: 15, lineHeight: 1.6 }}>
                  <a href={src.url} target="_blank" rel="noopener noreferrer" className="link">{src.label}</a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* responsibility note for health/safety guides */}
        <p className="muted" style={{ marginTop: 18, fontSize: 14, lineHeight: 1.7 }}>
          המדריך הוא מידע כללי, ולא תחליף לייעוץ מקצועי. בכל חשש בריאותי או התנהגותי
          ממשי - כדאי להתייעץ עם וטרינר או מאלף מוסמך.
        </p>

        {/* גילוי נאות: איך נכתב המדריך. גוגל ממליץ לגלות שימוש באוטומציה. */}
        <p className="muted" style={{ marginTop: 10, fontSize: 14, lineHeight: 1.7 }}>
          <strong>איך נכתב המדריך:</strong> מערכת קהילה על ארבע כתבה אותו בעזרת כלי בינה מלאכותית.
          {guide.sources && guide.sources.length > 0
            ? ' הוא מבוסס על המקורות שברשימה למעלה. תאריך העדכון הוא היום שבו הטקסט השתנה לאחרונה, ולא בדיקה מחדש של כל מקור.'
            : ''}
          {guide.category === 'בריאות' && ' וטרינר לא כתב ולא בדק את המדריך.'}{' '}
          מצאתם טעות? <Link href="/how-we-check#report" className="link">כתבו לנו</Link> ונתקן.{' '}
          <HowWeCheckLink />.
        </p>

        {/* CTA - קבוצת הפייסבוק (קהילה אמיתית) */}
        {!NO_ASK.has(guide.slug) && <JoinCommunityCard tone="guides" />}

        {/* RELATED - קישורים סמנטיים בתוך אשכול העלויות */}
        <RelatedContentBlock heading={guide.category === 'עלויות' ? 'מדריכי עלויות שכדאי לקרוא לפני שמחליטים' : 'מדריכים קשורים'} items={related} />

        {/* מזרים סמכות מדפי המחירון לדפי הגזע */}
        <RelatedContentBlock heading="כמה עולה לגדל גזע מסוים?" items={getBreedsForGuide(guide.slug)} />
      </div>
    </main>
  )
}
