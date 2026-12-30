import type { Metadata } from 'next'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { notFound } from 'next/navigation'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { JsonLd, breadcrumbSchema, faqSchema } from '@/components/seo/JsonLd'
import { WalkBoard } from '@/components/walks/WalkCard'
import '@/components/walks/walks.css'
import { FaqAccordion } from '@/components/marketing/FaqAccordion'
import { JoinCommunityCard } from '@/components/fx/JoinCommunityCard'
import { WALKS_CHECKED_AT, walkDate, type Walk } from '@/lib/walks'
import { getWalkArea, walkAreas, walksInArea, type WalkArea } from '@/lib/walkAreas'

export const dynamicParams = false
export function generateStaticParams() {
  return walkAreas.map((a) => ({ area: a.slug }))
}

const names = (list: Walk[]) => list.map((w) => w.name).join('; ')
const split = (a: WalkArea) => {
  const all = walksInArea(a)
  return {
    all,
    yes: all.filter((w) => w.policy.entry === 'allowed'),
    no: all.filter((w) => w.policy.entry === 'forbidden'),
  }
}
const titleOf = (a: WalkArea) => `מסלולי טיול עם כלבים ${a.inName}`

export async function generateMetadata(props: { params: Promise<{ area: string }> }): Promise<Metadata> {
  const params = await props.params;
  const a = getWalkArea(params.area)
  if (!a) return {}
  const { yes, no } = split(a)
  return buildMetadata({
    title: `${titleOf(a)}: ${yes.length} מקומות שמותר`,
    rawTitle: true,
    description: `${yes.length} מקומות ${a.inName} שבהם מותר לטייל עם כלב לפי מקור רשמי${no.length ? `, ו-${no.length} שבהם אסור` : ''}. בכל מקום כתוב אם צריך מחסום פה, עם קישור למקור ולניווט.`,
    path: `/walks/${a.slug}`,
    image: ogImageUrl({ title: titleOf(a), subtitle: 'איפה מותר, איפה אסור, ומה המקור', tag: 'טיולים' }),
  })
}

export default async function WalkAreaPage(props: { params: Promise<{ area: string }> }) {
  const params = await props.params;
  const a = getWalkArea(params.area)
  if (!a) notFound()
  const { all, yes, no } = split(a)
  const noMuzzle = yes.filter((w) => w.policy.muzzle === 'not-mentioned')
  const muzzle = yes.filter((w) => w.policy.muzzle === 'required')

  const faq = [
    {
      q: `לאן מותר לטייל עם כלב ${a.inName}?`,
      a: `מצאנו מקור רשמי שמתיר כניסה ל-${yes.length} מקומות: ${names(yes)}. בכולם הכלב ברצועה.`,
    },
    {
      q: 'צריך מחסום פה?',
      a:
        (noMuzzle.length ? `ב-${muzzle.length} מתוך ${yes.length} המקומות המותרים כתוב שחובה מחסום פה.` : 'כן. בכל המקומות המותרים ברשימה הזאת חובה מחסום פה.') +
        (noMuzzle.length ? ` ב${noMuzzle.length === 1 ? 'מקום אחד' : `-${noMuzzle.length} מקומות`} המקור מתיר כניסה ולא מזכיר מחסום: ${names(noMuzzle)}.` : ' לכן לוקחים אחד תמיד, ומתרגלים אותו בבית לפני הטיול.'),
    },
    ...(no.length
      ? [{ q: `לאן אסור להיכנס עם כלב ${a.inName}?`, a: `לפי המקורות הרשמיים אסור להיכנס ל${no.length === 1 ? '' : `-${no.length} מקומות: `}${names(no)}. ליד כל מקום כאן מופיע מקום קרוב שבו מותר, אם מצאנו כזה.` }]
      : []),
    {
      q: 'מותר לכלב להיכנס למים בטיול?',
      a: 'בגנים לאומיים ובשמורות אסור לכלבים להיכנס למעיינות ולבריכות. מביאים מים וקערה מהבית.',
    },
  ]

  return (
    <main className="page">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: 'דף הבית', path: '/' },
            { name: 'מסלולי טיול עם כלבים', path: '/walks' },
            { name: a.short, path: `/walks/${a.slug}` },
          ]),
          faqSchema(faq),
        ]}
      />
      <section className="wk-hero">
        <Link href="/walks" className="section-tag" style={{ textDecoration: 'none', padding: '11px 0', margin: '-11px 0 3px' }}>
          לכל המקומות בארץ
        </Link>
        <h1 className="page-title" style={{ marginTop: 8 }}>
          {titleOf(a)}
        </h1>
        <p className="page-sub">
          ב-{yes.length} מקומות {a.inName} כתוב במקור רשמי שמותר להיכנס עם כלב{no.length ? `, וב-${no.length} כתוב שאסור` : ''}. גם איפה שמותר הכלב ברצועה, וברוב הגנים הלאומיים גם עם מחסום פה. הבדיקה האחרונה: {walkDate(WALKS_CHECKED_AT)}.
        </p>
      </section>

      <section className="wk-basics" aria-labelledby="wk-before">
        <h2 id="wk-before">לפני שיוצאים</h2>
        <ul>
          <li>
            <strong>לוקחים:</strong> רצועה, מחסום פה, מים, קערה ושקיות.
          </li>
          <li>
            <strong>בודקים שהמקום פתוח.</strong> שבילים נסגרים בגלל גשם, שריפה ועבודות. בגנים הלאומיים צריך לרוב כרטיס, ולפעמים הזמנה מראש.
          </li>
          <li>
            {a.tip.text} <Link href={a.tip.href}>{a.tip.link}</Link>.
          </li>
          <li>
            <strong>אחרי הטיול</strong> עוברים עם היד על כל הגוף ומחפשים <Link href="/guides/dog-ticks-ehrlichiosis">קרציות</Link>, גם בין האצבעות ובאוזניים.
          </li>
        </ul>
      </section>

      <WalkBoard walks={all} />

      <FaqAccordion groups={[{ title: 'שאלות נפוצות', items: faq }]} />

      <section className="wk-basics" aria-labelledby="wk-more-areas" style={{ marginTop: 28 }}>
        <h2 id="wk-more-areas">עוד מקומות</h2>
        <nav className="wk-areas" aria-label="אזורים וערים">
          {walkAreas
            .filter((x) => x.slug !== a.slug)
            .map((x) => (
              <Link key={x.slug} href={`/walks/${x.slug}`}>
                טיולים: {x.short}
              </Link>
            ))}
          {a.cities.map((c) => (
            <Link key={c.href} href={c.href}>
              גינות כלבים: {c.label}
            </Link>
          ))}
        </nav>
      </section>

      <JoinCommunityCard tone="walks" />
    </main>
  )
}
