import Link from 'next/link'
import deadRabiesLinks from '@/lib/deadRabiesLinks.json'
import { buildMetadata, ogImageUrl, SITE_URL } from '@/lib/seo'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { JsonLd, breadcrumbSchema, faqSchema } from '@/components/seo/JsonLd'
import { GroupLink } from '@/components/shared/GroupLink'
import { JoinCommunityCard } from '@/components/fx/JoinCommunityCard'
import { LawStyles, LawFaq, LawUnchecked, hebrewDate } from '@/components/laws/LawParts'
import { RabiesExplorer, type RabiesPoint } from '@/components/rabies/RabiesExplorer'
import { getRabiesEvents, isInCity, isLiveRabiesData, rabiesStats, yearAgo, RABIES_DATASET_URL, RABIES_PUBLISHED, type RabiesEvent } from '@/lib/rabies'
import { allCityHubs } from '@/lib/cityHubs'

/** דוחות שהחזירו 404 באתר הממשלתי בבדיקה מ-16.12.2026. */
const DEAD_LINKS = new Set<string>(deadRabiesLinks)

// המאגר הרשמי נבדק מחדש פעמיים ביום
export const revalidate = 43200

const MOH_URL = 'https://www.gov.il/he/service/treatment_after_animal_bite'

export async function generateMetadata() {
  const s = rabiesStats(await getRabiesEvents())
  const title = `מפת הכלבת בישראל ${s.year}: בדיקה לפי יישוב`
  return buildMetadata({
    title,
    description: `${s.thisYear.length} אירועי כלבת בבעלי חיים נרשמו ב-${s.year} עד ${shortDate(s.lastDate)}. מפה, בדיקה של כל יישוב עד 20 ק"מ, וטבלת כל האירועים לפי מאגר משרד החקלאות.`,
    path: '/rabies-map',
    type: 'article',
    article: { section: 'בריאות', publishedTime: RABIES_PUBLISHED, modifiedTime: s.lastDate > RABIES_PUBLISHED ? s.lastDate : RABIES_PUBLISHED },
    image: ogImageUrl({ title: `מפת הכלבת בישראל ${s.year}`, subtitle: 'מה נרשם ליד היישוב שלכם', tag: 'בריאות' }),
  })
}

const shortDate = (iso: string) => iso.split('-').reverse().map((x) => String(Number(x))).join('.')
/** "כלבים" במקום "כלב" כשסופרים. שמות שלא ברשימה מוצגים כמו במאגר. */
const PLURAL: Record<string, string> = { כלב: 'כלבים', תן: 'תנים', שועל: 'שועלים', זאב: 'זאבים', גירית: 'גיריות', חתול: 'חתולים', סוס: 'סוסים', נמיה: 'נמיות', חמור: 'חמורים' }
const plural = (a: string) => PLURAL[a] ?? a

const h2 = { fontSize: 23, fontWeight: 900, color: 'var(--ink)', margin: '0 0 12px', borderBottom: '2px solid rgba(201,154,91,.25)', paddingBottom: 8, lineHeight: 1.35 } as const
const p = { fontSize: 16.5, color: '#3a2e22', lineHeight: 1.85, margin: '0 0 12px', maxWidth: '66ch' } as const

function EventRows({ events }: { events: RabiesEvent[] }) {
  return (
    <>
      {events.map((e, i) => (
        <tr key={`${e.year}-${e.n}-${i}`}>
          <td className="rb-date">{e.date ? <time dateTime={e.date}>{shortDate(e.date)}</time> : 'לא צוין'}</td>
          <th scope="row">
            {e.link && !DEAD_LINKS.has(e.link) ? (
              <a href={e.link} target="_blank" rel="noopener noreferrer" className="link">{e.place || 'מקום לא צוין'}<span className="kv-sr-only"> (הדוח הרשמי, נפתח בחלון חדש)</span></a>
            ) : e.link ? (<>{e.place || 'מקום לא צוין'}<span style={{ display: 'block', fontSize: 13, fontWeight: 400 }}>הדוח לא נפתח באתר הממשלתי</span></>) : (e.place || 'מקום לא צוין')}
          </th>
          <td>{e.animal || 'לא צוין'}</td>
        </tr>
      ))}
    </>
  )
}

