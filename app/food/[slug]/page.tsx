import { QuietLink as Link } from '@/components/shared/QuietLink'
import { notFound } from 'next/navigation'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { JsonLd, articleSchema, breadcrumbSchema, faqSchema } from '@/components/seo/JsonLd'
import { GroupLink } from '@/components/shared/GroupLink'
import { GuideShare } from '@/components/guides/GuideShare'
import { Icon } from '@/components/shared/Icon'
import { VERDICTS } from '@/lib/foodSafety'
import { FOOD_PAGES, FOOD_PAGES_UPDATED, WEIGHT_BANDS, getFoodPage } from '@/lib/foodPages'

export const dynamicParams = false

export function generateStaticParams() {
  return FOOD_PAGES.map((p) => ({ slug: p.slug }))
}

const titleOf = (p: { q: string; titleTail: string }) => `${p.q} ${p.titleTail}`

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const p = getFoodPage(params.slug)
  if (!p) return buildMetadata({ title: 'דף לא נמצא', path: `/food/${params.slug}`, noindex: true })
  return buildMetadata({
    title: titleOf(p),
    description: p.quick,
    path: `/food/${p.slug}`,
    image: ogImageUrl({ title: p.q, subtitle: VERDICTS[p.food.verdict].label, tag: 'מה מותר לכלב לאכול' }),
    type: 'article',
    article: { section: 'תזונה', publishedTime: FOOD_PAGES_UPDATED, modifiedTime: FOOD_PAGES_UPDATED },
  })
}

/** שאלות שהעמוד עונה עליהן, גם לסכמה: השאלה הראשית, הכמות, התאונה והשאר. */
function allFaq(p: NonNullable<ReturnType<typeof getFoodPage>>) {
  const amount = p.amount
    ? WEIGHT_BANDS[p.amount.band].map((b, i) => `${b}: ${p.amount!.rows[i]}`).join('. ') + `.${p.amount.often ? ` ${p.amount.often}.` : ''}`
    : p.amountText
  return [
    { q: p.q, a: p.quick },
    ...(amount ? [{ q: `כמה ${p.food.name} מותר לכלב?`, a: amount }] : []),
    { q: p.accident.q, a: p.accident.a },
    ...p.faq,
  ]
}

