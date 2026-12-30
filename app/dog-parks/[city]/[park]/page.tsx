import { QuietLink as Link } from '@/components/shared/QuietLink'
import { notFound } from 'next/navigation'
import { absoluteUrl, buildMetadata, ogImageUrl } from '@/lib/seo'
import { JsonLd, breadcrumbSchema } from '@/components/seo/JsonLd'
import { Icon } from '@/components/shared/Icon'
import { CityParkFeatures } from '@/components/city/CityParkFeatures'
import { CopyLink } from '@/components/parks/CopyLink'
import { ParkCorrection } from '@/components/parks/ParkCorrection'
import { ParkFacilities, type FacilityRow } from '@/components/parks/ParkFacilities'
import { ParkInvite } from '@/components/parks/ParkInvite'
import { ParkMap } from '@/components/parks/ParkMap'
import { PARK_PAGE_CSS } from '@/components/parks/parkPageCss'
import {
  cityPath, distanceLabel, factWords, inCity, inPark, introText, isCommunity, metaDescription, metaTitle, nearbyParks, parkPages,
  parkPagesUpdated, resolvePark, type ParkPage, type Source,
} from '@/lib/parkPages'

type Props = { params: Promise<{ city: string; park: string }> }

/** כל הגינות נבנות מראש. כתובות אחרות (כתובת ישנה או שגויה) נפתרות בבקשה הראשונה. */
export const generateStaticParams = () => parkPages.map((p) => ({ city: p.citySlug, park: p.slug }))

const heDate = (iso: string) => iso.split('-').map(Number).reverse().join('.')

export async function generateMetadata(props: Props) {
  const params = await props.params;
  const p = resolvePark(params.city, params.park)
  if (!p) return { robots: { index: false } }
  const meta = buildMetadata({
    title: metaTitle(p),
    description: metaDescription(p, nearbyParks(p)),
    path: p.path,
    // תמונה אחת לכל יישוב ולא לכל גינה: כל תמונה שונה עולה ציור בשרת, והיו כאן 741. שם הגינה מופיע בכותרת השיתוף.
    image: ogImageUrl({ title: p.city ? `גינות כלבים ב${p.city}` : 'גינות כלבים בישראל', subtitle: 'מיקום, מתקנים וניווט', tag: 'גינת כלבים' }),
  })
  return p.gate === 'ok' ? meta : { ...meta, robots: { index: false, follow: true } }
}

function rowsOf(p: ParkPage): FacilityRow[] {
  const row = (key: FacilityRow['key'], label: string, value: string | null, s: Source | null): FacilityRow => ({
    key, label, value, source: s?.name ?? null, sourceUrl: s?.url ?? null, date: s ? heDate(s.date) : null,
  })
  // שורות שמופיעות רק כשיש מה לכתוב. "לא ידוע" נשאר לשאלות הבסיסיות.
  const extra = (key: FacilityRow['key'], label: string, f: { value: string | true | null; source: Source | null }) =>
    f.value ? [row(key, label, f.value === true ? 'כן' : f.value, f.source)] : []
  return [
    row('fence', 'גדר', p.fence.value && 'כן', p.fence.source),
    row('shade', 'צל', p.shade.value, p.shade.source),
    p.water.value ? row('water', 'ברזייה או מים לכלבים', 'כן', p.water.source) : row('water', 'ברזייה או מים לכלבים', p.tap.value, p.tap.source),
    p.light.value ? row('light', 'תאורה', 'כן', p.light.source) : row('light', 'תאורה', p.lamps.value, p.lamps.source),
    p.wheelchair.value ? row('wheelchair', 'גישה לכיסא גלגלים', 'כן', p.wheelchair.source) : row('wheelchair', 'גישה לכיסא גלגלים', p.wheelchairLimit.value, p.wheelchairLimit.source),
    row('hours', 'שעות פתיחה', p.hours.value === '24/7' ? 'פתוחה כל היום והלילה' : p.hours.value, p.hours.source),
    ...extra('dogSizes', 'כלבים קטנים וגדולים', p.dogSizes),
    ...extra('size', 'שטח', p.size),
    ...extra('surface', 'משטח', p.surface),
    ...extra('doubleGate', 'שער כפול', p.doubleGate),
    ...extra('entrances', 'כניסות', p.entrances),
    ...extra('enclosures', 'מתחמים', p.enclosures),
  ]
}

