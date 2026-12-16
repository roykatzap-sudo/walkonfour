import Link from 'next/link'
import { buildMetadata, SITE_URL, ogImageUrl } from '@/lib/seo'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { JsonLd, breadcrumbSchema, faqSchema } from '@/components/seo/JsonLd'
import { GroupLink } from '@/components/shared/GroupLink'
import { JoinCommunityCard } from '@/components/fx/JoinCommunityCard'
import { LawStyles, LawFaq, LawUnchecked, hebrewDate } from '@/components/laws/LawParts'
import { dogParkTable, dogParksPublished, dogParksUpdated } from '@/lib/dogParkTable'
import { bakedParks, OSM_PARKS_DATE } from '@/lib/dogParksBaked'
import { manualParks } from '@/lib/dogParksManual'
import { PARK_SOURCES } from '@/lib/parkSources'
import { PageArt } from '@/components/shared/PageArt'

const CSV_PATH = '/data/dog-parks-israel.csv'
const t = dogParkTable()
const top = t.withPage.slice(0, 3)
const municipal = Array.from(new Set(manualParks.map((m) => m.src)), (src) => ({ url: PARK_SOURCES[src].url, city: manualParks.find((m) => m.src === src)!.city }))
  .filter((s, i, all) => all.findIndex((o) => o.city === s.city) === i)

const TITLE = 'גינות כלבים בישראל לפי עיר: טבלה, מפה וניווט'
const DESCRIPTION = `${t.total} גינות כלבים ב-${t.places} יישובים: כמה גינות מיפינו בכל עיר, קישור לרשימה עם ניווט לכל גינה, וקובץ פתוח להורדה.`

export function generateMetadata() {
  return buildMetadata({
    title: TITLE,
    description: DESCRIPTION,
    path: '/dog-parks',
    image: ogImageUrl({ title: 'גינות כלבים בישראל', subtitle: `${t.total} גינות לפי יישוב`, tag: 'גינות' }),
    type: 'article',
    article: { section: 'גינות כלבים', publishedTime: dogParksPublished, modifiedTime: dogParksUpdated },
  })
}

const FAQ = [
  {
    q: 'כמה גינות כלבים יש בישראל?',
    a: `ברשימה שלנו יש ${t.total} גינות ב-${t.places} יישובים. זה מספר הגינות שמיפינו, לא ספירה רשמית. לא מצאנו רשימה ארצית רשמית שאפשר להשוות אליה, וסביר שיש גינות שחסרות לנו.`,
  },
  {
    q: 'באיזו עיר יש הכי הרבה גינות כלבים?',
    a: `ברשימה שלנו ב${top[0].city}, עם ${top[0].count} גינות. אחריה ${top[1].city} עם ${top[1].count} ו${top[2].city} עם ${top[2].count}. המספרים תלויים גם בכמה טוב כל עיר מופתה, ולכן זו לא השוואה הוגנת בין עיריות.`,
  },
  {
    q: 'מותר לשחרר כלב מהרצועה בכל גינת כלבים?',
    a: 'לא אוטומטית. לפי סעיף 11 לחוק להסדרת הפיקוח על כלבים, מחוץ לחצר הכלב צריך להיות ברצועה, וראש הרשות המקומית רשאי לקבוע מקומות וזמנים שבהם החובה לא חלה. השילוט בכניסה לגינה ואתר העירייה הם המקום לבדוק.',
  },
  {
    q: 'איך מוצאים את הגינה הקרובה אליי?',
    a: 'בעמוד "הגינה הקרובה אליי" מאשרים מיקום ומקבלים את הגינות הקרובות עם מרחק וניווט. המיקום נשאר במכשיר ולא נשלח לאתר.',
  },
]

const UNCHECKED = [
  'לא ביקרנו בגינות. המיקומים הגיעו ממפות ומרשימות, ולכן גינה יכולה להיות סגורה, להיות בשיפוץ או לעבור מקום.',
  'לא בדקנו מול כל עירייה שהרשימה שלה מלאה.',
  'ייתכנו כמה גינות שעדיין מופיעות פעמיים. איחדנו רק רשומות שבדקנו ומצאנו שהן אותה גינה, ובמקרה של ספק השארנו את שתיהן.',
  'חלק מהגינות שמופיעות ברשימות של עיריות עוד לא נמצאות אצלנו, למשל כשלא הצלחנו לקבוע איפה בדיוק הן.',
  'גדר ונגישות מסומנות רק כשמישהו הזין אותן במפה או כשהעירייה כתבה זאת על הגינה עצמה. גינה בלי סימון יכולה להיות מגודרת.',
  'בתל אביב-יפו, חיפה, מודיעין ובאר שבע חישבנו צל עצים ועמודי תאורה לפי שכבות של העירייה ושטח הגינה במפה. לא בדקנו בשטח שהתאורה דולקת.',
]