export default async function FoodPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const p = getFoodPage(params.slug)
  if (!p) notFound()
  const { food } = p
  const path = `/food/${p.slug}`
  const related = p.related.map((s) => getFoodPage(s)).filter((x): x is NonNullable<typeof x> => !!x)
  // ששת המאכלים הבאים ברשימה, במעגל: ככה לכל עמוד מגיעים קישורים מכמה עמודים אחרים.
  const at = FOOD_PAGES.findIndex((x) => x.slug === p.slug)
  const more = Array.from({ length: FOOD_PAGES.length - 1 }, (_, i) => FOOD_PAGES[(at + 1 + i) % FOOD_PAGES.length].slug)
    .filter((s) => !p.related.includes(s))
    .slice(0, 6)
    .map((s) => getFoodPage(s))
    .filter((x): x is NonNullable<typeof x> => !!x)

  return (
    <main className="page page-narrow fp" style={{ maxWidth: 820 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: 'דף הבית', path: '/' },
            { name: 'מה מותר לכלב לאכול', path: '/guides/what-dogs-can-eat' },
            { name: p.q, path },
          ]),
          {
            ...articleSchema({ title: p.q, description: p.quick, path, section: 'תזונה', datePublished: FOOD_PAGES_UPDATED, dateModified: FOOD_PAGES_UPDATED }),
            citation: { '@type': 'CreativeWork', name: food.source.label, url: food.source.url },
          },
          faqSchema(allFaq(p)),
        ]}
      />

      <Link href="/guides/what-dogs-can-eat" className="link fp-back">כל המאכלים בטבלה אחת</Link>
      <h1 className="page-title fp-title">{p.q}</h1>

      <div className={`fp-answer fp-${food.verdict}`}>
        <span className="fp-badge">{VERDICTS[food.verdict].label}</span>
        <p>{p.quick}</p>
        {p.accident.urgent && (
          <a href="#acc-h" className="fp-jump kv-press"><Icon name="alert" size={20} />כבר קרה? מה עושים עכשיו</a>
        )}
      </div>

      {p.amount && (
        <section aria-labelledby="amount-h">
          <h2 id="amount-h">כמה מותר לתת?</h2>
          <table className="fp-table">
            <thead>
              <tr><th scope="col">משקל הכלב</th><th scope="col">כמות{p.amount.often ? ` (${p.amount.often})` : ''}</th></tr>
            </thead>
            <tbody>
              {WEIGHT_BANDS[p.amount.band].map((b, i) => (
                <tr key={b}><th scope="row">{b}</th><td>{p.amount!.rows[i]}</td></tr>
              ))}
            </tbody>
          </table>
          {p.amount.note && <p className="fp-note">{p.amount.note}</p>}
          <p className="fp-note">הכמויות הן לכלב בוגר ובריא. כל הפינוקים יחד לא עוברים 10% מהקלוריות ביום.</p>
        </section>
      )}
      {!p.amount && p.amountText && (
        <section aria-labelledby="amount-h">
          <h2 id="amount-h">כמה מותר לתת?</h2>
          <p>{p.amountText}</p>
        </section>
      )}

      <section aria-labelledby="serve-h">
        <h2 id="serve-h">{p.serveTitle ?? 'איך מגישים'}</h2>
        <ol>{p.serve.map((s) => <li key={s}>{s}</li>)}</ol>
      </section>

      <section aria-labelledby="avoid-h">
        <h2 id="avoid-h">ממה להיזהר</h2>
        <ul>{p.avoid.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>

      <section aria-labelledby="acc-h" className={`fp-acc${p.accident.urgent ? ' fp-urgent' : ''}`}>
        <h2 id="acc-h">{p.accident.urgent && <Icon name="alert" size={24} />}{p.accident.q}</h2>
        <p>{p.accident.a}</p>
        <Link href="/emergency" className="fp-emg kv-press">מה עושים במצב חירום</Link>
      </section>

      <section aria-labelledby="faq-h">
        <h2 id="faq-h">שאלות נוספות</h2>
        {p.faq.map((f) => (
          <div key={f.q} className="fp-faq"><h3>{f.q}</h3><p>{f.a}</p></div>
        ))}
      </section>

      <section className="fp-group">
        <p>{p.ask}</p>
        <GroupLink src="food" className="fp-groupbtn kv-press">לקבוצת הפייסבוק</GroupLink>
      </section>

      <section aria-labelledby="rel-h">
        <h2 id="rel-h">ומה עם מאכלים אחרים?</h2>
        <ul className="fp-rel">
          {related.map((r) => (
            <li key={r.slug}>
              <Link href={`/food/${r.slug}`} className="kv-press"><strong>{r.food.name}</strong><span>{VERDICTS[r.food.verdict].label}</span></Link>
            </li>
          ))}
        </ul>
        <p className="fp-more">
          עוד מאכלים:{' '}
          {more.map((r) => <Link key={r.slug} href={`/food/${r.slug}`}>{r.food.name}</Link>)}
        </p>
        <Link href="/quiz/food" className="fp-quiz kv-press">חידון: מה מותר לכלב לאכול?</Link>
      </section>

      <GuideShare title={p.q} quickAnswer={p.quick} path={path} />

      <p className="fp-src">
        המקור: <a className="link" href={food.source.url} target="_blank" rel="noopener noreferrer">{food.source.label}</a>.
        המשקלים הומרו מפאונד לקילו ועוגלו. נבדק ב-26 בדצמבר 2026. המידע כללי ולא מחליף ווטרינר שמכיר את הכלב.
      </p>
    </main>
  )
}

