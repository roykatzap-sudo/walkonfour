import { QuietLink as Link } from '@/components/shared/QuietLink'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { JsonLd, articleSchema, breadcrumbSchema, faqSchema } from '@/components/seo/JsonLd'
import { GroupLink } from '@/components/shared/GroupLink'
import { GuideShare } from '@/components/guides/GuideShare'
import { PRICES_FAQ, PRICES_UPDATED, PRICES_UPDATED_HE, PRICE_GROUPS } from '@/lib/priceList'

const TITLE = 'מחירון כלבים 2026: כמה עולה כל דבר לכלב'
const DESCRIPTION =
  'כל המחירים בעמוד אחד: וטרינר, חיסונים, עיקור, פנסיון, דוגיסיטר, דוגווקר, אילוף, מספרה ואוכל. נבדק בדצמבר 2026, עם מקורות לכל מחיר.'
const QUICK =
  'כלב עולה כ-330-670 ש"ח בחודש. ביקור אצל וטרינר עולה 200-300 ש"ח, לילה בפנסיון 95-150 ש"ח, טיול של חצי שעה עם דוגווקר 35-75 ש"ח, ועיקור או סירוס 700-2,500 ש"ח. בטבלאות למטה יש מחיר לכל דבר, וקישור למדריך עם המקורות.'

const NUM_RANGE = /(\d[\d,.]*-\d(?:[\d,.]*\d)?(?: ₪)?)/g
/** טווח מספרים לא נשבר בין שתי שורות. */
const keepRanges = (text: string) =>
  text.split(NUM_RANGE).map((part, i) => (i % 2 ? <span key={i} style={{ whiteSpace: 'nowrap' }}>{part}</span> : part))

export const metadata = buildMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/prices',
  image: ogImageUrl({ title: 'כמה עולה כל דבר לכלב?', subtitle: 'כל המחירים בעמוד אחד', tag: 'מחירון 2026' }),
  type: 'article',
  article: { section: 'עלויות', publishedTime: PRICES_UPDATED, modifiedTime: PRICES_UPDATED },
})

