import { QuietLink as Link } from '@/components/shared/QuietLink'
import type { HubPlace } from '@/lib/cityHubs'
import { OSM_DATA_DATE } from '@/lib/cityPlaces'

/* מרפאות וטרינריות, שירות וטרינרי עירוני וחנויות לחיות מחמד בעמוד עיר.
   שני מקורות: רשומות שנבדקו מול האתר הרשמי (יש להן checkedAt), ונתוני
   OpenStreetMap שלא נבדקו אחד אחד. ההבדל כתוב בכל כרטיס. */

const telHref = (phone: string) => `tel:${phone.replace(/[^\d+*]/g, '')}`
const dateHe = (iso: string) => iso.split('-').map(Number).reverse().join('.')

/** מספר טלפון בתוך משפט: משמאל לימין, בלי להישבר בין שורות. */
const withNumbers = (t: string) =>
  t.split(/(\d[\d-]{7,}\d)/).map((s, i) => (i % 2 ? <bdi key={i} dir="ltr" style={{ whiteSpace: 'nowrap' }}>{s}</bdi> : s))

const btn = { flex: '1 1 120px' } as const

function PlaceCard({ p, siteLabel }: { p: HubPlace; siteLabel: string }) {
  return (
    <li className="cpl-card">
      <h3 className="cpl-name">{p.name}</h3>
      <p className="cpl-where">{p.where || 'המיקום המדויק בכפתור הניווט'}</p>
      {p.outside && <p className="cpl-where"><strong>לא בעיר עצמה, אלא ב{p.outside}</strong></p>}
      {p.phoneNote && <p className="cpl-where">טלפון: {p.phoneNote}</p>}
      {p.hours && <p className="cpl-where">שעות לפי המפה: {p.hours}</p>}
      {p.emergency && <p className="cpl-where"><strong>חירום:</strong> {withNumbers(p.emergency)}</p>}
      {p.note && <p className="cpl-where">{p.note}</p>}
      {p.checkedAt && (
        <p className="cpl-where">
          נבדק מול האתר הרשמי ב-<bdi>{dateHe(p.checkedAt)}</bdi>
        </p>
      )}
      <div className="cpl-btns" style={{ flexWrap: 'wrap' }}>
        {p.phone && (
          <a href={telHref(p.phone)} className="cpl-btn cpl-waze" style={btn} aria-label={`חיוג אל ${p.name}: ${p.phone}`}>
            <bdi dir="ltr">{p.phone}</bdi>
          </a>
        )}
        {p.nav && (
          <a href={p.nav} target="_blank" rel="noopener noreferrer" className="cpl-btn" style={btn} aria-label={`ניווט ב-Waze אל ${p.name} (נפתח בחלון חדש)`}>
            ניווט ב-Waze
          </a>
        )}
        {p.checkedAt && p.sourceUrl && (
          <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="cpl-btn" style={btn} aria-label={`${siteLabel}: ${p.name} (נפתח בחלון חדש)`}>
            {siteLabel}
          </a>
        )}
      </div>
    </li>
  )
}

export function CityPlacesList({ places, first = 6, moreLabel, siteLabel = 'לאתר המרפאה' }: { places: HubPlace[]; first?: number; moreLabel: string; siteLabel?: string }) {
  const head = places.slice(0, first)
  const rest = places.slice(first)

  return (
    <div>
      <ul className="cpl-grid">
        {head.map((p) => <PlaceCard key={p.id} p={p} siteLabel={siteLabel} />)}
      </ul>
      {rest.length > 0 && (
        <details className="cpl-more">
          <summary>
            <span className="cpl-closed">{moreLabel} ({rest.length})</span>
            <span className="cpl-open">הסתרה</span>
          </summary>
          <ul className="cpl-grid">
            {rest.map((p) => <PlaceCard key={p.id} p={p} siteLabel={siteLabel} />)}
          </ul>
        </details>
      )}
    </div>
  )
}

const H2 = { fontSize: 26, fontWeight: 900, color: 'var(--ink)', margin: '0 0 6px' } as const
const H2_SUB = { fontSize: 21, fontWeight: 900, color: 'var(--ink)', margin: '28px 0 6px' } as const
const P = { color: '#5b4d3c', fontSize: 16, lineHeight: 1.7, margin: '0 0 16px' } as const
const LINE = { display: 'inline-flex', alignItems: 'center', minHeight: 44 } as const

type NearCity = { slug: string; name: string }