const CSS = `
.fp { font-size: 17.5px; line-height: 1.8; color: #3a3128; }
.fp-back { display: inline-block; padding: 10px 0; font-weight: 700; }
.fp-title { font-size: clamp(28px, 4.4vw, 42px); margin: 4px 0 16px; }
.fp h2 { font-size: 24px; font-weight: 900; color: #2a2018; margin: 34px 0 10px; line-height: 1.35; }
.fp h3 { font-size: 18.5px; font-weight: 800; color: #2a2018; margin: 0 0 4px; }
.fp p { margin: 0 0 10px; }
.fp ol, .fp ul { margin: 0; padding-inline-start: 26px; display: grid; gap: 8px; }
.fp ol { list-style: decimal; }
.fp ul { list-style: disc; }
.fp li::marker { color: #7a5200; font-weight: 800; }
.fp-answer { background: #fdf6e9; border: 1px solid rgba(201,154,91,.3); border-inline-start: 6px solid #7a5200; border-radius: 16px; padding: 18px 22px; }
.fp-answer p { margin: 10px 0 0; font-size: 18.5px; font-weight: 600; color: #2a2018; }
.fp-jump { display: inline-flex; align-items: center; gap: 8px; min-height: 48px; margin-top: 14px; padding: 8px 18px; border-radius: 12px; background: #a81f1f; color: #fff; font-weight: 800; text-decoration: none; }
#acc-h { scroll-margin-top: 90px; }
.fp-badge { display: inline-block; font-weight: 800; font-size: 16.5px; border-radius: 999px; padding: 4px 16px; color: #fff; background: #7a5200; }
.fp-ok { border-inline-start-color: #1f6b3a; } .fp-ok .fp-badge { background: #1f6b3a; }
.fp-no { border-inline-start-color: #9c2f1c; } .fp-no .fp-badge { background: #9c2f1c; }
.fp-danger { border-inline-start-color: #a81f1f; } .fp-danger .fp-badge { background: #a81f1f; }
.fp-table { width: 100%; border-collapse: separate; border-spacing: 0; background: #fff; border: 1px solid rgba(201,154,91,.35); border-radius: 14px; overflow: hidden; margin: 0 0 10px; }
.fp-table th, .fp-table td { padding: 12px 16px; text-align: start; border-bottom: 1px solid rgba(201,154,91,.22); }
.fp-table thead th { background: #fdf6e9; font-weight: 800; color: #2a2018; }
.fp-table tbody th { font-weight: 800; color: #2a2018; width: 42%; }
.fp-table tbody tr:last-child th, .fp-table tbody tr:last-child td { border-bottom: none; }
.fp-note { font-size: 16px; color: #5a4b3a; }
.fp-acc { margin-top: 34px; background: #fff; border: 1px solid rgba(201,154,91,.4); border-radius: 16px; padding: 18px 22px; }
.fp-acc h2 { margin: 0 0 8px; font-size: 22px; display: flex; align-items: flex-start; gap: 8px; }
.fp-acc h2 svg { flex: none; margin-top: 3px; }
.fp-urgent { background: #fdf0ec; border-color: #a81f1f; }
.fp-urgent h2 { color: #8a1a1a; }
.fp-emg, .fp-groupbtn { display: inline-flex; align-items: center; min-height: 48px; padding: 10px 24px; border-radius: 999px; font-weight: 800; font-size: 16.5px; text-decoration: none; }
.fp-emg { border: 2px solid #8a1a1a; color: #8a1a1a; background: #fff; margin-top: 4px; }
a.fp-quiz { display: inline-flex; align-items: center; min-height: 48px; padding: 10px 24px; border-radius: 999px; background: #241a12; color: #fff; font-weight: 800; font-size: 16.5px; text-decoration: none; margin-bottom: 24px; }
.fp-faq { padding: 12px 0; border-bottom: 1px solid rgba(201,154,91,.25); }
.fp-group { margin-top: 30px; background: #eef4ff; border: 1px solid rgba(24,119,242,.28); border-radius: 18px; padding: 20px 22px; color: #1b2a44; }
.fp-groupbtn { background: #1565d8; color: #fff; }
.fp ul.fp-rel { list-style: none; padding: 0; margin: 0 0 24px; grid-template-columns: repeat(auto-fit, minmax(min(140px, 100%), 1fr)); gap: 10px; }
.fp-rel a { display: flex; flex-direction: column; min-height: 48px; padding: 12px 16px; background: #fff; border: 1.5px solid rgba(138,100,49,.45); border-radius: 14px; color: #2a2018; text-decoration: none; }
.fp-rel span { font-size: 15.5px; color: #5a4b3a; }
.fp .fp-more { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 18px; margin: 0 0 20px; }
.fp-more a { display: inline-flex; align-items: center; min-height: 48px; font-weight: 700; color: #7a5200; text-decoration: underline; }
.fp a:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; }
@media (hover: hover) { .fp-rel a:hover { border-color: #5c3d17; } }
.fp-src { margin-top: 24px; font-size: 15.5px; color: #5a4b3a; }
`