function EventTable({ events, caption }: { events: RabiesEvent[]; caption: string }) {
  return (
    <div className="rb-scroll"><table className="rb-table">
      <caption className="kv-sr-only">{caption}</caption>
      <thead><tr><th scope="col">תאריך</th><th scope="col">מקום והדוח הרשמי</th><th scope="col">בעל חיים</th></tr></thead>
      <tbody><EventRows events={events} /></tbody>
    </table></div>
  )
}

export default async function RabiesMapPage() {
  const events = await getRabiesEvents()
  const s = rabiesStats(events)
  const n = s.thisYear.length
  const dogs = s.animals.find((a) => a.k === 'כלב')?.n ?? 0
  const jackals = s.animals.find((a) => a.k === 'תן')?.n ?? 0
  const others = s.animals.filter((a) => a.k !== 'כלב' && a.k !== 'תן')
  const prevDogs = s.prevAnimals.find((a) => a.k === 'כלב')?.n ?? 0
  const maxYear = Math.max(...s.byYear.map((y) => y.n))
  const regionRows = Array.from(new Set([...s.regions, ...s.prevRegions].map((r) => r.k)))
    .map((k) => ({ k, now: s.regions.find((r) => r.k === k)?.n ?? 0, prev: s.prevRegions.find((r) => r.k === k)?.n ?? 0 }))
    .sort((a, b) => b.now - a.now)
  const noRegion = n - s.regions.reduce((t, r) => t + r.n, 0)

  // ערים עם מדריך אצלנו שהאירוע נרשם בהן עצמן ב-12 החודשים האחרונים
  const cityEvents = allCityHubs()
    .map((h) => ({ name: h.community.name, slug: h.community.slug, n: s.last12.filter((e) => isInCity(e, h.community.name)).length }))
    .filter((c) => c.n > 0)
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, 'he'))

  const FAQ = [
    {
      q: `כמה מקרי כלבת היו בישראל ב-${s.year}?`,
      a: `עד ${hebrewDate(s.lastDate)} נרשמו במאגר של משרד החקלאות ${n} אירועי כלבת בבעלי חיים ב-${s.year}. ב-${s.year - 1} כולה נרשמו ${s.prevYear.length}.${s.recordYear ? ` זה המספר השנתי הגבוה ביותר במאגר, שמתחיל ב-${s.firstYear}.` : ''}`,
    },
    {
      q: 'אילו בעלי חיים נמצאו נגועים?',
      a: `ב-${s.year}: ${s.animals.map((a) => `${plural(a.k)} (${a.n})`).join(', ')}. ב-${s.year - 1} היו ${prevDogs} מהאירועים בכלבים, והשנה ${dogs}.`,
    },
    ...(cityEvents.length > 0
      ? [{
          q: 'יש כלבת גם בערים?',
          a: `כן. ב-12 החודשים האחרונים נרשמו אירועים גם ב${cityEvents.slice(0, 8).map((c) => c.name).join(', ב')}. בכלי שבראש העמוד אפשר לבדוק כל יישוב עם הסביבה שלו.`,
        }]
      : []),
    {
      q: 'הכלב שלי מחוסן. אני עדיין צריך להיזהר?',
      a: 'חיסון בתוקף הוא ההגנה העיקרית של הכלב. אם הוא בא במגע עם בעל חיים חשוד, פונים לווטרינר הרשותי כדי לקבל הנחיות, גם כשהחיסון בתוקף. ואם אדם ננשך או נשרט, משרד הבריאות מבקש לפנות ללשכת הבריאות גם כשהכלב מוכר ומחוסן.',
    },
    {
      q: 'מצאתי כלב משוטט. לקחת אותו הביתה?',
      a: 'לא לפני שווטרינר הרשות בדק אותו. כך אמר בנובמבר 2026 ד"ר סרחיו דולב, מנהל השירותים הווטרינריים בפועל. התקשרו למוקד העירוני, ושמרו מרחק מהכלב עד שהם מגיעים.',
    },
    {
      q: 'איך נדבקים בכלבת?',
      a: 'מנשיכה, משריטה או ממגע עם הרוק של בעל חיים נגוע. לפי משרד הבריאות המחלה לא עוברת באוויר וגם לא במגע עם עור שלם.',
    },
  ]

  const UNCHECKED = [
    'המאגר כולל רק אירועים שאומתו ופורסמו. לא כל בעל חיים חולה מתגלה, ולכן אזור בלי נקודות על המפה הוא לא אזור בטוח.',
    'לא בדקנו כל אירוע מול הדוח שלו. התאריכים, המקומות ובעלי החיים מוצגים כמו שנרשמו במאגר.',
    'הנקודה על המפה היא המיקום שנרשם במאגר. היא לא מראה איפה עוד בעל החיים הסתובב.',
    'ייתכן עיכוב בין אירוע חדש לבין הופעתו במאגר. הודעות דחופות מתפרסמות קודם באתרי משרד הבריאות, משרד החקלאות והרשות המקומית.',
  ]

  const schemas: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: `אירועי כלבת בישראל ${s.firstYear}-${s.year}, לפי יישוב`,
      description: `${events.length} אירועי כלבת בבעלי חיים בישראל מאז ${s.firstYear}, עם תאריך, יישוב, סוג בעל החיים וקישור לדוח הרשמי. מקור: מאגר "אירועי מחלת הכלבת בישראל" של משרד החקלאות וביטחון המזון.`,
      url: `${SITE_URL}/rabies-map`,
      sameAs: RABIES_DATASET_URL,
      isBasedOn: RABIES_DATASET_URL,
      inLanguage: 'he-IL',
      isAccessibleForFree: true,
      datePublished: RABIES_PUBLISHED,
      dateModified: s.lastDate > RABIES_PUBLISHED ? s.lastDate : RABIES_PUBLISHED,
      temporalCoverage: `${s.firstYear}/${s.lastDate}`,
      spatialCoverage: { '@type': 'Place', name: 'ישראל' },
      creator: { '@type': 'GovernmentOrganization', name: 'משרד החקלאות וביטחון המזון' },
      publisher: { '@type': 'Organization', name: 'קהילה על ארבע', url: SITE_URL },
    },
    breadcrumbSchema([
      { name: 'בית', path: '/' },
      { name: `מפת הכלבת ${s.year}`, path: '/rabies-map' },
    ]),
    faqSchema(FAQ),
  ]

  const points: RabiesPoint[] = events.map((e) => [e.date, e.year, e.animal, e.place, e.lat, e.lng])

  return (
    <main className="page" style={{ maxWidth: 860 }}>
      <JsonLd data={schemas} />
      <LawStyles />
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .rb-card { margin: 0 0 32px; padding: 22px; background: #fff; border: 1px solid rgba(201,154,91,.35); border-radius: 18px; box-shadow: var(--shadow-sm); scroll-margin-top: 80px; }
            .rb-h { font-size: 23px; font-weight: 900; color: var(--ink); margin: 0 0 14px; line-height: 1.35; }
            .rb-label { display: block; font-size: 16px; font-weight: 800; color: #3a2e22; margin: 0 0 6px; }
            .rb-row { display: flex; gap: 10px; flex-wrap: wrap; }
            .rb-input { flex: 1 1 220px; min-height: 52px; padding: 0 16px; font: inherit; font-size: 18px; color: #2a2018; background: #fffdf9; border: 1.5px solid #a9854f; border-radius: 12px; }
            .rb-input:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; }
            .rb-btn { min-height: 52px; padding-inline: 28px; }
            .rb-locate { margin-top: 8px; min-height: 44px; padding: 0 4px; background: none; border: none; font: inherit; font-size: 16px; font-weight: 700; color: #7a5a2e; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
            .rb-locate:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; border-radius: 8px; }
            .rb-msg { margin: 12px 0 0; font-size: 16.5px; font-weight: 700; color: #7a2e1e; }
            .rb-result { margin-top: 16px; padding-top: 16px; border-top: 1px solid rgba(201,154,91,.3); }
            .rb-big { margin: 0 0 10px; font-size: 20px; font-weight: 800; line-height: 1.5; color: #2a2018; }
            .rb-list { list-style: none; margin: 0 0 8px; padding: 0; }
            .rb-list li { display: flex; align-items: center; gap: 10px; padding: 9px 0; font-size: 16.5px; line-height: 1.5; color: #3a2e22; border-bottom: 1px solid rgba(201,154,91,.2); }
            .rb-km { margin-inline-start: auto; white-space: nowrap; color: #5b4d3c; font-variant-numeric: tabular-nums; }
            .rb-dot, .rb-legend i { flex-shrink: 0; display: inline-block; width: 12px; height: 12px; border-radius: 50%; }
            .rb-note { margin: 8px 0 0; font-size: 15px; line-height: 1.7; color: #5b4d3c; }
            .rb-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
            .rb-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 12px; }
            .rb-chip { min-height: 44px; padding: 0 18px; border-radius: 999px; border: 1.5px solid rgba(169,124,70,.6); background: #fff; color: #5a4d3c; font: inherit; font-size: 16px; font-weight: 700; cursor: pointer; }
            .rb-chip[aria-pressed="true"] { background: #2a2018; border-color: #2a2018; color: #fff; }
            .rb-chip:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; }
            .rb-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 18px; margin: 0 0 10px; font-size: 16px; color: #3a2e22; }
            .rb-legend span { display: inline-flex; align-items: center; gap: 7px; }
            .rb-legend .rb-count { margin-inline-start: auto; color: #5b4d3c; }
            .rb-map { height: min(560px, 72vh); border-radius: 16px; overflow: hidden; border: 1px solid rgba(201,154,91,.4); background: #eee8dc; position: relative; z-index: 0; }
            .rb-table { width: 100%; border-collapse: collapse; background: #fff; font-size: 16.5px; border: 1px solid rgba(201,154,91,.3); }
            .rb-table th, .rb-table td { padding: 11px 12px; text-align: start; border-bottom: 1px solid rgba(201,154,91,.18); color: #3a2e22; line-height: 1.45; }
            .rb-table thead th { background: #fdf6e9; font-weight: 800; color: #2a2018; font-size: 15.5px; }
            .rb-table tbody th { font-weight: 700; }
            .rb-scroll { overflow-x: auto; }
            .rb-table .rb-date { white-space: nowrap; font-variant-numeric: tabular-nums; }
            .rb-more summary { cursor: pointer; min-height: 52px; display: flex; align-items: center; justify-content: center; font-size: 16.5px; font-weight: 800; color: #7a5a2e; background: #fdf6e9; border: 1px solid rgba(201,154,91,.3); border-top: none; border-radius: 0 0 14px 14px; }
            .rb-more summary:focus-visible { outline: 3px solid #5c3d17; outline-offset: -3px; }
            .rb-num { display: flex; align-items: center; gap: 12px; }
            .rb-num b { min-width: 2.2em; font-weight: 800; color: #2a2018; font-variant-numeric: tabular-nums; }
            .rb-bar { flex: 1; height: 10px; }
            .rb-bar i { display: block; height: 100%; border-radius: 0 4px 4px 0; background: #b8431f; }
            [dir="rtl"] .rb-bar i { border-radius: 4px 0 0 4px; }
            @media (hover: hover) and (pointer: fine) { .rb-table tbody tr:hover { background: #fdfaf4; } .rb-more summary:hover { background: #fbeed6; } }
          `,
        }}
      />

      <div
        style={{
          position: 'relative', overflow: 'hidden', borderRadius: 28, padding: '30px 26px', marginBottom: 18,
          background: 'radial-gradient(560px 280px at 50% 0%, rgba(232,200,135,.22), transparent 70%), linear-gradient(160deg, #fdf6e9, #fbf7ef)',
          border: '1px solid rgba(201,154,91,.14)', boxShadow: 'var(--shadow-sm)',
        }}
      >
        <FloatingShapes />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <h1 className="page-title" style={{ fontSize: 42 }}>מפת הכלבת בישראל {s.year}</h1>
          <p className="page-sub" style={{ maxWidth: 600, fontSize: 17.5, color: '#5b4d3c', lineHeight: 1.7, marginBottom: 0 }}>
            כותבים את שם היישוב ורואים אילו אירועי כלבת נרשמו עד 20 ק&quot;מ ממנו, לפי המאגר של משרד החקלאות.
          </p>
        </div>
      </div>

      <section aria-labelledby="bite-h" style={{ background: '#fff4f2', border: '1px solid rgba(198,40,40,.35)', borderInlineStart: '5px solid #c62828', borderRadius: 14, padding: '14px 18px', margin: '0 0 18px' }}>
        <h2 id="bite-h" style={{ margin: '0 0 4px', fontSize: 18.5, fontWeight: 900, color: '#8e1c1c' }}>ננשכתם או נשרטתם? לא מחכים</h2>
        <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.7, color: '#3a1a16' }}>
          שוטפים כ-15 דקות במים זורמים ובסבון, מחטאים, והולכים בהקדם ללשכת הבריאות, גם אם הכלב מוכר ומחוסן. כשהיא סגורה, לחדר מיון. <a href={MOH_URL} target="_blank" rel="noopener noreferrer" className="link">הנחיות משרד הבריאות</a>, מוקד <a href="tel:*5400" className="link" dir="ltr">*5400</a>.
        </p>
      </section>

      <RabiesExplorer points={points} since={yearAgo()} year={s.year} firstYear={s.firstYear} siteUrl={SITE_URL}>
      <section style={{ margin: '0 0 32px', padding: '20px 22px', background: '#fdf6e9', border: '1px solid rgba(201,154,91,.3)', borderInlineStart: '5px solid var(--brand)', borderRadius: 16 }}>
        <h2 style={{ fontWeight: 800, color: 'var(--brand-dark, #a97c46)', fontSize: 15, margin: '0 0 6px' }}>בקצרה</h2>
        <p style={{ margin: 0, fontSize: 17.5, color: '#2a2018', lineHeight: 1.75, fontWeight: 600 }}>
          עד {hebrewDate(s.lastDate)} נרשמו {n} אירועי כלבת בבעלי חיים ב-{s.year}, לעומת {s.prevSamePeriod} בתקופה המקבילה ב-{s.year - 1}.{s.recordYear ? ` זה המספר השנתי הגבוה ביותר במאגר, שמתחיל ב-${s.firstYear}.` : ''} {dogs} מהאירועים היו בכלבים ו-{jackals} בתנים.
        </p>
        <p style={{ margin: '12px 0 0', fontSize: 14.5, color: '#5b4d3c', lineHeight: 1.6 }}>
          מקור: <a href={RABIES_DATASET_URL} target="_blank" rel="noopener noreferrer" className="link">אירועי מחלת הכלבת בישראל, משרד החקלאות וביטחון המזון</a>. האירוע האחרון במאגר: <time dateTime={s.lastDate}>{hebrewDate(s.lastDate)}</time>.{' '}
          <span data-rabies-source={isLiveRabiesData(events) ? 'live' : 'saved'}>
            {isLiveRabiesData(events)
              ? 'העמוד בודק פעמיים ביום אם המאגר התעדכן.'
              : 'המאגר הרשמי לא היה זמין בבדיקה האחרונה, ולכן מוצג עותק ששמרנו ב-14 בדצמבר 2026.'}
          </span>
        </p>
      </section>
      </RabiesExplorer>

      <GroupLink
        src="rabies-map"
        className="kv-press no-print"
        style={{ display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none', margin: '0 0 32px', background: '#eef4ff', border: '1px solid rgba(24,119,242,.28)', borderRadius: 16, padding: '16px 20px' }}
      >
        <span aria-hidden="true" style={{ flexShrink: 0, width: 40, height: 40, borderRadius: '50%', background: '#1877f2', display: 'grid', placeItems: 'center' }}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.79 8.43-4.94 8.43-9.94z" /></svg>
        </span>
        <span style={{ fontSize: 16, lineHeight: 1.6, color: '#1b2a44', fontWeight: 600 }}>
          הרשות שלכם פרסמה הודעה על כלבת? שתפו אותה בקבוצה עם קישור, כדי שבעלי כלבים מהאזור יידעו.{' '}
          <span style={{ color: '#0f5fcc', fontWeight: 800 }}>לקבוצת הפייסבוק ←</span>
        </span>
      </GroupLink>

      <section id="events" style={{ marginBottom: 32, scrollMarginTop: 80 }}>
        <h2 style={h2}>כל אירועי הכלבת של {s.year}</h2>
        <EventTable events={s.thisYear.slice(0, 15)} caption={`אירועי הכלבת האחרונים ב-${s.year}`} />
        {n > 15 && (
          <details className="rb-more">
            <summary>עוד {n - 15} אירועים מתחילת השנה</summary>
            <EventTable events={s.thisYear.slice(15)} caption={`שאר אירועי הכלבת ב-${s.year}`} />
          </details>
        )}
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2 style={h2}>לפי אזור</h2>
        <p style={p}>אלה שמות האזורים כפי שהם מופיעים במאגר.{noRegion > 0 ? ` ב-${noRegion === 1 ? 'אירוע אחד' : `${noRegion} אירועים`} לא צוין אזור.` : ''}</p>
        <div className="rb-scroll"><table className="rb-table">
          <caption className="kv-sr-only">אירועי כלבת לפי אזור, {s.year} לעומת {s.year - 1}</caption>
          <thead><tr><th scope="col">אזור</th><th scope="col">{s.year} עד {shortDate(s.lastDate)}</th><th scope="col">{s.year - 1} כולה</th></tr></thead>
          <tbody>{regionRows.map((r) => <tr key={r.k}><th scope="row">{r.k}</th><td>{r.now}</td><td>{r.prev}</td></tr>)}</tbody>
        </table></div>
        {cityEvents.length > 0 && (
          <p style={{ ...p, marginTop: 14 }}>
            ערים שבהן נרשם אירוע ב-12 החודשים האחרונים:{' '}
            {cityEvents.map((c, i) => <span key={c.slug}>{i > 0 ? ', ' : ''}<Link href={`/city/${c.slug}`} className="link">{c.name}</Link> ({c.n})</span>)}.
          </p>
        )}
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2 style={h2}>כמה אירועים נרשמו בכל שנה</h2>
        <div className="rb-scroll"><table className="rb-table">
          <caption className="kv-sr-only">מספר אירועי הכלבת בכל שנה מאז {s.firstYear}</caption>
          <thead><tr><th scope="col">שנה</th><th scope="col">אירועים</th></tr></thead>
          <tbody>
            {s.byYear.map((y) => (
              <tr key={y.year}>
                <th scope="row" style={{ width: '24%' }}>{y.year}{y.year === s.year ? '*' : ''}</th>
                <td><span className="rb-num"><b>{y.n}</b><span className="rb-bar" aria-hidden="true"><i style={{ width: `${Math.max(1, Math.round((y.n / maxYear) * 100))}%` }} /></span></span></td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p style={{ fontSize: 15, lineHeight: 1.7, margin: '10px 0 0', color: '#5b4d3c' }}>* עד {hebrewDate(s.lastDate)}. המספרים כוללים את כל בעלי החיים{others.length > 0 ? `, לא רק כלבים` : ''}.</p>
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2 style={h2}>מה בעלי כלבים יכולים לעשות</h2>
        <ul style={{ margin: '0 0 12px', paddingInlineStart: 24, maxWidth: '66ch' }}>
          {[
            <>בדקו בפנקס מתי פג חיסון הכלבת. <Link href="/tools/vaccine-reminder" className="link">אפשר להכניס תזכורת ליומן</Link>.</>,
            <>מחוץ לגינה סגורה, הכלב ברצועה. כך הוא לא מגיע לתן או לכלב משוטט.</>,
            <>הכלב בא במגע עם חיית בר או עם כלב לא מוכר? מתקשרים לווטרינר הרשותי.</>,
            <>לא מכניסים הביתה כלב משוטט לפני שווטרינר הרשות בדק אותו.</>,
            <>חיית בר שמתקרבת לאנשים, מריירת או הולכת לא יציב: מתרחקים ומדווחים למוקד העירוני.</>,
          ].map((t, i) => <li key={i} style={{ fontSize: 16.5, lineHeight: 1.8, marginBottom: 8, color: '#3a2e22' }}>{t}</li>)}
        </ul>
        <p style={p}>
          מה החוק מחייב, ומה קורה לכלב שנשך: <Link href="/guides/rabies-israel-2026" className="link">המדריך המלא לכלבת</Link> ו<Link href="/laws/dog-bite" className="link">כלב שנשך, לפי החוק</Link>.
        </p>
      </section>

      <LawFaq items={FAQ} />
      <LawUnchecked items={UNCHECKED} />
      <p style={{ fontSize: 15, lineHeight: 1.75, color: '#5b4d3c', margin: '20px 0 0' }}>
        מקורות נוספים: <a href={MOH_URL} target="_blank" rel="noopener noreferrer" className="link">משרד הבריאות, מה עושים אחרי נשיכה</a>;{' '}
        <a href="https://www.maariv.co.il/news/health/article-1390851" target="_blank" rel="noopener noreferrer" className="link">דברי מנהל השירותים הווטרינריים, מעריב 22.11.2026</a>;{' '}
        <a href="https://www.israelhayom.co.il/health/article/21885351" target="_blank" rel="noopener noreferrer" className="link">הודעת משרד הבריאות, ישראל היום 18.11.2026</a>. שמות היישובים בכלי החיפוש: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="link">תורמי OpenStreetMap</a>. המידע כללי ולא מחליף ייעוץ רפואי או וטרינרי.
      </p>
      <div style={{ marginTop: 36 }}><JoinCommunityCard tone="guides" src="rabies-map" /></div>
    </main>
  )
}