/** חלק הווטרינרים בעמוד עיר. מוצג תמיד: כשאין מרפאה ידועה כתוב את זה, ואיך מחפשים. */
export function CityVets({ name, vets, municipal, nearCities }: { name: string; vets: HubPlace[]; municipal: HubPlace[]; nearCities: NearCity[] }) {
  const checked = vets.filter((v) => v.checkedAt).length
  const outside = vets.filter((v) => v.outside).length
  const osm = vets.length - checked
  const osmDate = dateHe(OSM_DATA_DATE)

  return (
    <section id="vets" style={{ marginTop: 48, scrollMarginTop: 96 }}>
      <h2 style={H2}>
        {vets.length === 0
          ? `וטרינר ב${name}: איך מוצאים`
          : outside === vets.length
            ? `מרפאות וטרינריות ליד ${name}`
            : `מרפאות וטרינריות ב${name}${outside > 0 ? ' ובסביבה' : ''}`}
      </h2>

      {vets.length > 0 ? (
        <>
          <p style={P}>
            <strong>מתקשרים לפני שנוסעים.</strong>{' '}
            {osm === 0
              ? `הפרטים נלקחו מהאתר של כל מרפאה. ${outside > 0 && outside < vets.length ? 'קודם מרפאות בעיר ואחריהן מרפאות באזור, לפי א״ב. ' : 'הסדר הוא לפי א״ב. '}`
              : checked === 0
                ? `הפרטים ממפת OpenStreetMap, מ-${osmDate}, ולא נבדקו מול כל מרפאה. הסדר הוא מהקרובה למרכז העיר. `
                : `מרפאות עם תאריך בדיקה מופיעות ראשונות, לפי א״ב. השאר ממפת OpenStreetMap, מ-${osmDate}, לפי קרבה למרכז העיר. `}
            הרשימה לא מלאה, ואין כאן דירוג או המלצה. שעות וזמינות משתנות, גם כשכתוב על שירות חירום.
          </p>
          <CityPlacesList places={vets} moreLabel="עוד מרפאות" />
        </>
      ) : (
        <div style={{ background: '#fff', border: '1px solid rgba(201,154,91,.35)', borderRadius: 16, padding: '18px 20px' }}>
          <p style={{ ...P, margin: '0 0 10px' }}>
            עדיין אין לנו מרפאה ב{name} שאפשר להציג כאן. זה לא אומר שאין מרפאה בעיר, אלא שעוד לא אימתנו פרטים של מרפאה כאן.
          </p>
          <ul style={{ ...P, margin: 0, paddingInlineStart: 20 }}>
            <li>באתר הרשות המקומית מחפשים ״שירות וטרינרי״. שם מטפלים ברישוי ובחיסון כלבת, ואפשר לשאול על מרפאות באזור.</li>
            <li>שואלים מרפאה בטלפון, לפני שצריך: איפה אתם, מתי אתם פתוחים, ולאן פונים בלילה ובשבת.</li>
            <li>שומרים את המספר בטלפון של כל בני הבית.</li>
          </ul>
          {nearCities.length > 0 && (
            <p style={{ ...P, margin: '10px 0 0' }}>
              מרפאות שיש לנו בערים קרובות:{' '}
              {nearCities.map((c, i) => (
                <span key={c.slug}>
                  {i > 0 && ' · '}
                  <Link href={`/city/${c.slug}#vets`} className="link" style={LINE}>{c.name}</Link>
                </span>
              ))}
            </p>
          )}
        </div>
      )}

      {municipal.length > 0 && (
        <>
          <h3 style={H2_SUB}>השירות הווטרינרי של הרשות המקומית</h3>
          <p style={P}>
            לכאן פונים בענייני רישיון, שבב וחיסון כלבת. זו לא מרפאה פרטית, ולטיפול בכלב חולה או פצוע פונים למרפאה. מתקשרים לפני שנוסעים, כי ימי קבלת הקהל משתנים.
            {municipal.every((m) => !m.checkedAt) && ` המיקום ממפת OpenStreetMap, מ-${osmDate}.`}
          </p>
          <CityPlacesList places={municipal} moreLabel="עוד שירותים" siteLabel="לאתר העירייה" />
        </>
      )}

      <p style={{ ...P, margin: '14px 0 0' }}>
        <Link href="/emergency" className="link" style={LINE}>מצב חירום? מה עושים עכשיו</Link>
        {' · '}
        <Link href="/guides/vet-visit-cost" className="link" style={LINE}>כמה עולה ביקור אצל וטרינר</Link>
        {' · '}
        <Link href="/how-we-check#report" className="link" style={LINE}>פרט שגוי, או מרפאה שלכם? בקשת תיקון</Link>
      </p>
    </section>
  )
}