const h2 = { fontSize: 23, fontWeight: 900, color: 'var(--ink)', margin: '0 0 12px', borderBottom: '2px solid rgba(201,154,91,.25)', paddingBottom: 8, lineHeight: 1.35 } as const
const p = { fontSize: 16.5, color: '#3a2e22', lineHeight: 1.85, margin: '0 0 12px', maxWidth: '66ch' } as const

export default function DogParksPage() {
  const max = t.withPage[0].count
  const schemas: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: 'גינות כלבים בישראל (OpenStreetMap)',
      description: `${bakedParks.length} סימונים של גינות כלבים בישראל כפי שמופו ב-OpenStreetMap: יישוב, רחוב קרוב, שכונה, קואורדינטות וסימוני גדר, תאורה ונגישות. הרשימה אינה מלאה ואינה רשמית.`,
      url: `${SITE_URL}/dog-parks`,
      inLanguage: 'he-IL',
      license: 'https://opendatacommons.org/licenses/odbl/1-0/',
      isAccessibleForFree: true,
      datePublished: dogParksPublished,
      dateModified: dogParksUpdated,
      temporalCoverage: OSM_PARKS_DATE,
      spatialCoverage: { '@type': 'Place', name: 'ישראל' },
      creator: { '@type': 'Organization', name: 'קהילה על ארבע', url: SITE_URL },
      isBasedOn: 'https://www.openstreetmap.org/copyright',
      distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${SITE_URL}${CSV_PATH}` }],
    },
    breadcrumbSchema([
      { name: 'בית', path: '/' },
      { name: 'גינות כלבים לפי עיר', path: '/dog-parks' },
    ]),
    faqSchema(FAQ),
  ]

  return (
    <main className="page" style={{ maxWidth: 860 }}>
      <JsonLd data={schemas} />
      <LawStyles />
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .dp-table { width: 100%; border-collapse: collapse; font-size: 17px; background: #fff; border: 1px solid rgba(201,154,91,.3); border-radius: 14px; overflow: hidden; }
            .dp-table th, .dp-table td { padding: 0 16px; height: 52px; text-align: start; border-bottom: 1px solid rgba(201,154,91,.18); }
            .dp-table thead th { background: #fdf6e9; font-weight: 800; color: #2a2018; font-size: 16px; }
            .dp-table tbody tr:last-child th, .dp-table tbody tr:last-child td { border-bottom: none; }
            .dp-table tbody th { font-weight: 700; width: 46%; padding: 0; }
            .dp-table tbody th a { display: flex; align-items: center; min-height: 52px; padding: 0 16px; color: #7a5a2e; text-decoration: underline; text-underline-offset: 4px; text-decoration-color: rgba(201,154,91,.6); }
            .dp-table tbody th a:focus-visible { outline: 3px solid #c99a5b; outline-offset: -3px; border-radius: 8px; }
            .dp-num { display: flex; align-items: center; gap: 12px; }
            .dp-num b { min-width: 2.2em; font-weight: 800; color: #2a2018; font-variant-numeric: tabular-nums; }
            .dp-bar { flex: 1; height: 10px; border-radius: 999px; background: rgba(201,154,91,.14); overflow: hidden; }
            .dp-bar i { display: block; height: 100%; border-radius: 999px; background: #c99a5b; }
            .dp-others { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
            .dp-others li { background: #fff; border: 1px solid rgba(201,154,91,.3); border-radius: 999px; padding: 6px 14px; font-size: 15.5px; color: #3a2e22; }
            .dp-btns { display: flex; flex-wrap: wrap; gap: 10px; margin: 18px 0 0; }
            @media (hover: hover) and (pointer: fine) { .dp-table tbody tr:hover { background: #fdfaf4; } }
          `,
        }}
      />

      <div
        style={{
          position: 'relative', overflow: 'hidden', borderRadius: 28, padding: '34px 28px', marginBottom: 18,
          background: 'radial-gradient(560px 280px at 50% 0%, rgba(232,200,135,.22), transparent 70%), linear-gradient(160deg, #fdf6e9, #fbf7ef)',
          border: '1px solid rgba(201,154,91,.14)', boxShadow: 'var(--shadow-sm)',
        }}
      >
        <FloatingShapes />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <PageArt name="07-fetch" />
          <h1 className="page-title" style={{ fontSize: 42 }}>גינות כלבים בישראל לפי עיר</h1>
          <p className="page-sub" style={{ maxWidth: 600, fontSize: 17.5, color: '#5b4d3c', lineHeight: 1.7 }}>
            לוחצים על העיר ומקבלים את כל הגינות שמיפינו בה, עם כפתור ניווט לכל אחת.
          </p>
          <div className="dp-btns">
            <Link href="/near-me" className="btn btn-primary kv-press">הגינה הקרובה אליי</Link>
            <Link href="/map" className="btn btn-ghost kv-press">כל הגינות על המפה</Link>
          </div>
        </div>
      </div>

      <section style={{ margin: '0 0 32px', padding: '20px 22px', background: '#fdf6e9', border: '1px solid rgba(201,154,91,.3)', borderInlineStart: '5px solid var(--brand)', borderRadius: 16 }}>
        <h2 style={{ fontWeight: 800, color: 'var(--brand-dark, #a97c46)', fontSize: 15, margin: '0 0 6px' }}>בקצרה</h2>
        <p style={{ margin: 0, fontSize: 17.5, color: '#2a2018', lineHeight: 1.75, fontWeight: 600 }}>
          מיפינו {t.total} גינות כלבים ב-{t.places} יישובים. הכי הרבה ברשימה: {top[0].city} ({top[0].count}), {top[1].city} ({top[1].count}) ו{top[2].city} ({top[2].count}). זו לא ספירה רשמית: עיר עם מעט גינות ברשימה יכולה להיות עיר שפשוט מופתה פחות.
        </p>
        <p style={{ margin: '12px 0 0', fontSize: 14, color: '#6b5d4a', lineHeight: 1.6 }}>
          עודכן ב-<time dateTime={dogParksUpdated}>{hebrewDate(dogParksUpdated)}</time>.
        </p>
      </section>

      <section id="table" style={{ marginBottom: 32, scrollMarginTop: 80 }}>
        <h2 style={h2}>כמה גינות מיפינו בכל עיר</h2>
        <table className="dp-table">
          <caption className="kv-sr-only">מספר גינות הכלבים הממופות בכל עיר, מהגבוה לנמוך</caption>
          <thead>
            <tr><th scope="col">עיר</th><th scope="col">גינות ברשימה</th></tr>
          </thead>
          <tbody>
            {t.withPage.map((r) => (
              <tr key={r.slug}>
                <th scope="row"><Link href={`/city/${r.slug}`}>{r.city}</Link></th>
                <td>
                  <span className="dp-num">
                    <b>{r.count}</b>
                    <span className="dp-bar" aria-hidden="true"><i style={{ width: `${Math.max(2, Math.round((r.count / max) * 100))}%` }} /></span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ fontSize: 14.5, lineHeight: 1.7, margin: '10px 0 0', color: '#6b5d4a' }}>
          הספירה היא של גינות שרשומות בעיר עצמה, וזה גם המספר הראשון בדף העיר. גינות סמוכות מחוץ לעיר מופיעות שם בנפרד.
        </p>
      </section>

      <GroupLink
        src="dog-parks"
        className="kv-press no-print"
        style={{ display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none', margin: '0 0 32px', background: '#eef4ff', border: '1px solid rgba(24,119,242,.28)', borderRadius: 16, padding: '16px 20px' }}
      >
        <span aria-hidden="true" style={{ flexShrink: 0, width: 40, height: 40, borderRadius: '50%', background: '#1877f2', display: 'grid', placeItems: 'center' }}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.79 8.43-4.94 8.43-9.94z" /></svg>
        </span>
        <span style={{ fontSize: 16, lineHeight: 1.6, color: '#1b2a44', fontWeight: 600 }}>
          איזו גינה חסרה לנו, ואיזו הכי שווה אצלכם בעיר? ספרו בקבוצה ונוסיף לרשימה.{' '}
          <span style={{ color: '#0f5fcc', fontWeight: 800 }}>לקבוצת הפייסבוק ←</span>
        </span>
      </GroupLink>

      <section style={{ marginBottom: 32 }}>
        <h2 style={h2}>עוד יישובים עם גינות ממופות</h2>
        <p style={p}>ביישובים האלה מיפינו מעט גינות, ולכן אין להם עדיין דף. הגינות עצמן מופיעות על <Link href="/map" className="link">המפה</Link>.</p>
        <ul className="dp-others">
          {t.others.map((o) => <li key={o.city}>{o.city}: <strong>{o.count}</strong></li>)}
        </ul>
        {t.unassigned > 0 && (
          <p style={{ fontSize: 14.5, lineHeight: 1.7, margin: '12px 0 0', color: '#6b5d4a' }}>
            {t.unassigned === 1 ? 'עוד גינה אחת ברשימה נמצאת בנקודה שלא שויכה ליישוב.' : `עוד ${t.unassigned} גינות ברשימה נמצאות בנקודות שלא שויכו ליישוב.`}
          </p>
        )}
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2 style={h2}>מותר לשחרר שם את הכלב?</h2>
        <p style={p}>
          לפי סעיף 11 לחוק להסדרת הפיקוח על כלבים, מחוץ לחצר הכלב צריך להיות ברצועה. ראש הרשות המקומית רשאי לקבוע מקומות וזמנים שבהם החובה לא חלה. לכן גם בגינת כלבים כדאי להסתכל על השלט בכניסה.
        </p>
        <p style={p}>
          הקנס על כלב בלי רצועה במקום שבו היא חובה הוא 500 ש"ח. <Link href="/laws/leash-fine" className="link">כל הפרטים ואיך מערערים</Link>.
        </p>
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2 style={h2}>איך ספרנו</h2>
        <p style={p}>גינה נכנסת לרשימה רק אם היא מופיעה באחד משני מקורות: מפה פתוחה, או רשימה שעירייה פרסמה. כשזיהינו שאותה גינה מופיעה בשניהם, ספרנו אותה פעם אחת. כל איחוד נבדק בנפרד. אם נשארה כפילות שלא ראינו, נשמח שתכתבו לנו.</p>
        <ul style={{ margin: '0 0 12px', paddingInlineStart: 24, maxWidth: '66ch' }}>
          <li style={{ fontSize: 16.5, lineHeight: 1.8, marginBottom: 8, color: '#3a2e22' }}>
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" className="link">OpenStreetMap</a>, מפה פתוחה שמתנדבים מעדכנים. הנתונים נשאבו ב-{hebrewDate(OSM_PARKS_DATE)}.
          </li>
          <li style={{ fontSize: 16.5, lineHeight: 1.8, marginBottom: 8, color: '#3a2e22' }}>רשימות וקבצים של עיריות. משם לקחנו שם, כתובת ומה שנכתב על הגינה עצמה:{' '}
            {municipal.map((s, i) => <span key={s.url}>{i > 0 && ', '}<a href={s.url} target="_blank" rel="noopener" className="link">{s.city}</a></span>)}. הדפים נקראו ב-16 בדצמבר 2026.</li>
        </ul>
        <p style={p}>ב-16 בדצמבר 2026 הורדנו מהרשימה גינות שלא מצאנו להן אף אחד משני המקורות, ואיחדנו כפילויות. באותו יום בדקנו שוב, ומצאנו עוד 13 גינות שהופיעו פעמיים. לכן המספר קטן ממה שהופיע כאן קודם.</p>
      </section>

      <section style={{ marginBottom: 32, padding: '20px 22px', background: '#fff', border: '1px solid rgba(201,154,91,.3)', borderRadius: 16 }}>
        <h2 style={{ fontSize: 20, fontWeight: 900, color: 'var(--ink)', margin: '0 0 8px' }}>הורדת הנתונים</h2>
        <p style={{ ...p, marginBottom: 14 }}>
          קובץ טבלה עם {bakedParks.length} סימונים של גינות מ-OpenStreetMap, כולל כמה סימונים כפולים שאיחדנו באתר: יישוב, רחוב קרוב, שכונה וקואורדינטות. אפשר להשתמש בו בכתבה, במחקר או באפליקציה, לפי <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener" className="link">רישיון ODbL</a>, עם קרדיט לתורמי OpenStreetMap. השמות והכתובות מהרשימות של העיריות לא נכללים בקובץ. ליד כל סימון כתוב מה עשינו איתו באתר: מוצג, אוחד או הוסר.
        </p>
        <a href={CSV_PATH} download className="btn btn-ghost kv-press">הורדת הקובץ לאקסל</a>
      </section>

      <LawFaq items={FAQ} />
      <LawUnchecked items={UNCHECKED} />
      <div style={{ marginTop: 36 }}><JoinCommunityCard tone="guides" src="dog-parks" /></div>
    </main>
  )
}