function schemaOf(p: ParkPage): Record<string, unknown> {
  const features = [p.fence.value && 'גדר', p.light.value && 'תאורה', p.wheelchair.value && 'גישה לכיסא גלגלים', p.water.value && 'מים לכלבים'].filter(Boolean)
  return {
    '@context': 'https://schema.org',
    '@type': 'Place',
    name: p.label,
    url: absoluteUrl(p.path),
    ...(p.address || p.city
      ? { address: { '@type': 'PostalAddress', ...(p.address ? { streetAddress: p.address } : {}), ...(p.city ? { addressLocality: p.city } : {}), addressCountry: 'IL' } }
      : {}),
    // נקודה שחושבה מכתובת היא קירוב, ולכן לא מוצהרת כמיקום
    ...(p.trustedLocation ? { geo: { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lng } } : {}),
    ...(features.length ? { amenityFeature: features.map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })) } : {}),
  }
}

export default async function ParkPageView(props: Props) {
  const params = await props.params;
  const p = resolvePark(params.city, params.park)
  if (!p) notFound()
  const near = nearbyParks(p)
  const hub = cityPath(p.citySlug)
  const reportCity = isCommunity(p.citySlug) ? p.citySlug : null
  const url = absoluteUrl(p.path)
  const title = `${p.label}${p.city && !p.label.includes(p.city) ? `, ${p.city}` : ''}`
  const share = `${title}\nפרטים וניווט: ${url}?utm_source=wa_park`
  const reason = (o: ParkPage) => {
    if (o.notice) return 'שימו לב, יש הודעת עירייה על הגינה הזאת. הפרטים בעמוד שלה'
    const w = factWords(o).join(', ')
    return [w && `ידוע: ${w}`, o.address ? `כתובת: ${o.address}` : o.hood ? `אזור: ${o.hood}` : ''].filter(Boolean).join('. ') || 'מיקום וניווט. אין לנו עדיין מידע על המתקנים'
  }

  return (
    <main className="page pk">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: 'גינות כלבים בישראל', path: '/dog-parks' },
            ...(hub && p.city ? [{ name: p.city, path: hub }] : []),
            { name: p.label, path: p.path },
          ]),
          schemaOf(p),
        ]}
      />
      <style dangerouslySetInnerHTML={{ __html: PARK_PAGE_CSS }} />

      <nav aria-label="פירורי לחם" className="pk-crumbs">
        <ol>
          <li><Link href="/dog-parks" prefetch={false}>גינות כלבים בישראל</Link></li>
          {hub && p.city && <li><Link href={hub} prefetch={false}>{p.city}</Link></li>}
          <li aria-current="page">{p.label}</li>
        </ol>
      </nav>

      <h1 className="pk-h1">{title}</h1>
      <p className="pk-lead">{introText(p, near).join(' ')}</p>
      {p.notice && (
        <p className="pk-notice" role="note">
          <b>שימו לב:</b> {p.notice.text} <SourceLink s={p.notice.source} />, נקרא ב-{heDate(p.notice.source.date)}.
        </p>
      )}

      <div className="pk-btns">
        <a href={`https://waze.com/ul?ll=${p.lat},${p.lng}&navigate=yes`} target="_blank" rel="noopener noreferrer" className="pk-btn pk-btn-main">
          <Icon name="route" size={20} /> ניווט ב-Waze<span className="kv-sr-only"> (נפתח בחלון חדש)</span>
        </a>
        <a href={`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`} target="_blank" rel="noopener noreferrer" className="pk-btn pk-btn-main">
          <Icon name="pin" size={20} /> Google Maps<span className="kv-sr-only"> ניווט (נפתח בחלון חדש)</span>
        </a>
        <a href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer" className="pk-btn">
          <Icon name="whatsapp" size={20} /> שליחה בוואטסאפ<span className="kv-sr-only"> (נפתח בחלון חדש)</span>
        </a>
        <CopyLink url={url} />
      </div>
      <p className="pk-approx">
        {p.trustedLocation
          ? 'הניווט מוביל לנקודה של הגינה על המפה. הכניסה עצמה יכולה להיות מצד אחר.'
          : 'המיקום חושב לפי הכתובת ולא נבדק בשטח, ולכן הגינה יכולה להיות קצת רחוק מהנקודה.'}
        {p.border && ` הנקודה צמודה לגבול בין ${p.city} ל${p.border}, ולכן ייתכן שהגינה בתחום ${p.border}.`}
      </p>

      <section className="pk-sec" aria-labelledby="pk-what">
        <h2 id="pk-what">מה ידוע על הגינה</h2>
        <ParkFacilities rows={rowsOf(p)} parkId={p.id} citySlug={reportCity} caption={`מתקנים: ${title}`} />
        {(p.lamps.value || p.shade.value || p.tap.value) && (
          <p className="pk-how">עמודי תאורה, צל עצים וברזיות חישבנו לפי שטח הגינה על המפה ושכבות מידע רשמיות או פתוחות. זה לא אומר שהתאורה דולקת או שהברזייה עובדת, ועל סככות אין לנו מידע.</p>
        )}
        {p.cityStatement && (
          <p className="pk-how">
            <b>מה העירייה כותבת על כלל הגינות ב{p.city}:</b> {p.cityStatement.text} זו אמירה כללית, ולא בדיקה של הגינה הזאת. <SourceLink s={p.cityStatement.source} />, {heDate(p.cityStatement.source.date)}.
          </p>
        )}
        {p.website && (
          <p style={{ marginTop: 14 }}>
            <a href={p.website} target="_blank" rel="noopener noreferrer" className="link">אתר שמקושר לגינה במפה<span className="kv-sr-only"> (נפתח בחלון חדש)</span></a>
          </p>
        )}
      </section>

      <section className="pk-sec" aria-labelledby="pk-map-h">
        <h2 id="pk-map-h">הגינה על המפה</h2>
        <ParkMap
          main={{ t: title, lat: p.lat, lng: p.lng }}
          others={near.map((o) => ({ t: o.park.label, lat: o.park.lat, lng: o.park.lng, href: o.park.path }))}
        />
        <p style={{ margin: '8px 0 0', fontSize: 15.5 }}>
          הנקודה הגדולה היא {p.label}.{near.length > 0 && ' הנקודות הקטנות הן הגינות הקרובות שמופיעות בהמשך העמוד.'} המפה: ©{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="link">תורמי OpenStreetMap</a>.
        </p>
        <Link href={`/map?park=${p.id}`} prefetch={false} className="pk-btn" style={{ marginTop: 12 }}>
          <Icon name="pin" size={20} /> הצגה על המפה הגדולה
        </Link>
      </section>

      {reportCity && (
        <section className="pk-sec pk-ask" aria-labelledby="pk-visit">
          <h2 id="pk-visit">ביקרתם כאן לאחרונה?</h2>
          <p>סמנו אם יש צל, מים וגדר. אנחנו בודקים כל סימון לפני שהוא מופיע בטבלה, ולא שומרים שום פרט עליכם.</p>
          <button type="button" className="pk-btn" data-park-report={p.id} data-park-name={p.label}>סמנו מה יש בגינה</button>
          <CityParkFeatures citySlug={reportCity} />
        </section>
      )}

      <ParkInvite
        src="park-invite-page"
        title={`רוצים לדעת איך ${inPark(p)}?`}
        question={`מי מכיר את ${inPark(p).slice(1)}${p.city && !p.label.includes(p.city) ? inCity(p) : ''}? יש שם צל ומים, והגדר תקינה?`}
      />

      {near.length > 0 && (
        <section className="pk-sec" aria-labelledby="pk-near">
          <h2 id="pk-near">{near.length === 1 ? 'גינה קרובה' : 'גינות קרובות'}</h2>
          <p>המרחק הוא בקו אווירי. הדרך ברגל או ברכב ארוכה יותר.</p>
          <ul className="pk-near">
            {near.map(({ park: o, m }) => (
              <li key={o.id}>
                <Link href={o.path} prefetch={false}>
                  <b>{o.label}{o.city && o.city !== p.city ? `, ${o.city}` : ''}</b>
                  <i>{distanceLabel(m)}</i>
                  <small>{reason(o)}</small>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ParkCorrection label={p.label} city={p.city} />

      <footer className="pk-foot">
        <p>
          מיקום: <SourceLink s={p.locationSource} />, {heDate(p.locationSource.date)}.
          {p.listSource && p.listSource !== p.locationSource && <> שם{p.address ? ' וכתובת' : ''}: <SourceLink s={p.listSource} />, {heDate(p.listSource.date)}.</>}
          {(p.near || p.hood) && ' הרחוב והאזור הקרובים חושבו מהמפה, ואינם כתובת רשמית.'}
        </p>
        <p>הרשימה נבדקה ועודכנה לאחרונה ב-<time dateTime={parkPagesUpdated}>{heDate(parkPagesUpdated)}</time>. לא ביקרנו בגינה בעצמנו.</p>
      </footer>
    </main>
  )
}

function SourceLink({ s }: { s: Source }) {
  return s.url.startsWith('http') ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a> : <Link href={s.url} prefetch={false}>{s.name}</Link>
}