export default function PricesPage() {
  return (
    <main className="page page-narrow pl" style={{ maxWidth: 820 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: 'דף הבית', path: '/' },
            { name: 'מחירון כלבים', path: '/prices' },
          ]),
          articleSchema({ title: TITLE, description: DESCRIPTION, path: '/prices', section: 'עלויות', datePublished: PRICES_UPDATED, dateModified: PRICES_UPDATED }),
          faqSchema(PRICES_FAQ),
        ]}
      />

      <h1 className="page-title pl-title">כמה עולה כל דבר לכלב?</h1>
      <div className="pl-answer"><p>{keepRanges(QUICK)}</p></div>
      <p className="pl-note">נבדק עד {PRICES_UPDATED_HE}. לחיצה על שורה פותחת את המדריך, עם המקורות ועם מה שכדאי לשאול לפני שמשלמים.</p>

      <nav className="pl-nav" aria-label="קפיצה לנושא">
        {PRICE_GROUPS.map((g) => <a key={g.id} href={`#${g.id}`} className="kv-press">{g.title}</a>)}
      </nav>

      {PRICE_GROUPS.map((g) => (
        <section key={g.id} aria-labelledby={g.id}>
          <h2 id={g.id}>{g.title}</h2>
          <p>{g.lead}</p>
          <ul className="pl-list">
            {g.rows.map((r) => (
              <li key={r.label}>
                <Link href={r.href} prefetch={false}>
                  <span className="pl-what">{r.label}{r.note && <small>{keepRanges(r.note)}</small>}</span>
                  <span className="pl-price">{r.price}</span>
                  <i className="pl-go" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="pl-group">
        <h2>שילמתם מחיר אחר?</h2>
        <p>כתבו בקבוצה מה עשיתם, באיזו עיר וכמה זה עלה. ככה כולנו יודעים אם הצעה שקיבלנו סבירה.</p>
        <GroupLink src="prices" className="pl-btn kv-press">לקבוצת הפייסבוק</GroupLink>
      </section>

      <section aria-labelledby="pl-faq">
        <h2 id="pl-faq">שאלות נפוצות</h2>
        {PRICES_FAQ.map((f) => (
          <div key={f.q} className="pl-faq"><h3>{f.q}</h3><p>{keepRanges(f.a)}</p></div>
        ))}
      </section>

      <div className="pl-more">
        <Link href="/calculator" className="btn btn-ghost">כמה יעלה הכלב שלי בחודש?</Link>
        <Link href="/dog-food-prices" className="btn btn-ghost">השוואת שקי אוכל</Link>
      </div>

      <GuideShare title={TITLE} quickAnswer={QUICK} path="/prices" />

      <p className="pl-src">
        אלה טווחים ממחירונים שפורסמו, ולא הצעת מחיר. המחיר אצלכם יכול להיות אחר.
      </p>
    </main>
  )
}

const CSS = `
.pl { font-size: 17.5px; line-height: 1.75; color: #3a3128; }
.pl-title { font-size: clamp(28px, 4.4vw, 42px); margin: 4px 0 16px; }
.pl h2 { font-size: 24px; font-weight: 900; color: #2a2018; margin: 34px 0 6px; line-height: 1.35; scroll-margin-top: 90px; }
.pl h3 { font-size: 18.5px; font-weight: 800; color: #2a2018; margin: 0 0 4px; }
.pl p { margin: 0 0 12px; }
.pl-answer { background: #fdf6e9; border: 1px solid rgba(201,154,91,.3); border-inline-start: 6px solid #7a5200; border-radius: 16px; padding: 18px 22px; margin-bottom: 12px; }
.pl-answer p { margin: 0; font-size: 18.5px; font-weight: 600; color: #2a2018; }
.pl-note { font-size: 16px; color: #5a4b3a; }
.pl-nav { display: flex; flex-wrap: wrap; gap: 10px; }
.pl-nav a { display: inline-flex; align-items: center; min-height: 46px; padding: 8px 18px; border-radius: 999px; background: #fff; border: 1.5px solid rgba(138,100,49,.45); color: #2a2018; font-weight: 700; font-size: 16.5px; text-decoration: none; }
.pl ul.pl-list { list-style: none; margin: 0; padding: 0; background: #fff; border: 1px solid rgba(201,154,91,.35); border-radius: 16px; overflow: hidden; }
.pl-list li + li { border-top: 1px solid rgba(201,154,91,.22); }
.pl-list a { display: grid; grid-template-columns: 1fr auto 18px; align-items: center; gap: 12px; min-height: 56px; padding: 10px 16px; color: #2a2018; text-decoration: none; }
.pl-what { font-weight: 700; line-height: 1.45; }
.pl-what small { display: block; font-size: 15.5px; font-weight: 400; color: #5a4b3a; }
.pl-price { font-weight: 900; font-size: 18px; text-align: end; white-space: nowrap; }
.pl-go { width: 9px; height: 9px; border-left: 2.5px solid #7a5200; border-bottom: 2.5px solid #7a5200; transform: rotate(45deg); }
.pl-group { margin-top: 34px; background: #eef4ff; border: 1px solid rgba(24,119,242,.28); border-radius: 18px; padding: 20px 22px; color: #1b2a44; }
.pl-group h2 { margin-top: 0; color: #1b2a44; }
.pl-btn { display: inline-flex; align-items: center; min-height: 48px; padding: 10px 24px; border-radius: 999px; font-weight: 800; font-size: 16.5px; text-decoration: none; background: #1565d8; color: #fff; }
.pl-faq { padding: 12px 0; border-bottom: 1px solid rgba(201,154,91,.25); }
.pl-more { display: flex; flex-wrap: wrap; gap: 12px; margin: 28px 0; }
.pl-src { margin-top: 24px; font-size: 15.5px; color: #5a4b3a; }
.pl a:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; }
.pl-list a:active { background: #fdf6e9; }
@media (hover: hover) { .pl-list a:hover { background: #fdf6e9; } .pl-nav a:hover { border-color: #5c3d17; } }
@media (max-width: 420px) { .pl-list a { gap: 8px; padding: 10px 12px; } .pl-price { font-size: 17px; } }
`
